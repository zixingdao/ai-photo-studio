import styled from 'styled-components';
import { motion } from 'framer-motion';
import { theme } from '@/styles';

// 页面容器
export const PageContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, ${theme.colors.ocean[50]} 0%, #ffffff 50%, ${theme.colors.ocean[100]} 100%);
  display: flex;
  flex-direction: column;
`;

// 顶部导航栏
export const Header = styled(motion.header)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${theme.spacing[3]} ${theme.spacing[4]};
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  z-index: 100;
`;

export const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[2]};
`;

export const LogoText = styled.span`
  font-size: ${theme.fontSizes.lg};
  font-family: serif;
  color: ${theme.colors.ocean[800]};
  font-weight: 600;
`;

export const LogoSubtext = styled.span`
  font-size: ${theme.fontSizes.sm};
  font-weight: 300;
  color: ${theme.colors.ocean[600]};
`;

export const HeaderButton = styled.button.withConfig({
  shouldForwardProp: (prop) => prop !== 'active',
})<{ active?: boolean }>`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[1]};
  padding: ${theme.spacing[1]} ${theme.spacing[2]};
  border-radius: ${theme.borderRadius.md};
  background: ${props => props.active 
    ? `linear-gradient(135deg, ${theme.colors.ocean[500]}, ${theme.colors.ocean[600]})`
    : 'rgba(255, 255, 255, 0.5)'
  };
  border: 1px solid ${props => props.active ? theme.colors.ocean[500] : theme.colors.border};
  color: ${props => props.active ? 'white' : theme.colors.gray[700]};
  font-size: ${theme.fontSizes.sm};
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${props => props.active 
      ? `linear-gradient(135deg, ${theme.colors.ocean[500]}, ${theme.colors.ocean[600]})`
      : 'rgba(255, 255, 255, 0.8)'
    };
  }
`;

// 主内容区域 - 左右布局
export const MainContent = styled.div`
  flex: 1;
  display: flex;
  gap: ${theme.spacing[4]};
  padding: ${theme.spacing[4]};
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  
  @media (max-width: 1024px) {
    flex-direction: column;
  }
`;

// 左侧 - 相机区域
export const LeftSection = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing[3]};
  min-width: 0;
`;

// 相机容器
export const CameraContainer = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: ${theme.borderRadius.xl};
  overflow: hidden;
  box-shadow: ${theme.shadows.xl};
  background: black;
`;

// 拍照按钮
export const ShutterButton = styled(motion.button)`
  position: absolute;
  bottom: 1.5rem;
  left: 50%;
  transform: translateX(-50%);
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  background: white;
  box-shadow: ${theme.shadows.lg};
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4px solid ${theme.colors.ocean[400]};
  cursor: pointer;
  z-index: 30;
`;

export const ShutterInner = styled.div`
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: ${theme.colors.ocean[500]};
`;

// 重拍按钮
export const RetakeButton = styled(motion.button)`
  position: absolute;
  top: 1rem;
  right: 1rem;
  padding: ${theme.spacing[2]} ${theme.spacing[3]};
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  border-radius: ${theme.borderRadius.lg};
  display: flex;
  align-items: center;
  gap: ${theme.spacing[2]};
  color: white;
  border: none;
  cursor: pointer;
  font-size: ${theme.fontSizes.sm};
  z-index: 30;
`;

// 倒计时
export const CountdownOverlay = styled(motion.div)`
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 25;
`;

export const CountdownNumber = styled(motion.div)`
  font-size: 8rem;
  font-weight: 700;
  color: white;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
`;

// 生成中遮罩
export const LoadingOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  z-index: 25;
`;

export const LoadingSpinner = styled(motion.div)`
  width: 3rem;
  height: 3rem;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  margin-bottom: ${theme.spacing[3]};
`;

export const LoadingText = styled.p`
  font-size: ${theme.fontSizes.base};
  font-weight: 500;
  margin-bottom: ${theme.spacing[2]};
`;

