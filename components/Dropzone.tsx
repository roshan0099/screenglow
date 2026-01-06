import React, { useCallback } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

interface DropzoneProps {
  onFilesAccepted: (files: File[]) => void;
}

const Dropzone: React.FC<DropzoneProps> = ({ onFilesAccepted }) => {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const files = Array.from(e.dataTransfer.files).filter((file) =>
        file.type.startsWith('image/')
      );
      if (files.length > 0) {
        onFilesAccepted(files);
      }
    },
    [onFilesAccepted]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files).filter((file) =>
        file.type.startsWith('image/')
      );
      if (files.length > 0) {
        onFilesAccepted(files);
      }
    }
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className="flex flex-col items-center justify-center w-full h-full min-h-[400px] border-2 border-dashed border-zinc-700 rounded-2xl bg-zinc-900/50 hover:bg-zinc-800/50 hover:border-indigo-500 transition-all cursor-pointer group"
    >
      <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer p-10">
        <div className="w-20 h-20 rounded-full bg-zinc-800 group-hover:bg-zinc-700 flex items-center justify-center mb-6 transition-colors shadow-xl">
          <Upload className="w-10 h-10 text-zinc-400 group-hover:text-indigo-400 transition-colors" />
        </div>
        <h3 className="text-xl font-semibold text-zinc-200 mb-2">
          Upload Screenshots
        </h3>
        <p className="text-zinc-500 text-center max-w-sm mb-6">
          Drag and drop your images here, or click to browse. Supports multiple files.
        </p>
        <div className="flex gap-4">
            <span className="px-3 py-1 bg-zinc-800 rounded text-xs text-zinc-400 border border-zinc-700">PNG</span>
            <span className="px-3 py-1 bg-zinc-800 rounded text-xs text-zinc-400 border border-zinc-700">JPG</span>
            <span className="px-3 py-1 bg-zinc-800 rounded text-xs text-zinc-400 border border-zinc-700">WEBP</span>
        </div>
        <input
          id="file-upload"
          type="file"
          className="hidden"
          multiple
          accept="image/*"
          onChange={handleFileInput}
        />
      </label>
    </div>
  );
};

export default Dropzone;
