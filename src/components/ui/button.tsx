import * as React from "react"
import styled, { css } from 'styled-components';
import { theme } from '@/styles';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  asChild?: boolean;
}

const getVariantStyles = (variant: string) => {
  switch (variant) {
    case 'default':
      return css`
        background: ${theme.colors.ocean[500]};
        color: white;
        box-shadow: ${theme.shadows.base};
        &:hover { background: ${theme.colors.ocean[600]}; }
      `;
    case 'destructive':
      return css`
        background: ${theme.colors.error};
        color: white;
        box-shadow: ${theme.shadows.sm};
        &:hover { background: #dc2626; }
      `;
    case 'outline':
      return css`
        border: 1px solid ${theme.colors.border};
        background: ${theme.colors.background};
        box-shadow: ${theme.shadows.sm};
        &:hover { background: ${theme.colors.gray[100]}; }
      `;
    case 'secondary':
      return css`
        background: ${theme.colors.gray[200]};
        color: ${theme.colors.gray[800]};
        box-shadow: ${theme.shadows.sm};
        &:hover { background: ${theme.colors.gray[300]}; }
      `;
    case 'ghost':
      return css`
        &:hover { background: ${theme.colors.gray[100]}; }
      `;
    case 'link':
      return css`
        color: ${theme.colors.ocean[500]};
        text-decoration: underline;
        text-underline-offset: 4px;
        &:hover { text-decoration: none; }
      `;
    default:
      return '';
  }
};

const getSizeStyles = (size: string) => {
  switch (size) {
    case 'default':
      return css`height: 2.25rem; padding: 0.5rem 1rem;`;
    case 'sm':
      return css`height: 2rem; border-radius: ${theme.borderRadius.md}; padding: 0 0.75rem; font-size: ${theme.fontSizes.xs};`;
    case 'lg':
      return css`height: 2.5rem; border-radius: ${theme.borderRadius.md}; padding: 0 2rem;`;
    case 'icon':
      return css`height: 2.25rem; width: 2.25rem;`;
    default:
      return '';
  }
};

const StyledButton = styled.button<ButtonProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  white-space: nowrap;
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.fontSizes.sm};
  font-weight: 500;
  transition: ${theme.transitions.base};
  border: none;
  cursor: pointer;
  
  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px ${theme.colors.ocean[500]};
  }
  
  &:disabled {
    pointer-events: none;
    opacity: 0.5;
  }
  
  svg {
    pointer-events: none;
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
  }
  
  ${props => getVariantStyles(props.variant || 'default')}
  ${props => getSizeStyles(props.size || 'default')}
`;

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'default', size = 'default', asChild = false, ...props }, ref) => {
    return (
      <StyledButton
        ref={ref}
        variant={variant}
        size={size}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
