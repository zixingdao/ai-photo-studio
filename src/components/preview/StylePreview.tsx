import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import { Eye, X } from 'lucide-react';
import { useStyleStore } from '@/stores';
import { theme } from '@/styles';

const PreviewContainer = styled.div`
  width: 100%;
`;

const SmallButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[1]};
  padding: ${theme.spacing[2]} ${theme.spacing[3]};
  background: ${theme.colors.ocean[500]};
  color: white;
  border: none;
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.fontSizes.sm};
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  width: 100%;
  justify-content: center;
  
  &:hover {
    background: ${theme.colors.ocean[600]};
  }
`;

const PreviewPanel = styled(motion.div)`
  margin-top: ${theme.spacing[3]};
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: ${theme.borderRadius.lg};
  overflow: hidden;
  box-shadow: ${theme.shadows.lg};
`;

const PreviewHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${theme.spacing[2]} ${theme.spacing[3]};
  background: linear-gradient(135deg, ${theme.colors.ocean[50]} 0%, white 100%);
  border-bottom: 1px solid ${theme.colors.gray[200]};
`;

const PreviewTitle = styled.h3`
  font-size: ${theme.fontSizes.sm};
  font-weight: 600;
  color: ${theme.colors.gray[700]};
  display: flex;
  align-items: center;
  gap: ${theme.spacing[1]};
`;

const CloseButton = styled(motion.button)`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.1);
  border: none;
  cursor: pointer;
  color: ${theme.colors.gray[600]};
  
  &:hover {
    background: rgba(0, 0, 0, 0.15);
  }
`;

const PreviewImageContainer = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 3/4;
  background: ${theme.colors.gray[100]};
  overflow: hidden;
`;

const PreviewImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const PreviewOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent 60%, rgba(0,0,0,0.7) 100%);
`;

const PreviewInfo = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: ${theme.spacing[3]};
  color: white;
`;

const PreviewLabel = styled.div`
  font-size: ${theme.fontSizes.xs};
  opacity: 0.8;
  margin-bottom: 2px;
`;

const PreviewValue = styled.div`
  font-weight: 600;
  font-size: ${theme.fontSizes.sm};
`;

const WatermarkOverlay = styled.img`
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  width: 2rem;
  height: 2rem;
  object-fit: contain;
  opacity: 0.9;
`;

const InfoBadge = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[1]};
  padding: ${theme.spacing[2]} ${theme.spacing[3]};
  background: ${theme.colors.gray[50]};
  border-top: 1px solid ${theme.colors.gray[200]};
  font-size: ${theme.fontSizes.xs};
  color: ${theme.colors.gray[600]};
  flex-wrap: wrap;
`;

export function StylePreview() {
  const [isOpen, setIsOpen] = useState(false);
  const { selectedStyle, selectedScenic, selectedWatermark } = useStyleStore();

  // 根据选中的风格和景点构建预览图路径
  const previewImage = `/previews/watermarked/${selectedStyle.id}_${selectedScenic.id}.jpg`;
  const fallbackImage = `/previews/generated/${selectedStyle.id}_${selectedScenic.id}.jpg`;

  return (
    <PreviewContainer>
      {/* 小预览按钮 */}
      <SmallButton
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Eye style={{ width: '1rem', height: '1rem' }} />
        <span>{isOpen ? '关闭预览' : '效果预览'}</span>
      </SmallButton>

      {/* 预览面板 - 点击按钮后弹出 */}
      <AnimatePresence>
        {isOpen && (
          <PreviewPanel
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <PreviewHeader>
              <PreviewTitle>
                <span>👁️</span>
                <span>效果预览</span>
              </PreviewTitle>
              <CloseButton
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(false)}
              >
                <X style={{ width: '0.875rem', height: '0.875rem' }} />
              </CloseButton>
            </PreviewHeader>

            <PreviewImageContainer>
              <PreviewImage 
                src={previewImage}
                alt={`${selectedStyle.name} - ${selectedScenic.name}`}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  if (target.src !== fallbackImage && target.src !== window.location.origin + fallbackImage) {
                    target.src = fallbackImage;
                  }
                }}
              />
              <PreviewOverlay />
              
              {/* 水印预览 */}
              {selectedWatermark !== 'none' && (
                <WatermarkOverlay 
                  src={`/watermarks/transparent/pingtan-${selectedWatermark}_transparent.png`}
                  alt="水印"
                  onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
                />
              )}

              <PreviewInfo>
                <PreviewLabel>艺术风格</PreviewLabel>
                <PreviewValue>{selectedStyle.name}</PreviewValue>
                
                {selectedScenic.id !== 'none' && (
                  <>
                    <PreviewLabel style={{ marginTop: theme.spacing[2] }}>背景景点</PreviewLabel>
                    <PreviewValue>{selectedScenic.name}</PreviewValue>
                  </>
                )}
              </PreviewInfo>
            </PreviewImageContainer>

            <InfoBadge>
              <span>🎨</span>
              <span>{selectedStyle.name}</span>
              {selectedScenic.id !== 'none' && (
                <>
                  <span>•</span>
                  <span>🏞️ {selectedScenic.name}</span>
                </>
              )}
            </InfoBadge>
          </PreviewPanel>
        )}
      </AnimatePresence>
    </PreviewContainer>
  );
}
