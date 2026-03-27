/**
 * Form factor breakpoint constants.
 * Values must match CSS tokens in tokens.css.
 */

export const BREAKPOINTS = {
  sm: 0,
  md: 600,
  lg: 960,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

export const BREAKPOINT_ORDER: Breakpoint[] = ['sm', 'md', 'lg', 'xl', '2xl'];
