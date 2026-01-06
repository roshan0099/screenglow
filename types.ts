
export interface EditorState {
  padding: number;
  borderRadius: number;
  shadow: number;
  background: string;
  backgroundType: 'color' | 'image';
  bgImage: string;
  aspectRatio: string; // "auto", "1:1", "16:9", "4:3", "Twitter", "Instagram"
  scale: number;
  direction: 'row' | 'column' | 'grid';
  inset: number;
}

export interface ImageTransforms {
  flipH: boolean;
  flipV: boolean;
  rotate: number; // in degrees, 0, 90, 180, 270
  crop?: {
    x: number; // percentage 0-100
    y: number; // percentage 0-100
    width: number; // percentage 0-100
    height: number; // percentage 0-100
  };
}

export interface ImageItem {
  id: string;
  url: string;
  originalUrl?: string; // For non-destructive edits
  width: number;
  height: number;
  transforms?: ImageTransforms;
}

export interface GradientPreset {
  name: string;
  value: string;
}

export interface BackgroundImagePreset {
  name: string;
  url: string;
}

export type AspectRatioType = 'auto' | '1:1' | '16:9' | '4:3' | '9:16';
