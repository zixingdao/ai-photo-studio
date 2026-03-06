import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { SlidePanel } from '@/components/ui/SlidePanel';
import { ART_STYLES } from '@/types';
import { SCENIC_SPOTS } from '@/types/scenic';
import { theme } from '@/styles';
import type { ArtStyle } from '@/types';
import type { ScenicSpot } from '@/types/scenic';
import {
  PreviewContainer,
  PreviewImageWrapper,
  PreviewImage,
  PreviewOverlay,
  PreviewInfo,
  PreviewLabel,
  PreviewValue,
  SelectorSection,
  SelectorTitle,
  SelectorGrid,
  SelectorItem,
  SelectorIcon,
  SelectorName,
  Divider,
} from './styles';

interface PreviewPanelProps {
  isOpen: boolean;
  onClose: () => void;
  selectedStyle: ArtStyle;
  selectedScenic: ScenicSpot;
  isGenerating: boolean;
  resultImage: string | null;
  onStyleChange: (style: ArtStyle) => void;
  onScenicChange: (scenic: ScenicSpot) => void;
  onGenerate: () => void;
}

export function PreviewPanel({
  isOpen,
  onClose,
  selectedStyle,
  selectedScenic,
  isGenerating,
  resultImage,
  onStyleChange,
  onScenicChange,
  onGenerate,
}: PreviewPanelProps) {
  const previewImage = `/previews/watermarked/${selectedStyle.id}_${selectedScenic.id}.jpg`;
  const fallbackImage = `/previews/generated/${selectedStyle.id}_${selectedScenic.id}.jpg`;

  const handleImageError = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    if (target.src !== fallbackImage && target.src !== window.location.origin + fallbackImage) {
      target.src = fallbackImage;
    }
  }, [fallbackImage]);

  return (
    <SlidePanel
      isOpen={isOpen}
      onClose={onClose}
      title="👁️ 效果预览"
      position="right"
      size="medium"
    >
      <PreviewContainer>
        {/* 预览图片 - 始终显示风格+背景的预览图（已带水印） */}
        <PreviewImageWrapper>
          <PreviewImage 
            src={previewImage}
            alt={`${selectedStyle.name} - ${selectedScenic.name}`}
            onError={handleImageError}
          />
          <PreviewOverlay />

          <PreviewInfo>
            <PreviewLabel>艺术风格</PreviewLabel>
            <PreviewValue>{selectedStyle.name}</PreviewValue>
            
            {selectedScenic.id !== 'none' && (
              <>
                <PreviewLabel style={{ marginTop: theme.spacing[3] }}>背景景点</PreviewLabel>
                <PreviewValue>{selectedScenic.name}</PreviewValue>
              </>
            )}
          </PreviewInfo>
        </PreviewImageWrapper>

        <Divider />

        {/* 风格选择器 */}
        <SelectorSection>
          <SelectorTitle>🎨 选择艺术风格</SelectorTitle>
          <SelectorGrid>
            {ART_STYLES.map((style) => (
              <SelectorItem
                key={style.id}
                selected={selectedStyle.id === style.id}
                onClick={() => onStyleChange(style)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <SelectorIcon>{style.icon}</SelectorIcon>
                <SelectorName>{style.name}</SelectorName>
              </SelectorItem>
            ))}
          </SelectorGrid>
        </SelectorSection>

        <Divider />

        {/* 背景选择器 */}
        <SelectorSection>
          <SelectorTitle>🏞️ 选择背景景点</SelectorTitle>
          <SelectorGrid>
            {SCENIC_SPOTS.map((scenic) => (
              <SelectorItem
                key={scenic.id}
                selected={selectedScenic.id === scenic.id}
                onClick={() => onScenicChange(scenic)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <SelectorIcon>{scenic.icon}</SelectorIcon>
                <SelectorName>{scenic.name}</SelectorName>
              </SelectorItem>
            ))}
          </SelectorGrid>
        </SelectorSection>

        {/* 预览面板中的生成按钮 - 始终显示 */}
        {!isGenerating && !resultImage && (
          <>
            <Divider />
            <motion.button
              style={{
                padding: `${theme.spacing[3]} ${theme.spacing[4]}`,
                background: `linear-gradient(135deg, ${theme.colors.ocean[500]}, ${theme.colors.ocean[600]})`,
                borderRadius: theme.borderRadius.lg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: theme.spacing[2],
                color: 'white',
                border: 'none',
                cursor: 'pointer',
                fontSize: theme.fontSizes.base,
                fontWeight: 500,
                boxShadow: theme.shadows.md,
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onGenerate}
            >
              <Sparkles style={{ width: '1.25rem', height: '1.25rem' }} />
              <span>生成艺术照</span>
            </motion.button>
          </>
        )}
      </PreviewContainer>
    </SlidePanel>
  );
}
