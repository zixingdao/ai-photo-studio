import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ArtStyle, WatermarkType } from '@/types';
import type { ScenicSpot } from '@/types/scenic';
import { ART_STYLES, WATERMARK_OPTIONS, STYLE_WATERMARK_MAP } from '@/types';
import { SCENIC_SPOTS } from '@/types/scenic';

interface StyleStore {
  selectedStyle: ArtStyle;
  selectedWatermark: WatermarkType;
  selectedScenic: ScenicSpot;
  
  // Actions
  setStyle: (style: ArtStyle) => void;
  setWatermark: (type: WatermarkType) => void;
  setScenic: (scenic: ScenicSpot) => void;
}

export const useStyleStore = create<StyleStore>()(
  persist(
    (set) => ({
      selectedStyle: ART_STYLES[0],
      selectedWatermark: STYLE_WATERMARK_MAP[ART_STYLES[0].id],
      selectedScenic: SCENIC_SPOTS[0],
      
      // 选择风格时自动设置对应水印
      setStyle: (style) => set({ 
        selectedStyle: style,
        selectedWatermark: STYLE_WATERMARK_MAP[style.id] || 'none'
      }),
      setWatermark: (type) => set({ selectedWatermark: type }),
      setScenic: (scenic) => set({ selectedScenic: scenic }),
    }),
    {
      name: 'style-storage',
    }
  )
);

export { ART_STYLES, WATERMARK_OPTIONS, STYLE_WATERMARK_MAP, SCENIC_SPOTS };