export const ErrorText = styled.p`
  font-size: ${theme.fontSizes.sm};
  color: #ef4444;
  margin-top: ${theme.spacing[2]};
  max-width: 80%;
  text-align: center;
  padding: ${theme.spacing[2]};
  background: rgba(239, 68, 68, 0.1);
  border-radius: ${theme.borderRadius.md};
`;

export const ProgressBar = styled.div`
  width: 12rem;
  height: 0.375rem;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 9999px;
  overflow: hidden;
`;

export const ProgressFill = styled(motion.div)`
  height: 100%;
  background: ${theme.colors.ocean[400]};
`;

export const ProgressText = styled.p`
  margin-top: ${theme.spacing[1]};
  font-size: ${theme.fontSizes.sm};
  opacity: 0.7;
`;

// 结果显示
export const ResultContainer = styled(motion.div)`
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: ${theme.spacing[4]};
  z-index: 40;
`;

export const ResultTitle = styled.h3`
  font-size: ${theme.fontSizes.lg};
  font-weight: 600;
  color: white;
  margin-bottom: ${theme.spacing[4]};
  display: flex;
  align-items: center;
  gap: ${theme.spacing[2]};
`;

export const ResultImageContainer = styled.div`
  width: 100%;
  max-width: 400px;
  border-radius: ${theme.borderRadius.xl};
  overflow: hidden;
  box-shadow: ${theme.shadows.xl};
  position: relative;
`;

export const ResultImage = styled.img`
  width: 100%;
  display: block;
`;

export const ButtonGroup = styled.div`
  display: flex;
  gap: ${theme.spacing[3]};
  margin-top: ${theme.spacing[6]};
`;

// 操作按钮
export const ActionButton = styled(motion.button)<{ variant?: 'outline' | 'primary' }>`
  padding: ${theme.spacing[3]} ${theme.spacing[6]};
  border-radius: ${theme.borderRadius.lg};
  font-size: ${theme.fontSizes.base};
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: ${theme.spacing[2]};
  cursor: pointer;
  border: none;
  
  ${props => props.variant === 'outline' ? `
    background: rgba(255, 255, 255, 0.1);
    color: white;
    border: 1px solid rgba(255, 255, 255, 0.3);
  ` : `
    background: ${theme.colors.ocean[500]};
    color: white;
  `}
`;

// 底部信息
export const Footer = styled(motion.footer)`
  text-align: center;
  padding: ${theme.spacing[3]};
  color: ${theme.colors.gray[500]};
  font-size: ${theme.fontSizes.xs};
  background: rgba(255, 255, 255, 0.5);
`;

// 生成按钮（拍照后显示）
export const GenerateButton = styled(motion.button)`
  position: absolute;
  bottom: 1.5rem;
  right: 1.5rem;
  padding: ${theme.spacing[3]} ${theme.spacing[5]};
  background: linear-gradient(135deg, ${theme.colors.ocean[500]}, ${theme.colors.ocean[600]});
  border-radius: ${theme.borderRadius.lg};
  display: flex;
  align-items: center;
  gap: ${theme.spacing[2]};
  color: white;
  border: none;
  cursor: pointer;
  font-size: ${theme.fontSizes.base};
  font-weight: 500;
  z-index: 30;
  box-shadow: ${theme.shadows.lg};
`;

// 未拍照提示弹窗
export const NoPhotoAlert = styled(motion.div)`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(10px);
  padding: ${theme.spacing[6]} ${theme.spacing[8]};
  border-radius: ${theme.borderRadius.xl};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${theme.spacing[4]};
  color: white;
  z-index: 2000;
  box-shadow: ${theme.shadows.xl};
`;

export const NoPhotoIcon = styled.div`
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const NoPhotoText = styled.p`
  font-size: ${theme.fontSizes.lg};
  font-weight: 500;
  opacity: 0.9;
`;

// ===== 相册样式 =====
export const GalleryContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: ${theme.spacing[3]};
`;

export const GalleryHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: ${theme.spacing[3]};
  border-bottom: 1px solid ${theme.colors.gray[200]};
