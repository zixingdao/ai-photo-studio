import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import { X } from 'lucide-react';
import { theme } from '@/styles';

// 面板位置类型
export type PanelPosition = 'left' | 'right';

// 面板尺寸类型
export type PanelSize = 'small' | 'medium' | 'large' | 'full';

interface SlidePanelProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  position?: PanelPosition;
  size?: PanelSize;
  showCloseButton?: boolean;
  className?: string;
}

// 尺寸映射
const sizeMap = {
  small: '320px',
  medium: '420px',
  large: '520px',
  full: '100%',
};

// 遮罩层
const Overlay = styled(motion.div)`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  z-index: 999;
`;

// 面板容器
const PanelContainer = styled(motion.div)<{ position: PanelPosition; size: PanelSize }>`
  position: fixed;
  top: 0;
  ${props => props.position}: 0;
  width: ${props => sizeMap[props.size]};
  height: 100vh;
  background: white;
  box-shadow: ${props => props.position === 'left' 
    ? '4px 0 20px rgba(0, 0, 0, 0.15)' 
    : '-4px 0 20px rgba(0, 0, 0, 0.15)'
  };
  z-index: 1000;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  
  @media (max-width: 640px) {
    width: 100%;
  }
`;

// 面板头部
const PanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${theme.spacing[4]};
  background: linear-gradient(135deg, ${theme.colors.ocean[50]} 0%, white 100%);
  border-bottom: 1px solid ${theme.colors.gray[200]};
  flex-shrink: 0;
`;

const PanelTitle = styled.h3`
  font-size: ${theme.fontSizes.lg};
  font-weight: 600;
  color: ${theme.colors.gray[800]};
  display: flex;
  align-items: center;
  gap: ${theme.spacing[2]};
  margin: 0;
`;

const CloseButton = styled(motion.button)`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.05);
  border: none;
  cursor: pointer;
  color: ${theme.colors.gray[600]};
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(0, 0, 0, 0.1);
  }
`;

// 面板内容区域
const PanelContent = styled.div`
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: ${theme.spacing[4]};
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${theme.colors.gray[300]};
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: ${theme.colors.gray[400]};
  }
`;

// 面板底部
const PanelFooter = styled.div`
  padding: ${theme.spacing[4]};
  background: ${theme.colors.gray[50]};
  border-top: 1px solid ${theme.colors.gray[200]};
  flex-shrink: 0;
`;

export function SlidePanel({
  isOpen,
  onClose,
  title,
  children,
  position = 'right',
  size = 'medium',
  showCloseButton = true,
  className,
}: SlidePanelProps) {
  // 动画配置
  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
  };

  const panelVariants = {
    hidden: { 
      x: position === 'left' ? '-100%' : '100%',
      opacity: 0.8,
    },
    visible: { 
      x: 0,
      opacity: 1,
      transition: {
        type: 'spring' as const,
        damping: 30,
        stiffness: 300,
      },
    },
    exit: { 
      x: position === 'left' ? '-100%' : '100%',
      opacity: 0.8,
      transition: {
        type: 'spring' as const,
        damping: 35,
        stiffness: 400,
      },
    },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 遮罩层 */}
          <Overlay
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          
          {/* 面板 */}
          <PanelContainer
            position={position}
            size={size}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={className}
          >
            {title && (
              <PanelHeader>
                <PanelTitle>{title}</PanelTitle>
                {showCloseButton && (
                  <CloseButton
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onClose}
                  >
                    <X style={{ width: '1.25rem', height: '1.25rem' }} />
                  </CloseButton>
                )}
              </PanelHeader>
            )}
            
            <PanelContent>
              {children}
            </PanelContent>
          </PanelContainer>
        </>
      )}
    </AnimatePresence>
  );
}

// 导出子组件供外部使用
export { PanelHeader, PanelContent, PanelFooter };
