/**
 * Runtime context detection.
 * Determines whether the app runs in browser, Electron, or mobile WebView.
 */

export type RuntimeContext = 'browser' | 'electron' | 'webview';

/**
 * Detect runtime context.
 * - Electron: window.electron or process.versions.electron
 * - WebView: userAgent hints or standalone display mode (PWA)
 * - Browser: default
 */
export function detectRuntime(): RuntimeContext {
  if (typeof window === 'undefined') return 'browser';

  // Electron exposes this when running in Electron
  const isElectron =
    (window as Window & { electron?: unknown }).electron !== undefined ||
    (typeof navigator !== 'undefined' && /Electron/i.test(navigator.userAgent));

  if (isElectron) return 'electron';

  // WebView / standalone: PWA in standalone mode, or common WebView UA patterns
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

  const ua = navigator.userAgent.toLowerCase();
  const webViewIndicators = [
    'wv',           // Android WebView
    'webview',
    'webviewclient',
    '; mobile',     // Often present in in-app browsers
  ];

  const looksLikeWebView = webViewIndicators.some((s) => ua.includes(s));

  if (isStandalone || looksLikeWebView) return 'webview';

  return 'browser';
}

/**
 * Whether the app is in a "trusted" context (Electron or native WebView).
 * Useful for features that require elevated permissions or native integration.
 */
export function isTrustedContext(runtime: RuntimeContext): boolean {
  return runtime === 'electron' || runtime === 'webview';
}
