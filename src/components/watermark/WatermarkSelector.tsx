import { motion } from 'framer-motion';
import styled from 'styled-components';
import { useStyleStore, WATERMARK_OPTIONS, STYLE_WATERMARK_MAP } from '@/stores';
import type { WatermarkType } from '@/types';
import { useEffect } from 'react';
import { theme } from '@/styles';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing[3]};
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h3`
  font-size: ${theme.fontSizes.sm};
  font-weight: 500;
  color: ${theme.colors.gray[700]};
  display: flex;
  align-items: center;
  gap: ${theme.spacing[2]};
`;

const Subtitle = styled.span`
  font-size: ${theme.fontSizes.xs};
  color: ${theme.colors.gray[500]};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: ${theme.spacing[3]};
`;

const OptionButton = styled(motion.button)<{ isActive: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${theme.spacing[1]};
  border-radius: ${theme.borderRadius.md};
  border: 1.5px solid ${props => props.isActive ? theme.colors.ocean[500] : theme.colors.gray[200]};
  background: ${props => props.isActive ? theme.colors.ocean[50] : 'white'};
  box-shadow: ${props => props.isActive ? theme.shadows.md : theme.shadows.sm};
  transition: all 0.15s ease;
  cursor: pointer;
  
  &:hover {
    border-color: ${props => props.isActive ? theme.colors.ocean[500] : theme.colors.ocean[300]};
    box-shadow: ${theme.shadows.base};
  }
`;

const PreviewContainer = styled.div`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${theme.borderRadius.md};
  background: ${theme.colors.gray[100]};
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: ${theme.spacing[1]};
  overflow: hidden;
`;

const PreviewImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
`;

const OptionName = styled.span<{ isActive: boolean }>`
  font-size: 10px;
  font-weight: 500;
  text-align: center;
  color: ${props => props.isActive ? theme.colors.ocean[700] : theme.colors.gray[600]};
`;

const OptionDescription = styled.span`
  font-size: 8px;
  color: ${theme.colors.gray[400]};
  margin-top: 1px;
`;

const ActiveIndicator = styled(motion.div)`
  position: absolute;
  top: -0.25rem;
  right: -0.25rem;
  width: 1.25rem;
  height: 1.25rem;
  background: ${theme.colors.ocean[500]};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: ${theme.shadows.sm};
`;

const RecommendedBadge = styled.div`
  position: absolute;
  top: -0.25rem;
  left: -0.25rem;
  padding: 0 0.375rem;
  background: #facc15;
  color: #713f12;
  font-size: 8px;
  font-weight: 700;
  border-radius: 9999px;
`;

const Hint = styled.p`
  font-size: ${theme.fontSizes.xs};
  color: ${theme.colors.gray[500]};
  text-align: center;
`;

export function WatermarkSelector() {
  const { selectedStyle, selectedWatermark, setWatermark } = useStyleStore();

  // 当艺术风格改变时，自动推荐对应的水印
  useEffect(() => {
    const recommended = STYLE_WATERMARK_MAP[selectedStyle.id];
    if (recommended && selectedWatermark === 'none') {
      setWatermark(recommended);
    }
  }, [selectedStyle.id, selectedWatermark, setWatermark]);

  return (
    <Container>
      <Header>
        <Title>
          <span>🔖</span>
          <span>选择平潭印记</span>
        </Title>
        <Subtitle>
          推荐: {STYLE_WATERMARK_MAP[selectedStyle.id] ? 
            WATERMARK_OPTIONS.find(w => w.type === STYLE_WATERMARK_MAP[selectedStyle.id])?.name 
            : '无'}
        </Subtitle>
      </Header>

      <Grid>
        {WATERMARK_OPTIONS.map((option) => (
          <OptionButton
            key={option.type}
            isActive={selectedWatermark === option.type}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setWatermark(option.type as WatermarkType)}
          >
            {/* 水印预览 */}
            {option.type !== 'none' ? (
              <PreviewContainer>
                <PreviewImage 
                  src={option.image} 
                  alt={option.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              </PreviewContainer>
            ) : (
              <PreviewContainer>
                <span style={{ fontSize: '1.5rem' }}>🚫</span>
              </PreviewContainer>
            )}
            
            {/* 名称 */}
            <OptionName isActive={selectedWatermark === option.type}>
              {option.name}
            </OptionName>

            {/* 描述 */}
            <OptionDescription>{option.description}</OptionDescription>

            {/* 选中标记 */}
            {selectedWatermark === option.type && (
              <ActiveIndicator layoutId="activeWatermark">
                <svg style={{ width: '0.75rem', height: '0.75rem', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </ActiveIndicator>
            )}

            {/* 推荐标记 */}
            {STYLE_WATERMARK_MAP[selectedStyle.id] === option.type && selectedWatermark !== option.type && (
              <RecommendedBadge>推荐</RecommendedBadge>
            )}
          </OptionButton>
        ))}
      </Grid>

      {/* 提示文字 */}
      <Hint>水印将显示在生成图片的右上角</Hint>
    </Container>
  );
}
