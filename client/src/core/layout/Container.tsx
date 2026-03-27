/**
 * Content container with responsive padding.
 * Constrains max-width on desktop while full-bleed on mobile.
 */

import type { ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
  /** Max width for large viewports */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
}

const maxWidthMap = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  full: 'none',
} as const;

export function Container({
  children,
  maxWidth = 'xl',
  className = '',
}: ContainerProps) {
  return (
    <div
      className={`container ${className}`}
      style={{
        width: '100%',
        maxWidth: maxWidthMap[maxWidth],
        marginInline: 'auto',
        paddingInline: 'var(--container-padding-x)',
        paddingBlock: 'var(--container-padding-y)',
      }}
    >
      {children}
    </div>
  );
}
