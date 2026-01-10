
import React, { useState, useRef } from 'react';
import { DEFAULT_STATE } from './constants';
import { EditorState, ImageItem } from './types';
import Sidebar from './components/Sidebar';
import CanvasArea from './components/CanvasArea';
import Dropzone from './components/Dropzone';
import { downloadImage, getImageBlob } from './utils/exportUtils';
import { Check, X as CloseIcon, Info, ExternalLink, Share2, Loader2, Clipboard } from 'lucide-react';
import ImageEditor from './components/ImageEditor';

const App: React.FC = () => {
  const [editorState, setEditorState] = useState<EditorState>(DEFAULT_STATE);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [currentFiles, setCurrentFiles] = useState<File[]>([]);

  // State for the "Paste Prompt" overlay
  const [pastePrompt, setPastePrompt] = useState<{
    visible: boolean;
    platform: string;
    url: string;
  }>({
    visible: false,
    platform: '',
    url: '',
  });

  const [editingImageId, setEditingImageId] = useState<string | null>(null);

  const [isPreparing, setIsPreparing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleStateChange = (newState: Partial<EditorState>) => {
    setEditorState((prev) => ({ ...prev, ...newState }));
  };

  const handleFilesAccepted = (files: File[]) => {
    setCurrentFiles(prev => [...prev, ...files]);

    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.src = url;
      img.onload = () => {
        setImages((prev) => [
          ...prev,
          {
            id: Math.random().toString(36).substr(2, 9),
            url,
            originalUrl: url,
            width: img.width,
            height: img.height,
          },
        ]);
      };
    });
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleUpdateImageTransforms = (id: string, newUrl: string, transforms: any) => {
    setImages(prev => prev.map(img => img.id === id ? {
      ...img,
      url: newUrl,
      transforms
    } : img));
    setEditingImageId(null);
  };

  const handleReset = () => {
    setImages([]);
    setCurrentFiles([]);
    setEditorState(DEFAULT_STATE);
  };

  const handleExport = async (format: 'png' | 'jpeg') => {
    await new Promise(resolve => setTimeout(resolve, 100));
    await downloadImage('canvas-export-target', format, 2);
  };

  const handleCopy = async (): Promise<boolean> => {
    const blob = await getImageBlob('canvas-export-target', 'png', 2);
    if (!blob) return false;

    try {
      if (typeof ClipboardItem !== 'undefined') {
        const item = new ClipboardItem({ [blob.type]: blob });
        await navigator.clipboard.write([item]);
        return true;
      } else {
        throw new Error('ClipboardItem not supported');
      }
    } catch (err) {
      console.error('Failed to copy image', err);
      return false;
    }
  };

  const handleShareFlow = async (platform: 'X' | 'LinkedIn') => {
    setIsPreparing(true);

    // 1. Copy the image to clipboard first
    const success = await handleCopy();

    if (success) {
      // 2. Prepare the destination URL
      let url = '';
      if (platform === 'X') {
        url = `https://twitter.com/intent/tweet?text=${encodeURIComponent("Check out my beautified screenshot! ✨ #ScreenGlow")}`;
      } else {
        url = `https://www.linkedin.com/feed/?shareActive=true`;
      }

      // 3. Show the prompt to the user
      setPastePrompt({
        visible: true,
        platform,
        url,
      });
    } else {
      alert("Failed to copy image to clipboard. Please try 'Save PNG' instead.");
    }

    setIsPreparing(false);
  };

  const confirmAndOpen = () => {
    window.open(pastePrompt.url, '_blank');
    setPastePrompt({ ...pastePrompt, visible: false });
  };

  const triggerAddFiles = () => {
    fileInputRef.current?.click();
  };

  const handleManualUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFilesAccepted(Array.from(e.target.files));
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const isEditor = images.length > 0;

  return (
    <div className={`w-full bg-zinc-950 text-white selection:bg-indigo-500/30 ${isEditor ? 'h-[100dvh] overflow-hidden flex flex-col md:flex-row' : 'min-h-screen flex flex-col'}`}>
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        multiple
        accept="image/*"
        onChange={handleManualUpload}
      />

      {/* Paste Prompt Overlay */}
      {pastePrompt.visible && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-sm w-full shadow-2xl relative">
            <button
              onClick={() => setPastePrompt({ ...pastePrompt, visible: false })}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
            >
              <CloseIcon size={20} />
            </button>
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-indigo-500/10 text-indigo-400 rounded-2xl flex items-center justify-center mb-6">
                <Clipboard size={32} />
              </div>
              <h3 className="text-xl font-bold mb-3">Image Copied!</h3>
              <p className="text-zinc-400 text-sm mb-8 leading-relaxed">
                Your beautified screenshot is on your clipboard.
                <br /><br />
                We're opening <strong>{pastePrompt.platform}</strong> now. Just click the post area and press <strong>Ctrl+V</strong> to paste it.
              </p>
              <button
                onClick={confirmAndOpen}
                className="w-full py-4 bg-white hover:bg-zinc-100 text-black rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-xl"
              >
                <span>Continue to {pastePrompt.platform}</span>
                <ExternalLink size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Processing State */}
      {isPreparing && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
          <div className="bg-zinc-900 border border-zinc-800 px-6 py-4 rounded-2xl flex items-center gap-3 shadow-2xl">
            <Loader2 size={20} className="animate-spin text-indigo-500" />
            <span className="font-medium text-sm">Capturing screenshot...</span>
          </div>
        </div>
      )}

      {!isEditor ? (
        <main className="flex-1 w-full flex flex-col items-center justify-center p-6 sm:p-12">
          <div className="max-w-xl w-full my-10">
            <div className="text-center mb-10">
              <div className="inline-block p-3 rounded-2xl bg-zinc-900 border border-zinc-800 mb-6 shadow-2xl">
                <div className="w-12 h-12 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <span className="text-2xl font-bold">S</span>
                </div>
              </div>
              <h1 className="text-5xl font-bold mb-4 tracking-tight bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
                ScreenGlow
              </h1>
              <p className="text-lg text-zinc-500">
                Turn boring screenshots into aesthetic masterpieces. <br />
                Drag, drop, style, and share in seconds.
              </p>
            </div>
            <Dropzone onFilesAccepted={handleFilesAccepted} />
            <div className="mt-20 text-center">
              <p className="text-zinc-600 text-sm">Browser Based&nbsp;&nbsp;•&nbsp;&nbsp;Privacy Focused&nbsp;&nbsp;•&nbsp;&nbsp;No Data Collected</p>

            </div>
          </div>
        </main>
      ) : (
        <>
          <CanvasArea
            images={images}
            editorState={editorState}
            onRemoveImage={handleRemoveImage}
            onEditImage={setEditingImageId}
            canvasId="canvas-export-target"
          />
          <Sidebar
            state={editorState}
            onChange={handleStateChange}
            onExport={handleExport}
            onShareX={() => handleShareFlow('X')}
            onShareLinkedIn={() => handleShareFlow('LinkedIn')}
            onCopy={async () => { await handleCopy(); }}
            onAddFiles={triggerAddFiles}
            onReset={handleReset}
            currentFiles={currentFiles}
          />
          {editingImageId && (() => {
            const img = images.find(i => i.id === editingImageId);
            if (!img) return null;
            return (
              <ImageEditor
                image={img}
                onSave={(newUrl, transforms) => handleUpdateImageTransforms(editingImageId, newUrl, transforms)}
                onCancel={() => setEditingImageId(null)}
              />
            );
          })()}
        </>
      )}
    </div>
  );
};

export default App;
