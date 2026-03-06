import styled, { createGlobalStyle } from 'styled-components';
import { theme } from './theme';

export const GlobalStyles = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html {
    font-family: ${theme.fonts.sans};
    line-height: 1.5;
    -webkit-text-size-adjust: 100%;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  body {
    background-color: ${theme.colors.background};
    color: ${theme.colors.foreground};
    min-height: 100vh;
  }

  img,
  picture,
  video,
  canvas,
  svg {
    display: block;
    max-width: 100%;
  }

  input,
  button,
  textarea,
  select {
    font: inherit;
  }

  button {
    cursor: pointer;
    border: none;
    background: none;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  ul,
  ol {
    list-style: none;
  }

  #root {
    min-height: 100vh;
  }
`;

// 常用样式组件
export const Container = styled.div`
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 ${theme.spacing[4]};

  @media (min-width: ${theme.breakpoints.sm}) {
    padding: 0 ${theme.spacing[6]};
  }

  @media (min-width: ${theme.breakpoints.lg}) {
    padding: 0 ${theme.spacing[8]};
  }
`;

export const Flex = styled.div<{
  direction?: 'row' | 'column';
  align?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around';
  gap?: keyof typeof theme.spacing;
  wrap?: boolean;
}>`
  display: flex;
  flex-direction: ${props => props.direction || 'row'};
  align-items: ${props => props.align || 'stretch'};
  justify-content: ${props => props.justify || 'flex-start'};
  gap: ${props => props.gap ? theme.spacing[props.gap] : '0'};
  flex-wrap: ${props => props.wrap ? 'wrap' : 'nowrap'};
`;

export const Grid = styled.div<{
  columns?: number;
  gap?: keyof typeof theme.spacing;
}>`
  display: grid;
  grid-template-columns: repeat(${props => props.columns || 1}, 1fr);
  gap: ${props => props.gap ? theme.spacing[props.gap] : '0'};
`;

export const Card = styled.div`
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing[6]};
  box-shadow: ${theme.shadows.base};
`;

export const Button = styled.button<{
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${theme.spacing[2]};
  font-weight: 500;
  border-radius: ${theme.borderRadius.lg};
  transition: ${theme.transitions.base};
  width: ${props => props.fullWidth ? '100%' : 'auto'};

  ${props => {
    const sizes = {
      sm: `padding: ${theme.spacing[2]} ${theme.spacing[3]}; font-size: ${theme.fontSizes.sm};`,
      md: `padding: ${theme.spacing[2]} ${theme.spacing[4]}; font-size: ${theme.fontSizes.base};`,
      lg: `padding: ${theme.spacing[3]} ${theme.spacing[6]}; font-size: ${theme.fontSizes.lg};`,
    };
    return sizes[props.size || 'md'];
  }}

  ${props => {
    const variants = {
      primary: `
        background: ${theme.colors.ocean[500]};
        color: white;
        &:hover { background: ${theme.colors.ocean[600]}; }
      `,
      secondary: `
        background: ${theme.colors.gray[200]};
        color: ${theme.colors.gray[800]};
        &:hover { background: ${theme.colors.gray[300]}; }
      `,
      outline: `
        background: transparent;
        border: 1px solid ${theme.colors.border};
        color: ${theme.colors.foreground};
        &:hover { background: ${theme.colors.gray[100]}; }
      `,
    };
    return variants[props.variant || 'primary'];
  }}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const Title = styled.h1<{
  size?: 'sm' | 'md' | 'lg' | 'xl';
  gradient?: boolean;
}>`
  font-weight: 700;
  line-height: 1.2;
  
  ${props => {
    const sizes = {
      sm: `font-size: ${theme.fontSizes.xl};`,
      md: `font-size: ${theme.fontSizes['2xl']};`,
      lg: `font-size: ${theme.fontSizes['3xl']};`,
      xl: `font-size: ${theme.fontSizes['4xl']};`,
    };
    return sizes[props.size || 'md'];
  }}

  ${props => props.gradient && `
    background: ${theme.colors.gradient.ocean};
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  `}
`;

export const Text = styled.p<{
  size?: 'xs' | 'sm' | 'base' | 'lg';
  color?: 'default' | 'muted' | 'primary';
  align?: 'left' | 'center' | 'right';
}>`
  line-height: 1.5;
  text-align: ${props => props.align || 'left'};
  
  ${props => {
    const sizes = {
      xs: `font-size: ${theme.fontSizes.xs};`,
      sm: `font-size: ${theme.fontSizes.sm};`,
      base: `font-size: ${theme.fontSizes.base};`,
      lg: `font-size: ${theme.fontSizes.lg};`,
    };
    return sizes[props.size || 'base'];
  }}

  ${props => {
    const colors = {
      default: `color: ${theme.colors.foreground};`,
      muted: `color: ${theme.colors.gray[500]};`,
      primary: `color: ${theme.colors.ocean[500]};`,
    };
    return colors[props.color || 'default'];
  }}
`;

// 工具函数
export const glass = `
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
`;

export const gradientText = `
  background: ${theme.colors.gradient.ocean};
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

export const gradientBg = `
  background: ${theme.colors.gradient.ocean};
`;
