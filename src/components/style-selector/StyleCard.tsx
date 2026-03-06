import { motion } from 'framer-motion';
import styled from 'styled-components';
import type { ArtStyle } from '@/types';
import { theme } from '@/styles';

interface StyleCardProps {
  style: ArtStyle;
  isActive: boolean;
  onSelect: (style: ArtStyle) => void;
}

const Card = styled(motion.button)<{ isActive: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${theme.spacing[1]};
  border-radius: ${theme.borderRadius.md};
  border: 1.5px solid ${props => props.isActive ? theme.colors.ocean[500] : theme.colors.gray[200]};
  background: ${props => props.isActive ? theme.colors.ocean[50] : 'white'};
  box-shadow: ${props => props.isActive ? theme.shadows.md : theme.shadows.sm};
  transition: all 0.2s ease;
  cursor: pointer;
  width: 100%;
  
  &:hover {
    border-color: ${props => props.isActive ? theme.colors.ocean[500] : theme.colors.ocean[300]};
    box-shadow: ${theme.shadows.base};
  }
`;

const ActiveIndicator = styled(motion.div)`
  position: absolute;
  top: -0.25rem;
  right: -0.25rem;
  width: 1rem;
  height: 1rem;
  background: ${theme.colors.ocean[500]};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Icon = styled.span`
  font-size: ${theme.fontSizes.lg};
  margin-bottom: 2px;
`;

const Name = styled.span<{ isActive: boolean }>`
  font-weight: 500;
  font-size: 11px;
  color: ${props => props.isActive ? theme.colors.ocean[700] : theme.colors.gray[700]};
`;

const Description = styled.span`
  font-size: 9px;
  color: ${theme.colors.gray[500]};
  margin-top: 1px;
  text-align: center;
`;

export function StyleCard({ style, isActive, onSelect }: StyleCardProps) {
  return (
    <Card
      isActive={isActive}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(style)}
    >
      {/* 选中标记 */}
      {isActive && (
        <ActiveIndicator layoutId="activeStyle">
          <svg style={{ width: '0.6rem', height: '0.6rem', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </ActiveIndicator>
      )}

      {/* 图标 */}
      <Icon>{style.icon}</Icon>
      
      {/* 名称 */}
      <Name isActive={isActive}>{style.name}</Name>
      
      {/* 描述 */}
      <Description>{style.description}</Description>
    </Card>
  );
}
