import { motion } from 'framer-motion';
import styled from 'styled-components';
import { StyleCard } from './StyleCard';
import { useStyleStore, ART_STYLES } from '@/stores';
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

const Grid = styled(motion.div)`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: ${theme.spacing[2]};
`;

export function StyleSelector() {
  const { selectedStyle, setStyle } = useStyleStore();

  return (
    <Container>
      <Header>
        <Title>
          <span>🎨</span>
          <span>选择艺术风格</span>
        </Title>
        <Subtitle>点击风格查看效果</Subtitle>
      </Header>

      <Grid
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {ART_STYLES.map((style, index) => (
          <motion.div
            key={style.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <StyleCard
              style={style}
              isActive={selectedStyle.id === style.id}
              onSelect={setStyle}
            />
          </motion.div>
        ))}
      </Grid>
    </Container>
  );
}
