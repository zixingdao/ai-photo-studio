import { useEffect, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera } from 'lucide-react';

interface CameraPreviewProps {
  stream: MediaStream | null;
  capturedImage: string | null;
  isCapturing: boolean;
  countdown: number;
  error: string | null;
}

export const CameraPreview = forwardRef<HTMLVideoElement, CameraPreviewProps>(
  ({ stream, capturedImage, isCapturing, countdown, error }, ref) => {
    useEffect(() => {
      if (typeof ref === 'function') return;
      if (ref?.current && stream) {
        ref.current.srcObject = stream;
        // 确保视频播放
        ref.current.play().catch(console.error);
      }
    }, [stream, ref, capturedImage]); // 添加 capturedImage 依赖，重拍时重新加载

    if (error) {
      return (
        <div className="relative w-full h-full flex items-center justify-center bg-ocean-900/50 rounded-2xl">
          <div className="text-center text-white p-8">
            <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">{error}</p>
            <p className="text-sm opacity-70 mt-2">请检查摄像头权限设置</p>
          </div>
        </div>
      );
    }

    return (
      <div className="relative w-full h-full overflow-hidden rounded-2xl bg-black">
        {/* 视频预览 */}
        {!capturedImage && (
          <video
            ref={ref}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        )}

        {/* 拍摄后的图片预览 */}
        <AnimatePresence>
          {capturedImage && (
            <motion.img
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              src={capturedImage}
              alt="Captured"
              className="w-full h-full object-cover"
            />
          )}
        </AnimatePresence>

        {/* 倒计时 */}
        <AnimatePresence>
          {isCapturing && countdown > 0 && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-32 h-32 rounded-full bg-white/90 flex items-center justify-center shadow-2xl">
                <span className="text-6xl font-bold text-ocean-600">
                  {countdown}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 网格线 */}
        {!capturedImage && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="w-full h-full grid grid-cols-3 grid-rows-3">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="border border-white/10" />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }
);

CameraPreview.displayName = 'CameraPreview';
