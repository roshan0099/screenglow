
import React, { useRef, useLayoutEffect, useState, useMemo } from 'react';
import { EditorState, ImageItem } from '../types';
import { X, Edit2 } from 'lucide-react';

interface CanvasAreaProps {
  images: ImageItem[];
  editorState: EditorState;
  onRemoveImage: (id: string) => void;
  onEditImage: (id: string) => void;
  canvasId: string;
}

const CanvasArea: React.FC<CanvasAreaProps> = ({ images, editorState, onRemoveImage, onEditImage, canvasId }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  // Constants for fixed export dimensions
  const FIXED_WIDTH = 1200;

  // Calculate layout style for the Canvas
  const containerStyle = useMemo(() => {
    const isAuto = editorState.aspectRatio === 'auto';

    const baseStyle: React.CSSProperties = {
      padding: `${editorState.padding}px`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background 0.3s ease, padding 0.3s ease, border-radius 0.3s ease',
      boxSizing: 'border-box',
    };

    if (editorState.backgroundType === 'image' && editorState.bgImage) {
      baseStyle.backgroundImage = `url(${editorState.bgImage})`;
      baseStyle.backgroundSize = 'cover';
      baseStyle.backgroundPosition = 'center';
      baseStyle.backgroundRepeat = 'no-repeat';
    } else {
      baseStyle.background = editorState.background;
    }

    if (isAuto) {
      return {
        ...baseStyle,
        width: 'auto',
        height: 'auto',
        minWidth: images.length > 0 ? 'min-content' : '400px',
      };
    }

    // Fixed aspect ratio logic
    let ratio = 1;
    switch (editorState.aspectRatio) {
      case '1:1': ratio = 1; break;
      case '16:9': ratio = 16 / 9; break;
      case '9:16': ratio = 9 / 16; break;
      case '4:3': ratio = 4 / 3; break;
      default: ratio = 1;
    }

    return {
      ...baseStyle,
      width: `${FIXED_WIDTH}px`,
      aspectRatio: `${ratio}`,
    };
  }, [editorState, images.length]);

  // Shadow style for images
  const shadowStyle = {
    boxShadow: `0 ${editorState.shadow * 0.6}px ${editorState.shadow * 1.2}px rgba(0,0,0, ${editorState.shadow * 0.005 + 0.1})`
  };

  // Layout direction class
  const layoutClass = useMemo(() => {
    if (editorState.direction === 'column') return 'flex-col';
    if (editorState.direction === 'grid') return 'flex-wrap justify-center content-center';
    return 'flex-row';
  }, [editorState.direction]);

  useLayoutEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        const container = containerRef.current.getBoundingClientRect();

        const padding = window.innerWidth < 768 ? 32 : 64;
        const availableW = container.width - padding;
        const availableH = container.height - padding;

        const contentW = canvasRef.current.scrollWidth;
        const contentH = canvasRef.current.scrollHeight;

        if (contentW === 0 || contentH === 0) return;

        const scaleW = availableW / contentW;
        const scaleH = availableH / contentH;

        const newScale = Math.min(scaleW, scaleH, 1);

        if (Math.abs(newScale - scale) > 0.01) {
          setScale(newScale);
        }
      }
    };

    handleResize();
    const observer = new ResizeObserver(handleResize);
    if (containerRef.current) observer.observe(containerRef.current);
    if (canvasRef.current) observer.observe(canvasRef.current);

    return () => observer.disconnect();
  }, [editorState, images, scale]);


  return (
    <div
      ref={containerRef}
      className="w-full shrink-0 h-[45dvh] md:h-full md:flex-1 bg-[#121214] relative overflow-hidden flex items-center justify-center p-2 md:p-4 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:16px_16px]"
    >
      <div
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          transition: 'transform 0.1s ease-out',
        }}
      >
        <div
          id={canvasId}
          ref={canvasRef}
          className={`relative overflow-hidden`}
          style={containerStyle}
        >
          <div className={`flex gap-8 items-center justify-center w-full h-full ${layoutClass}`}>
            {images.map((img) => (
              <div
                key={img.id}
                className="relative group transition-all duration-300 flex-shrink min-w-0 min-h-0"
                style={{
                  borderRadius: `${editorState.borderRadius}px`,
                  ...shadowStyle,
                }}
              >
                <img
                  src={img.url}
                  alt="Screenshot"
                  className="block"
                  style={{
                    maxWidth: editorState.aspectRatio === 'auto' ? '800px' : '100%',
                    maxHeight: editorState.aspectRatio === 'auto' ? '800px' : '100%',
                    width: 'auto',
                    height: 'auto',
                    borderRadius: `${editorState.borderRadius}px`,
                    objectFit: 'contain'
                  }}
                />

                <button
                  onClick={() => onRemoveImage(img.id)}
                  className="exclude-from-export absolute -top-3 -right-3 p-1.5 bg-zinc-900 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg border border-zinc-700 z-20 scale-90 hover:scale-100 hover:bg-red-500 hover:border-red-500"
                  title="Remove image"
                >
                  <X size={14} />
                </button>

                <button
                  onClick={() => onEditImage(img.id)}
                  className="exclude-from-export absolute -top-3 -right-10 p-1.5 bg-zinc-900 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg border border-zinc-700 z-20 scale-90 hover:scale-100 hover:bg-indigo-500 hover:border-indigo-500"
                  title="Edit image"
                >
                  <Edit2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CanvasArea;
