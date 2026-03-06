import { useCallback } from 'react';
import { useGenerationStore } from '@/stores';
import type { ArtStyle } from '@/types';
import type { ScenicSpot } from '@/types/scenic';

export function useImageGeneration() {
  const {
    isGenerating,
    progress,
    status,
    resultImage,
    error,
    generate,
    reset,
  } = useGenerationStore();

  const generateImage = useCallback(async (image: string, style: ArtStyle, scenic?: ScenicSpot) => {
    return await generate(image, style, scenic);
  }, [generate]);

  return {
    isGenerating,
    progress,
    status,
    resultImage,
    error,
    generateImage,
    reset,
  };
}
