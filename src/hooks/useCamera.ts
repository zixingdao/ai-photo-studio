import { useCallback, useRef, useEffect } from 'react';
import { useCameraStore } from '@/stores';
import { CAMERA_CONFIG } from '@/constants';

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const {
    stream,
    capturedImage,
    isCapturing,
    countdown,
    error,
    startCamera,
    stopCamera,
    retake,
    setCountdown,
  } = useCameraStore();

  // 清理定时器
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  // 将 stream 绑定到 video 元素
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  // 拍照
  const capture = useCallback(async (): Promise<string | null> => {
    if (!videoRef.current || !stream) return null;

    const canvas = document.createElement('canvas');
    canvas.width = CAMERA_CONFIG.RESOLUTION.width;
    canvas.height = CAMERA_CONFIG.RESOLUTION.height;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return null;

    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const imageData = canvas.toDataURL('image/jpeg', CAMERA_CONFIG.QUALITY);
    
    useCameraStore.setState({ capturedImage: imageData, isCapturing: false });
    return imageData;
  }, [stream]);

  // 倒计时拍照
  const startCountdown = useCallback(() => {
    // 清理之前的定时器
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    useCameraStore.setState({ isCapturing: true });
    let count = CAMERA_CONFIG.COUNTDOWN_SECONDS;
    setCountdown(count);

    timerRef.current = setInterval(() => {
      count--;
      if (count > 0) {
        setCountdown(count);
      } else {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setCountdown(0);
        capture();
      }
    }, 1000);
  }, [capture, setCountdown]);

  return {
    videoRef,
    stream,
    capturedImage,
    isCapturing,
    countdown,
    error,
    startCamera,
    stopCamera,
    capture,
    retake,
    startCountdown,
  };
}
