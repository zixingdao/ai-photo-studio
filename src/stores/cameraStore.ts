import { create } from 'zustand';
import { CAMERA_CONFIG } from '@/constants';

interface CameraStore {
  stream: MediaStream | null;
  capturedImage: string | null;
  isCapturing: boolean;
  countdown: number;
  error: string | null;
  facingMode: 'user' | 'environment';
  
  // Actions
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  switchCamera: () => Promise<void>;
  capture: () => Promise<string | null>;
  retake: () => void;
  setCountdown: (count: number) => void;
  setError: (error: string | null) => void;
}

export const useCameraStore = create<CameraStore>((set, get) => ({
  stream: null,
  capturedImage: null,
  isCapturing: false,
  countdown: 3,
  error: null,
  facingMode: 'user',

  startCamera: async () => {
    try {
      const { facingMode } = get();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: facingMode, 
          width: { ideal: CAMERA_CONFIG.RESOLUTION.width }, 
          height: { ideal: CAMERA_CONFIG.RESOLUTION.height } 
        },
        audio: false
      });
      set({ stream, error: null });
    } catch (err) {
      set({ error: '无法访问摄像头，请检查权限设置' });
      console.error('Camera error:', err);
    }
  },

  stopCamera: () => {
    const { stream } = get();
    stream?.getTracks().forEach(track => track.stop());
    set({ stream: null });
  },

  switchCamera: async () => {
    const { stopCamera, startCamera, facingMode } = get();
    
    // 先停止当前摄像头
    stopCamera();
    
    // 切换前后摄像头
    const newFacingMode = facingMode === 'user' ? 'environment' : 'user';
    set({ facingMode: newFacingMode });
    
    // 重新启动摄像头
    await startCamera();
  },

  capture: async () => {
    const { stream } = get();
    if (!stream) return null;

    const video = document.createElement('video');
    video.srcObject = stream;
    video.play();

    const canvas = document.createElement('canvas');
    canvas.width = CAMERA_CONFIG.RESOLUTION.width;
    canvas.height = CAMERA_CONFIG.RESOLUTION.height;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return null;

    // 等待视频准备好
    return new Promise<string | null>((resolve) => {
      video.onloadeddata = () => {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL('image/jpeg', CAMERA_CONFIG.QUALITY);
        set({ capturedImage: imageData, isCapturing: false });
        resolve(imageData);
      };
      
      video.onerror = () => {
        resolve(null);
      };
    });
  },

  retake: async () => {
    set({ capturedImage: null, isCapturing: false, countdown: 3 });
    // 重新初始化摄像头流，确保视频预览正常
    const { stream } = get();
    if (!stream) {
      await get().startCamera();
    }
  },

  setCountdown: (count) => set({ countdown: count }),
  setError: (error) => set({ error }),
}));
