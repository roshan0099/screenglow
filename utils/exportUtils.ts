
import { toPng, toJpeg, toBlob } from 'html-to-image';

const getExclusionFilter = () => {
  const exclusionClasses = ['exclude-from-export'];
  return (node: HTMLElement) => !exclusionClasses.some((classname) => node.classList?.contains(classname));
};

export const getImageBlob = async (elementId: string, format: 'png' | 'jpeg' = 'png', scale: number = 2): Promise<Blob | null> => {
  const element = document.getElementById(elementId);
  if (!element) return null;

  const config = {
    quality: 0.95,
    pixelRatio: scale,
    filter: getExclusionFilter(),
    skipAutoScale: true,
    cacheBust: false,
  };

  try {
    return await toBlob(element, config);
  } catch (err) {
    console.warn('Blob export failed, retrying safe mode...', err);
    try {
      return await toBlob(element, { ...config, fontEmbedCSS: '', pixelRatio: 1 });
    } catch (finalErr) {
      console.error('Final blob export failed', finalErr);
      return null;
    }
  }
};

export const downloadImage = async (elementId: string, format: 'png' | 'jpeg' = 'png', scale: number = 2) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  const config = {
    quality: 0.95,
    pixelRatio: scale,
    filter: getExclusionFilter(),
    skipAutoScale: true,
    cacheBust: false,
  };

  const triggerDownload = (dataUrl: string, ext: string) => {
    const link = document.createElement('a');
    link.download = `screenglow-${Date.now()}.${ext}`;
    link.href = dataUrl;
    link.click();
  };

  const generate = async (cfg: any) => {
      if (format === 'png') {
          return await toPng(element, cfg);
      } else {
          return await toJpeg(element, cfg);
      }
  }

  try {
    const dataUrl = await generate(config);
    triggerDownload(dataUrl, format);
  } catch (err) {
    console.warn('High-res export failed, retrying with safe mode...', err);
    
    const safeConfig = { 
        ...config, 
        fontEmbedCSS: '', 
        pixelRatio: 1,
        backgroundColor: null 
    };

    try {
        const dataUrl = await generate(safeConfig);
        triggerDownload(dataUrl, format);
    } catch (finalErr) {
        console.error('Final export failed', finalErr);
        alert(`Could not export image. Technical details: ${finalErr instanceof Error ? finalErr.message : String(finalErr)}`);
    }
  }
};
