import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ImageItem, ImageTransforms } from '../types';
import { X, Check, RotateCw, FlipHorizontal, FlipVertical, RefreshCw, Loader2 } from 'lucide-react';

interface ImageEditorProps {
    image: ImageItem;
    onSave: (newUrl: string, transforms: ImageTransforms) => void;
    onCancel: () => void;
}

const ImageEditor: React.FC<ImageEditorProps> = ({ image, onSave, onCancel }) => {
    const [transforms, setTransforms] = useState<ImageTransforms>(
        image.transforms || {
            flipH: false,
            flipV: false,
            rotate: 0,
            crop: { x: 0, y: 0, width: 100, height: 100 },
        }
    );
    const [isSaving, setIsSaving] = useState(false);
    const displayUrl = image.originalUrl || image.url;

    // -- Interactive Crop State --
    const cropRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState<{
        type: 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 'e' | 's' | 'w',
        startX: number,
        startY: number,
        startCrop: { x: number, y: number, width: number, height: number }
    } | null>(null);


    // Ensure crop is initialized
    useEffect(() => {
        if (!transforms.crop) {
            setTransforms(prev => ({ ...prev, crop: { x: 0, y: 0, width: 100, height: 100 } }));
        }
    }, [transforms.crop]);

    // -- Baking Logic (Same as before) --
    const processImage = async () => {
        return new Promise<string>((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = displayUrl;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) { reject('No context'); return; }

                const { width: W, height: H } = img;
                const { rotate, flipH, flipV, crop } = transforms;
                const c = crop || { x: 0, y: 0, width: 100, height: 100 };

                const isRotated90 = rotate % 180 !== 0;
                const W_prime = isRotated90 ? H : W;
                const H_prime = isRotated90 ? W : H;

                const finalW = (c.width / 100) * W_prime;
                const finalH = (c.height / 100) * H_prime;
                const cropX = (c.x / 100) * W_prime;
                const cropY = (c.y / 100) * H_prime;

                canvas.width = finalW;
                canvas.height = finalH;

                ctx.translate(-cropX, -cropY);
                ctx.translate(W_prime / 2, H_prime / 2);
                ctx.rotate((rotate * Math.PI) / 180);
                ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
                ctx.translate(-W / 2, -H / 2);

                ctx.drawImage(img, 0, 0);

                canvas.toBlob((blob) => {
                    if (blob) resolve(URL.createObjectURL(blob));
                    else reject('Blob creation failed');
                }, 'image/png');
            };
            img.onerror = reject;
        });
    };

    const handleSave = async () => {
        if (isSaving) return;
        setIsSaving(true);
        try {
            const newUrl = await processImage();
            onSave(newUrl, transforms);
        } catch (e) {
            console.error("Failed to process image", e);
            alert("Failed to save image changes.");
            setIsSaving(false);
        }
    };


    const toggleFlipH = () => setTransforms(prev => ({ ...prev, flipH: !prev.flipH }));
    const toggleFlipV = () => setTransforms(prev => ({ ...prev, flipV: !prev.flipV }));
    const rotate = () => setTransforms(prev => ({ ...prev, rotate: (prev.rotate + 90) % 360 }));
    const reset = () => setTransforms({
        flipH: false,
        flipV: false,
        rotate: 0,
        crop: { x: 0, y: 0, width: 100, height: 100 }
    });

    // -- Interactive Crop Handlers --

    const handleMouseDown = (e: React.MouseEvent, type: 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 'e' | 's' | 'w') => {
        e.preventDefault();
        e.stopPropagation();
        if (!transforms.crop) return;
        setIsDragging({
            type,
            startX: e.clientX,
            startY: e.clientY,
            startCrop: { ...transforms.crop }
        });
    };

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!isDragging || !containerRef.current || !transforms.crop) return;

        e.preventDefault();
        const rect = containerRef.current.getBoundingClientRect(); // The transformed image container dimensions

        // Calculate delta as percentage of the container size
        const deltaX = ((e.clientX - isDragging.startX) / rect.width) * 100;
        const deltaY = ((e.clientY - isDragging.startY) / rect.height) * 100;

        let { x, y, width, height } = isDragging.startCrop;

        switch (isDragging.type) {
            case 'move':
                x += deltaX;
                y += deltaY;
                // Clamp Position
                x = Math.max(0, Math.min(x, 100 - width));
                y = Math.max(0, Math.min(y, 100 - height));
                break;
            case 'se':
                width += deltaX;
                height += deltaY;
                break;
            case 'sw':
                x += deltaX;
                width -= deltaX;
                height += deltaY;
                break;
            case 'ne':
                y += deltaY;
                width += deltaX;
                height -= deltaY;
                break;
            case 'nw':
                x += deltaX;
                y += deltaY;
                width -= deltaX;
                height -= deltaY;
                break;
            case 'e':
                width += deltaX;
                break;
            case 's':
                height += deltaY;
                break;
            case 'w':
                x += deltaX;
                width -= deltaX;
                break;
            case 'n':
                y += deltaY;
                height -= deltaY;
                break;
        }

        // Min Size Constraints
        if (width < 5) width = 5;
        if (height < 5) height = 5;

        // Max Size/Boundary Constraints (simplified, can be improved for rigid bounds)
        if (x < 0) { width += x; x = 0; }
        if (y < 0) { height += y; y = 0; }
        if (x + width > 100) width = 100 - x;
        if (y + height > 100) height = 100 - y;

        // For corner dragging that flips direction (negative width), handle if needed
        // But simplified approach of min-width 5 prevents flipping.

        setTransforms(prev => ({
            ...prev,
            crop: { x, y, width, height }
        }));
    }, [isDragging, transforms.crop]);

    const handleMouseUp = useCallback(() => {
        setIsDragging(null);
    }, []);

    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        } else {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        }
    }, [isDragging, handleMouseMove, handleMouseUp]);


    const cropStyle = transforms.crop || { x: 0, y: 0, width: 100, height: 100 };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
            <div className="w-full max-w-5xl h-[90vh] flex flex-col bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-900">
                    <h2 className="text-zinc-200 font-semibold">Edit Image</h2>
                    <div className="flex gap-2">
                        <button
                            onClick={onCancel}
                            disabled={isSaving}
                            className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors disabled:opacity-50"
                        >
                            <X size={20} />
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg font-medium text-sm flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-wait"
                        >
                            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                            {isSaving ? 'Saving...' : 'Done'}
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col md:flex-row overflow-hidden">

                    {/* Canvas Area */}
                    <div className="w-full shrink-0 h-[45%] md:h-full md:flex-1 bg-[#121214] relative p-8 flex items-center justify-center overflow-hidden bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:16px_16px]">
                        {/* 
                   We need a wrapper that rotates/flips, and then the crop overlay stays ON TOP of that wrapper 
                   and is relative to it.
                */}
                        <div
                            ref={containerRef}
                            className="relative shadow-2xl transition-all duration-300 select-none"
                            style={{
                                transform: `rotate(${transforms.rotate}deg) scaleX(${transforms.flipH ? -1 : 1}) scaleY(${transforms.flipV ? -1 : 1})`,
                                transition: isDragging ? 'none' : 'transform 0.3s ease', // Disable transition while dragging for smoothness
                                maxHeight: '100%',
                                maxWidth: '100%',
                                display: 'inline-block', // Important for sizing to content
                            }}
                        >
                            <img
                                src={displayUrl}
                                className="block max-w-full max-h-[70vh] object-contain pointer-events-none"
                                alt="Editing"
                                draggable={false}
                            />

                            {/* Crop Overlay */}
                            <div
                                ref={cropRef}
                                className="absolute border-2 border-white cursor-move group"
                                style={{
                                    left: `${cropStyle.x}%`,
                                    top: `${cropStyle.y}%`,
                                    width: `${cropStyle.width}%`,
                                    height: `${cropStyle.height}%`,
                                    boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.7)',
                                }}
                                onMouseDown={(e) => handleMouseDown(e, 'move')}
                            >
                                {/* Grid */}
                                <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-30 pointer-events-none">
                                    {[...Array(9)].map((_, i) => <div key={i} className="border-r border-b border-white/50" />)}
                                </div>

                                {/* Handles */}
                                {/* Corners */}
                                <div className="absolute -top-1.5 -left-1.5 w-4 h-4 border-2 border-white bg-indigo-500 cursor-nw-resize z-10" onMouseDown={(e) => handleMouseDown(e, 'nw')} />
                                <div className="absolute -top-1.5 -right-1.5 w-4 h-4 border-2 border-white bg-indigo-500 cursor-ne-resize z-10" onMouseDown={(e) => handleMouseDown(e, 'ne')} />
                                <div className="absolute -bottom-1.5 -left-1.5 w-4 h-4 border-2 border-white bg-indigo-500 cursor-sw-resize z-10" onMouseDown={(e) => handleMouseDown(e, 'sw')} />
                                <div className="absolute -bottom-1.5 -right-1.5 w-4 h-4 border-2 border-white bg-indigo-500 cursor-se-resize z-10" onMouseDown={(e) => handleMouseDown(e, 'se')} />

                                {/* Edges */}
                                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-2 bg-transparent cursor-n-resize" onMouseDown={(e) => handleMouseDown(e, 'n')} />
                                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-2 bg-transparent cursor-s-resize" onMouseDown={(e) => handleMouseDown(e, 's')} />
                                <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-8 bg-transparent cursor-w-resize" onMouseDown={(e) => handleMouseDown(e, 'w')} />
                                <div className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-8 bg-transparent cursor-e-resize" onMouseDown={(e) => handleMouseDown(e, 'e')} />
                            </div>
                        </div>
                    </div>

                    {/* Controls Sidebar */}
                    <div className="w-full md:w-80 bg-zinc-900 border-t md:border-t-0 md:border-l border-zinc-800 p-6 space-y-8 overflow-y-auto z-20 flex-1 md:flex-none">
                        <section>
                            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4 block">Transform</label>
                            <div className="grid grid-cols-3 gap-2">
                                <button onClick={toggleFlipH} className={`p-3 rounded-lg border ${transforms.flipH ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400' : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'}`}>
                                    <div className="flex flex-col items-center gap-2">
                                        <FlipHorizontal size={18} />
                                        <span className="text-[10px] font-medium">Flip H</span>
                                    </div>
                                </button>
                                <button onClick={toggleFlipV} className={`p-3 rounded-lg border ${transforms.flipV ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400' : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'}`}>
                                    <div className="flex flex-col items-center gap-2">
                                        <FlipVertical size={18} />
                                        <span className="text-[10px] font-medium">Flip V</span>
                                    </div>
                                </button>
                                <button onClick={rotate} className="p-3 rounded-lg border bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700">
                                    <div className="flex flex-col items-center gap-2">
                                        <RotateCw size={18} />
                                        <span className="text-[10px] font-medium">+90°</span>
                                    </div>
                                </button>
                            </div>
                        </section>

                        <section>
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Crop</label>
                                <button onClick={reset} className="text-[10px] text-zinc-400 hover:text-white flex items-center gap-1">
                                    <RefreshCw size={10} /> Reset
                                </button>
                            </div>
                            <div className="p-4 bg-zinc-800/50 rounded-lg border border-zinc-800 text-center">
                                <p className="text-xs text-zinc-400">
                                    Drag the crop box to move.<br />
                                    Drag corners to resize.
                                </p>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImageEditor;
