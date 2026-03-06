import { useCallback } from 'react';
import { Image as ImageIcon, Trash2 } from 'lucide-react';
import { SlidePanel } from '@/components/ui/SlidePanel';
import type { GalleryItem } from '@/stores/galleryStore';
import {
  GalleryContainer,
  GalleryHeader,
  GalleryTitle,
  GalleryCount,
  ClearHistoryButton,
  GalleryGrid,
  GalleryItemWrapper,
  GalleryItemImage,
  GalleryItemInfo,
  EmptyGallery,
} from './styles';

interface GalleryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  items: GalleryItem[];
  onClearHistory: () => void;
}

export function GalleryPanel({
  isOpen,
  onClose,
  items,
  onClearHistory,
}: GalleryPanelProps) {
  const handleItemClick = useCallback((imageUrl: string) => {
    window.open(imageUrl, '_blank');
  }, []);

  return (
    <SlidePanel
      isOpen={isOpen}
      onClose={onClose}
      title="🖼️ 相册"
      position="right"
      size="medium"
    >
      <GalleryContainer>
        <GalleryHeader>
          <div>
            <GalleryTitle>历史照片</GalleryTitle>
            <GalleryCount>共 {items.length} 张</GalleryCount>
          </div>
          {items.length > 0 && (
            <ClearHistoryButton
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClearHistory}
            >
              <Trash2 style={{ width: '1rem', height: '1rem' }} />
              <span>清空历史</span>
            </ClearHistoryButton>
          )}
        </GalleryHeader>

        {items.length === 0 ? (
          <EmptyGallery>
            <ImageIcon style={{ width: '3rem', height: '3rem', opacity: 0.3, marginBottom: '0.75rem' }} />
            <p>暂无照片</p>
            <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
              拍摄并生成艺术照后，照片将显示在这里
            </p>
          </EmptyGallery>
        ) : (
          <GalleryGrid>
            {items.map((item) => (
              <GalleryItemWrapper
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.02 }}
                onClick={() => handleItemClick(item.imageUrl)}
              >
                <GalleryItemImage src={item.imageUrl} alt={item.styleName} />
                <GalleryItemInfo>
                  {item.styleName} · {item.scenicName}
                </GalleryItemInfo>
              </GalleryItemWrapper>
            ))}
          </GalleryGrid>
        )}
      </GalleryContainer>
    </SlidePanel>
  );
}
