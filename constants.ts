
import { GradientPreset, BackgroundImagePreset } from './types';

export const GRADIENTS: GradientPreset[] = [
  { name: 'White', value: '#ffffff' },
  { name: 'Clean', value: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' },
  { name: 'Hyper', value: 'linear-gradient(to right, #ec4899, #8b5cf6)' },
  { name: 'Ocean', value: 'linear-gradient(to right, #06b6d4, #3b82f6)' },
  { name: 'Sunset', value: 'linear-gradient(to right, #f97316, #db2777)' },
  { name: 'Peach', value: 'linear-gradient(to right, #fca5a5, #fcd34d)' },
  { name: 'Mint', value: 'linear-gradient(to right, #6ee7b7, #3b82f6)' },
  { name: 'Midnight', value: 'linear-gradient(to right, #1e293b, #0f172a)' },
  { name: 'Cotton Candy', value: 'linear-gradient(to right, #f472b6, #d8b4fe)' },
  { name: 'Warmth', value: 'linear-gradient(to right, #fcd34d, #ef4444)' },
  { name: 'Aurora', value: 'linear-gradient(to right, #00c6ff, #0072ff)' },
  { name: 'Deep Purple', value: '#1e1b4b' },
  { name: 'Black', value: '#000000' },
];

export const BACKGROUND_IMAGES: BackgroundImagePreset[] = [
  { name: 'Abstract Silk', url: 'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Mountain Mist', url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Alpine Lake', url: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Cyberpunk', url: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Warm Sand', url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Desert Dunes', url: 'https://images.unsplash.com/photo-1473580044384-7ba9967e16a0?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Cloudscape', url: 'https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?auto=format&fit=crop&w=1200&q=80' },
  { name: 'Glassy', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80' },
];

export const ASPECT_RATIOS: { label: string; value: string }[] = [
  { label: 'Auto', value: 'auto' },
  { label: 'Square (1:1)', value: '1:1' },
  { label: 'Landscape (16:9)', value: '16:9' },
  { label: 'Portrait (9:16)', value: '9:16' },
  { label: 'Standard (4:3)', value: '4:3' },
];

export const DEFAULT_STATE = {
  padding: 64,
  borderRadius: 12,
  shadow: 50,
  background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
  backgroundType: 'color' as const,
  bgImage: '',
  aspectRatio: 'auto',
  scale: 1,
  direction: 'row' as const,
  inset: 0,
};
