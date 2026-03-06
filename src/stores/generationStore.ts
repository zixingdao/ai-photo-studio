import { create } from 'zustand';
import { generateArtStyleImage, IMAGE_EDIT_MODEL } from '@/services';
import { GENERATION_CONFIG } from '@/constants';
import type { ArtStyle } from '@/types';
import type { ScenicSpot } from '@/types/scenic';

interface GenerationStore {
  isGenerating: boolean;
  progress: number;
  status: string;
  resultImage: string | null;
  error: string | null;
  timeLeft: number; // 剩余时间（秒）
  selectedModel: string; // 当前选择的模型
  
  // Actions
  generate: (image: string, style: ArtStyle, scenic?: ScenicSpot) => Promise<string | undefined>;
  reset: () => void;
  setSelectedModel: (model: string) => void;
}

// 生成总时间（秒）
const GENERATION_TIME = GENERATION_CONFIG.DEFAULT_TIMEOUT;

export const useGenerationStore = create<GenerationStore>((set, get) => ({
  isGenerating: false,
  progress: 0,
  status: '',
  resultImage: null,
  error: null,
  timeLeft: GENERATION_TIME,
  selectedModel: IMAGE_EDIT_MODEL, // 默认使用标准版

  generate: async (image: string, style: ArtStyle, scenic?: ScenicSpot) => {
    const { selectedModel } = get();
    
    set({ 
      isGenerating: true, 
      progress: 0, 
      status: '正在生成...',
      error: null,
      resultImage: null,
      timeLeft: GENERATION_TIME
    });

    // 启动进度条动画
    const startTime = Date.now();
    const duration = GENERATION_TIME * 1000; // 转换为毫秒
    
    let progressInterval: ReturnType<typeof setInterval> | null = null;
    
    try {
      progressInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min((elapsed / duration) * 100, 99); // 最多到99%，等完成后再到100%
        const timeLeft = Math.max(Math.ceil((duration - elapsed) / 1000), 0);
        
        set({ 
          progress,
          timeLeft,
          status: `正在生成...${timeLeft}秒`
        });
      }, GENERATION_CONFIG.PROGRESS_UPDATE_INTERVAL);

      const resultUrl = await generateArtStyleImage(
        image, 
        style,
        scenic,
        selectedModel // 使用选择的模型
      );
      
      set({ 
        resultImage: resultUrl, 
        progress: 100,
        timeLeft: 0,
        status: '完成',
        isGenerating: false 
      });
      
      return resultUrl;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '生成失败，请重试';
      console.error('生成图片失败:', err);
      set({ 
        error: errorMessage,
        isGenerating: false,
        progress: 0,
        timeLeft: 0,
        status: ''
      });
      return undefined;
    } finally {
      // 确保总是清理定时器
      if (progressInterval) {
        clearInterval(progressInterval);
      }
    }
  },

  reset: () => {
    set({ 
      isGenerating: false, 
      progress: 0, 
      status: '',
      resultImage: null, 
      error: null,
      timeLeft: GENERATION_TIME
    });
  },
  
  setSelectedModel: (model: string) => {
    set({ selectedModel: model });
  }
}));