`;

export const GalleryTitle = styled.h3`
  font-size: ${theme.fontSizes.base};
  font-weight: 600;
  color: ${theme.colors.gray[800]};
  margin: 0;
`;

export const GalleryCount = styled.span`
  font-size: ${theme.fontSizes.sm};
  color: ${theme.colors.gray[500]};
`;

export const ClearHistoryButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[1]};
  padding: ${theme.spacing[1]} ${theme.spacing[2]};
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: ${theme.borderRadius.md};
  color: ${theme.colors.error || '#ef4444'};
  font-size: ${theme.fontSizes.sm};
  cursor: pointer;
  
  &:hover {
    background: rgba(239, 68, 68, 0.2);
  }
`;

export const GalleryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: ${theme.spacing[2]};
  overflow-y: auto;
  padding-right: ${theme.spacing[1]};
  
  &::-webkit-scrollbar {
    width: 4px;
  }
  
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${theme.colors.gray[300]};
    border-radius: 2px;
  }
`;

export const GalleryItemWrapper = styled(motion.div)`
  position: relative;
  aspect-ratio: 1;
  border-radius: ${theme.borderRadius.lg};
  overflow: hidden;
  background: ${theme.colors.gray[100]};
  cursor: pointer;
  
  &:hover {
    box-shadow: ${theme.shadows.md};
  }
`;

export const GalleryItemImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const GalleryItemInfo = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: ${theme.spacing[1]} ${theme.spacing[2]};
  background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
  color: white;
  font-size: ${theme.fontSizes.xs};
`;

export const EmptyGallery = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: ${theme.spacing[8]} ${theme.spacing[4]};
  color: ${theme.colors.gray[400]};
  text-align: center;
`;

// ===== 预览面板内容样式 =====
export const PreviewContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing[2]};
  height: 100%;
`;

export const PreviewImageWrapper = styled.div`
  position: relative;
  width: 100%;
  min-height: 200px;
  max-height: 45vh;
  border-radius: ${theme.borderRadius.lg};
  overflow: hidden;
  background: ${theme.colors.gray[100]};
  box-shadow: ${theme.shadows.md};
  flex-shrink: 0;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`;

export const PreviewImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const PreviewOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.7) 100%);
`;

export const PreviewInfo = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: ${theme.spacing[2]};
  color: white;
`;

export const PreviewLabel = styled.div`
  font-size: ${theme.fontSizes.xs};
  opacity: 0.8;
  margin-bottom: 2px;
`;

export const PreviewValue = styled.div`
  font-weight: 600;
  font-size: ${theme.fontSizes.sm};
`;

// 选择器区域样式
export const SelectorSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing[1]};
`;

export const SelectorTitle = styled.h4`
  font-size: ${theme.fontSizes.xs};
  font-weight: 600;
  color: ${theme.colors.gray[700]};
  margin: 0;
  display: flex;
  align-items: center;
  gap: ${theme.spacing[1]};
`;

export const SelectorGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: ${theme.spacing[1]};
`;

export const SelectorItem = styled(motion.button)<{ selected?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: ${theme.spacing[1]} 4px;
  border-radius: ${theme.borderRadius.md};
  border: 2px solid ${props => props.selected ? theme.colors.ocean[500] : 'transparent'};
  background: ${props => props.selected ? theme.colors.ocean[50] : theme.colors.gray[50]};
  cursor: pointer;
  transition: all 0.2s ease;
  min-height: 0;
  
  &:hover {
    background: ${props => props.selected ? theme.colors.ocean[50] : theme.colors.gray[100]};
    border-color: ${props => props.selected ? theme.colors.ocean[500] : theme.colors.ocean[300]};
  }
`;

export const SelectorIcon = styled.span`
  font-size: 1.25rem;
  line-height: 1;
`;

export const SelectorName = styled.span`
  font-size: 11px;
  color: ${theme.colors.gray[700]};
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  line-height: 1.2;
`;

export const Divider = styled.div`
  height: 1px;
  background: ${theme.colors.gray[200]};
  margin: ${theme.spacing[1]} 0;
`;
