
import React, { useState, useRef } from 'react';
import { EditorState } from '../types';
import { GRADIENTS, ASPECT_RATIOS, BACKGROUND_IMAGES } from '../constants';
import {
  Layout,
  Layers,
  Wand2,
  Download,
  Plus,
  Columns,
  Rows,
  Grid,
  ChevronLeft,
  Loader2,
  Palette,
  Image as ImageIcon,
  Upload,
  Copy,
  Check,
  Twitter,
  Linkedin
} from 'lucide-react';
import { suggestGradients } from '../services/geminiService';

interface SidebarProps {
  state: EditorState;
  onChange: (newState: Partial<EditorState>) => void;
  onExport: (format: 'png' | 'jpeg') => Promise<void>;
  onShareX: () => Promise<void>;
  onShareLinkedIn: () => Promise<void>;
  onCopy: () => Promise<void>;
  onAddFiles: () => void;
  onReset: () => void;
  currentFiles: File[];
}

const Sidebar: React.FC<SidebarProps> = ({ state, onChange, onExport, onShareX, onShareLinkedIn, onCopy, onAddFiles, onReset, currentFiles }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const [isSharingX, setIsSharingX] = useState(false);
  const [isSharingLI, setIsSharingLI] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [aiGradients, setAiGradients] = useState<string[]>([]);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const handleMagic = async () => {
    if (currentFiles.length === 0) return;
    setIsGenerating(true);
    try {
      const suggestions = await suggestGradients(currentFiles[0]);
      setAiGradients(suggestions);
      if (suggestions.length > 0) {
        onChange({ background: suggestions[0], backgroundType: 'color' });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportClick = async (format: 'png' | 'jpeg') => {
    if (isExporting) return;
    setIsExporting(format);
    try {
      await onExport(format);
    } catch (e) {
      console.error("Export error in UI", e);
    } finally {
      setIsExporting(null);
    }
  };

  const handleShareXClick = async () => {
    if (isSharingX) return;
    setIsSharingX(true);
    try {
      await onShareX();
    } finally {
      setIsSharingX(false);
    }
  };

  const handleShareLIClick = async () => {
    if (isSharingLI) return;
    setIsSharingLI(true);
    try {
      await onShareLinkedIn();
    } finally {
      setIsSharingLI(false);
    }
  };

  const handleCopyClick = async () => {
    if (isCopying) return;
    setIsCopying(true);
    try {
      await onCopy();
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } finally {
      setIsCopying(false);
    }
  };

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      onChange({ bgImage: url, backgroundType: 'image' });
    }
  };

  return (
    <div className="w-full md:w-80 bg-[#18181b] border-t md:border-t-0 md:border-l border-[#27272a] h-full flex-1 md:flex-none flex flex-col overflow-hidden z-10 shrink-0 shadow-2xl order-2 md:order-none">
      <div className="p-4 border-b border-[#27272a] sticky top-0 bg-[#18181b]/95 backdrop-blur z-20">
        <div className="flex items-center justify-between">
          <button
            onClick={onReset}
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group px-2 py-1.5 rounded-lg hover:bg-zinc-800/50"
            title="Back to Home"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
            <span className="font-medium text-sm">Home</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="font-bold text-zinc-200 text-sm tracking-tight">Editor</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 pb-24">

        {/* Layout Controls */}
        <section>
          <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Layout size={14} /> Layout
          </label>
          <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800 mb-4">
            <button
              onClick={() => onChange({ direction: 'row' })}
              className={`flex-1 py-1.5 flex items-center justify-center rounded-md transition-all ${state.direction === 'row' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
              title="Horizontal"
            >
              <Columns size={16} />
            </button>
            <button
              onClick={() => onChange({ direction: 'column' })}
              className={`flex-1 py-1.5 flex items-center justify-center rounded-md transition-all ${state.direction === 'column' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
              title="Vertical"
            >
              <Rows size={16} />
            </button>
            <button
              onClick={() => onChange({ direction: 'grid' })}
              className={`flex-1 py-1.5 flex items-center justify-center rounded-md transition-all ${state.direction === 'grid' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
              title="Grid"
            >
              <Grid size={16} />
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-zinc-400">Padding</span>
                <span className="text-zinc-500 font-mono">{state.padding}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                value={state.padding}
                onChange={(e) => onChange({ padding: Number(e.target.value) })}
                className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-zinc-400">Roundness</span>
                <span className="text-zinc-500 font-mono">{state.borderRadius}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                value={state.borderRadius}
                onChange={(e) => onChange({ borderRadius: Number(e.target.value) })}
                className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-zinc-400">Shadow</span>
                <span className="text-zinc-500 font-mono">{state.shadow}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={state.shadow}
                onChange={(e) => onChange({ shadow: Number(e.target.value) })}
                className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-zinc-400">Canvas Ratio</span>
              </div>
              <select
                value={state.aspectRatio}
                onChange={(e) => onChange({ aspectRatio: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 text-sm rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors"
              >
                {ASPECT_RATIOS.map(ratio => (
                  <option key={ratio.value} value={ratio.value}>{ratio.label}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <div className="h-px bg-zinc-800" />

        {/* Background Controls */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
              <Layers size={14} /> Background
            </label>
            {/* {process.env.API_KEY && (
                <button 
                  onClick={handleMagic}
                  disabled={isGenerating || currentFiles.length === 0}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-medium border transition-all
                    ${isGenerating 
                        ? 'bg-zinc-800 text-zinc-500 border-zinc-700 cursor-not-allowed' 
                        : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30 hover:bg-indigo-500/20 hover:border-indigo-500/50'
                    }`}
                >
                    <Wand2 size={10} className={isGenerating ? "animate-spin" : ""} />
                    {isGenerating ? "Thinking..." : "AI Magic"}
                </button>
             )} */}
          </div>

          <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800 mb-6">
            <button
              onClick={() => onChange({ backgroundType: 'color' })}
              className={`flex-1 py-1.5 flex items-center justify-center gap-2 rounded-md transition-all text-xs font-medium ${state.backgroundType === 'color' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <Palette size={14} /> Color
            </button>
            <button
              onClick={() => onChange({ backgroundType: 'image' })}
              className={`flex-1 py-1.5 flex items-center justify-center gap-2 rounded-md transition-all text-xs font-medium ${state.backgroundType === 'image' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <ImageIcon size={14} /> Image
            </button>
          </div>

          {state.backgroundType === 'color' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-5 gap-3">
                {GRADIENTS.map((g) => (
                  <button
                    key={g.name}
                    onClick={() => onChange({ background: g.value, backgroundType: 'color' })}
                    className={`w-full aspect-square rounded-full transition-all hover:scale-105 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#18181b]
                            ${state.background === g.value ? 'ring-2 ring-white ring-offset-2 ring-offset-[#18181b] scale-105' : ''}
                        `}
                    style={{ background: g.value }}
                    title={g.name}
                  />
                ))}
                <button
                  className={`w-full aspect-square rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center hover:border-zinc-500 text-zinc-600 hover:text-zinc-400 transition-all
                            ${state.background === 'transparent' ? 'ring-2 ring-white ring-offset-2 ring-offset-[#18181b] border-transparent' : ''}
                        `}
                  title="Transparent"
                  onClick={() => onChange({ background: 'transparent', backgroundType: 'color' })}
                >
                  <div className="w-full h-px bg-current rotate-45 transform scale-75" />
                </button>
              </div>

              {aiGradients.length > 0 && (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300 pt-2 border-t border-zinc-800/50">
                  <p className="text-[10px] text-zinc-500 font-medium tracking-wider uppercase">AI Suggestions</p>
                  <div className="grid grid-cols-5 gap-3">
                    {aiGradients.map((g, i) => (
                      <button
                        key={i}
                        onClick={() => onChange({ background: g, backgroundType: 'color' })}
                        className={`w-full aspect-square rounded-full transition-all hover:scale-105
                                        ${state.background === g ? 'ring-2 ring-white ring-offset-2 ring-offset-[#18181b] scale-105' : ''}
                                    `}
                        style={{ background: g }}
                        title="AI Generated"
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-800">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-zinc-400">Custom Color</span>
                </div>
                <div className="flex gap-2 items-center">
                  <div className="relative shrink-0">
                    <input
                      type="color"
                      value={state.background.startsWith('#') || state.background.startsWith('rgb') ? state.background : '#000000'}
                      onChange={(e) => onChange({ background: e.target.value, backgroundType: 'color' })}
                      className="h-8 w-8 rounded overflow-hidden cursor-pointer opacity-0 absolute inset-0 z-10"
                    />
                    <div
                      className="h-8 w-8 rounded border border-zinc-600 shadow-sm"
                      style={{ background: state.background }}
                    />
                  </div>
                  <input
                    type="text"
                    value={state.background}
                    onChange={(e) => onChange({ background: e.target.value, backgroundType: 'color' })}
                    className="flex-1 bg-zinc-950 border border-zinc-800 text-zinc-300 text-xs rounded px-3 py-2 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono"
                    placeholder="Hex or Gradient..."
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {BACKGROUND_IMAGES.map((img) => (
                  <button
                    key={img.name}
                    onClick={() => onChange({ bgImage: img.url, backgroundType: 'image' })}
                    className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all hover:scale-[1.02]
                               ${state.bgImage === img.url ? 'border-white ring-2 ring-white ring-offset-2 ring-offset-[#18181b]' : 'border-transparent opacity-70 hover:opacity-100'}
                           `}
                  >
                    <img src={img.url} className="w-full h-full object-cover" alt={img.name} />
                    <div className="absolute inset-x-0 bottom-0 bg-black/40 p-1">
                      <p className="text-[8px] text-white truncate text-center">{img.name}</p>
                    </div>
                  </button>
                ))}
                <button
                  onClick={() => bgInputRef.current?.click()}
                  className="aspect-video rounded-lg bg-zinc-900 border-2 border-dashed border-zinc-700 flex flex-col items-center justify-center text-zinc-500 hover:text-zinc-300 hover:border-zinc-500 transition-all"
                >
                  <Upload size={14} />
                  <span className="text-[8px] mt-1 font-medium">Custom</span>
                  <input
                    type="file"
                    className="hidden"
                    ref={bgInputRef}
                    accept="image/*"
                    onChange={handleBgImageUpload}
                  />
                </button>
              </div>
            </div>
          )}
        </section>

      </div>

      <div className="mt-auto p-4 border-t border-[#27272a] space-y-4 bg-[#18181b] z-20 sticky bottom-0">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleCopyClick}
            disabled={isCopying}
            className={`py-2 px-3 rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-all border ${copySuccess ? 'bg-green-500/10 border-green-500/50 text-green-400' : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'}`}
          >
            {isCopying ? <Loader2 size={14} className="animate-spin" /> : copySuccess ? <Check size={14} /> : <Copy size={14} />}
            {copySuccess ? 'Copied' : 'Copy Image'}
          </button>
          <button
            onClick={onAddFiles}
            className="py-2 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-all border border-zinc-700"
          >
            <Plus size={14} /> Add Image
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleShareXClick}
            disabled={isSharingX}
            className="py-2.5 px-3 bg-[#000000] hover:bg-zinc-900 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all border border-zinc-800 shadow-xl"
            title="Post to X (Twitter)"
          >
            {isSharingX ? <Loader2 size={14} className="animate-spin" /> : <Twitter size={14} className="fill-current" />}
            Post to X
          </button>
          <button
            onClick={handleShareLIClick}
            disabled={isSharingLI}
            className="py-2.5 px-3 bg-[#0077b5] hover:bg-[#006396] text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all border border-[#0077b5] shadow-xl"
            title="Share to LinkedIn"
          >
            {isSharingLI ? <Loader2 size={14} className="animate-spin" /> : <Linkedin size={14} className="fill-current" />}
            Share to LI
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => handleExportClick('png')}
            disabled={isExporting !== null}
            className="py-2.5 px-4 bg-white hover:bg-zinc-100 text-black rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg shadow-white/5 disabled:opacity-70 disabled:cursor-wait"
          >
            {isExporting === 'png' ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {isExporting === 'png' ? 'Saving...' : 'Save PNG'}
          </button>
          <button
            onClick={() => handleExportClick('jpeg')}
            disabled={isExporting !== null}
            className="py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-colors border border-zinc-800 disabled:opacity-70 disabled:cursor-wait"
          >
            {isExporting === 'jpeg' ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {isExporting === 'jpeg' ? 'Saving...' : 'Save JPG'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
