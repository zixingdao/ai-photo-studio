import { motion } from 'framer-motion';
import styled from 'styled-components';
import { useStyleStore, SCENIC_SPOTS } from '@/stores';
// import type { ScenicSpot } from '@/types/scenic';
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
  font-size: ${theme.fontSizes.base};
  font-weight: 600;
  color: ${theme.colors.gray[800]};
  display: flex;
  align-items: center;
  gap: ${theme.spacing[2]};
`;

const Subtitle = styled.span`
  font-size: ${theme.fontSizes.sm};
  color: ${theme.colors.gray[500]};
`;

const ScrollContainer = styled.div`
  display: flex;
  gap: ${theme.spacing[2]};
  overflow-x: auto;
  padding-bottom: ${theme.spacing[2]};
  
  &::-webkit-scrollbar {
    height: 4px;
  }
  
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  
  &::-webkit-scrollbar-thumb {
    background: ${theme.colors.gray[300]};
    border-radius: ${theme.borderRadius.full};
  }
`;

const ScenicCard = styled(motion.button)<{ isActive: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${theme.spacing[1]} ${theme.spacing[2]};
  border-radius: ${theme.borderRadius.md};
  border: 1.5px solid ${props => props.isActive ? theme.colors.ocean[500] : theme.colors.gray[200]};
  background: ${props => props.isActive ? theme.colors.ocean[50] : 'white'};
  box-shadow: ${props => props.isActive ? theme.shadows.md : theme.shadows.sm};
  transition: all 0.2s ease;
  cursor: pointer;
  flex-shrink: 0;
  min-width: 60px;
  
  &:hover {
    border-color: ${props => props.isActive ? theme.colors.ocean[500] : theme.colors.ocean[300]};
    box-shadow: ${theme.shadows.base};
  }
`;

const ActiveIndicator = styled(motion.div)`
  position: absolute;
  top: -0.15rem;
  right: -0.15rem;
  width: 1rem;
  height: 1rem;
  background: ${theme.colors.ocean[500]};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Icon = styled.span`
  font-size: ${theme.fontSizes.base};
  margin-bottom: 1px;
`;

const Name = styled.span<{ isActive: boolean }>`
  font-weight: 500;
  font-size: 10px;
  color: ${props => props.isActive ? theme.colors.ocean[700] : theme.colors.gray[700]};
  white-space: nowrap;
`;

export function ScenicSelector() {
  const { selectedScenic, setScenic } = useStyleStore();

  return (
    <Container>
      <Header>
        <Title>
          <span>🏞️</span>
          <span>选择平潭景点</span>
        </Title>
        <Subtitle>点击景点查看效果</Subtitle>
      </Header>

      <ScrollContainer>
        {SCENIC_SPOTS.map((scenic, index) => (
          <motion.div
            key={scenic.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <ScenicCard
              isActive={selectedScenic.id === scenic.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setScenic(scenic)}
            >
              {/* 选中标记 */}
              {selectedScenic.id === scenic.id && (
                <ActiveIndicator layoutId="activeScenic">
                  <svg style={{ width: '0.75rem', height: '0.75rem', color: 'white' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </ActiveIndicator>
              )}

              {/* 图标 */}
              <Icon>{scenic.icon}</Icon>
              
              {/* 名称 */}
              <Name isActive={selectedScenic.id === scenic.id}>{scenic.name}</Name>
            </ScenicCard>
          </motion.div>
        ))}
      </ScrollContainer>
    </Container>
  );
}
