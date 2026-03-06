import { motion } from 'framer-motion';
import styled from 'styled-components';
import { useStyleStore, ART_STYLES, SCENIC_SPOTS, useGenerationStore } from '@/stores';
import { AVAILABLE_IMAGE_EDIT_MODELS } from '@/services';
import { theme } from '@/styles';

const Container = styled(motion.div)`
  width: 100%;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing[3]};
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing[2]};
`;

const SelectorRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing[2]};
`;

const Label = styled.span`
  font-size: ${theme.fontSizes.sm};
  color: ${theme.colors.gray[700]};
  white-space: nowrap;
  flex-shrink: 0;
  font-weight: 500;
  width: 3rem;
`;

const OptionsContainer = styled.div`
  display: flex;
  gap: ${theme.spacing[1]};
  overflow-x: auto;
  flex: 1;
  
  &::-webkit-scrollbar {
    display: none;
  }
`;

const OptionButton = styled(motion.button)<{ isActive: boolean }>`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: ${theme.spacing[1]} ${theme.spacing[2]};
  border-radius: ${theme.borderRadius.md};
  border: 1.5px solid ${props => props.isActive ? theme.colors.ocean[500] : theme.colors.gray[200]};
  background: ${props => props.isActive ? theme.colors.ocean[50] : 'white'};
  color: ${props => props.isActive ? theme.colors.ocean[700] : theme.colors.gray[700]};
  font-size: ${theme.fontSizes.sm};
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: ${theme.colors.ocean[400]};
    background: ${theme.colors.ocean[50]};
  }
`;

const Icon = styled.span`
  font-size: ${theme.fontSizes.base};
`;

export function FloatingSelectors() {
  const { 
    selectedStyle, 
    selectedScenic,
    setStyle, 
    setScenic 
  } = useStyleStore();
  
  const {
    selectedModel,
    setSelectedModel
  } = useGenerationStore();

  return (
    <Container
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      {/* 艺术风格 */}
      <SelectorRow>
        <Label>🎨 风格</Label>
        <OptionsContainer>
          {ART_STYLES.map((style) => (
            <OptionButton
              key={style.id}
              isActive={selectedStyle.id === style.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setStyle(style)}
            >
              <Icon>{style.icon}</Icon>
              <span>{style.name}</span>
            </OptionButton>
          ))}
        </OptionsContainer>
      </SelectorRow>

      {/* 平潭景点 */}
      <SelectorRow>
        <Label>🏞️ 景点</Label>
        <OptionsContainer>
          {SCENIC_SPOTS.map((scenic) => (
            <OptionButton
              key={scenic.id}
              isActive={selectedScenic.id === scenic.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setScenic(scenic)}
            >
              <Icon>{scenic.icon}</Icon>
              <span>{scenic.name}</span>
            </OptionButton>
          ))}
        </OptionsContainer>
      </SelectorRow>
      
      {/* 模型选择 */}
      <SelectorRow>
        <Label>🤖 模型</Label>
        <OptionsContainer>
          {AVAILABLE_IMAGE_EDIT_MODELS.map((model) => (
            <OptionButton
              key={model.id}
              isActive={selectedModel === model.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedModel(model.id)}
            >
              <span>{model.name}</span>
            </OptionButton>
          ))}
        </OptionsContainer>
      </SelectorRow>
    </Container>
  );
}
