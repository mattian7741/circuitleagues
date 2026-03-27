/**
 * Form factor hook: breakpoint, runtime, and layout hints.
 * Use for conditional rendering when CSS alone is insufficient.
 */

import { useState, useEffect } from 'react';
import { BREAKPOINTS, type Breakpoint } from './constants';
import { detectRuntime, type RuntimeContext } from './detect-runtime';

export interface FormFactorState {
  breakpoint: Breakpoint;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  runtime: RuntimeContext;
  width: number;
}

function getBreakpoint(width: number): Breakpoint {
  if (width >= BREAKPOINTS['2xl']) return '2xl';
  if (width >= BREAKPOINTS.xl) return 'xl';
  if (width >= BREAKPOINTS.lg) return 'lg';
  if (width >= BREAKPOINTS.md) return 'md';
  return 'sm';
}

export function useFormFactor(): FormFactorState {
  const [width, setWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : BREAKPOINTS.lg
  );

  useEffect(() => {
    const handler = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const breakpoint = getBreakpoint(width);
  const runtime = detectRuntime();

  return {
    breakpoint,
    isMobile: breakpoint === 'sm',
    isTablet: breakpoint === 'md' || breakpoint === 'lg',
    isDesktop: breakpoint === 'xl' || breakpoint === '2xl',
    runtime,
    width,
  };
}
