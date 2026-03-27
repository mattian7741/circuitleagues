# Form Factor Rendering Philosophy

This document defines how the application adapts across four deployment contexts:

| Context | Characteristics | Primary Considerations |
|---------|-----------------|------------------------|
| **Desktop Browser** | Large viewport, mouse/keyboard, persistent tab | Full layout, hover states, keyboard nav |
| **Desktop Electron** | Same as browser but trusted context, system integration | Same + native menus, deep links |
| **Mobile Browser** | Small viewport, touch, address bar chrome | Touch targets, safe areas, viewport units |
| **Mobile WebView** | Same as mobile browser but embedded in native app | Safe areas, status bar, back gesture, no browser chrome |

## Core Principles

### 1. Single Codebase
One web application serves all contexts. No separate "mobile site" or per-platform builds. The same HTML/CSS/JS runs everywhere.

### 2. Mobile-First Responsive Layout
- **Base styles** target the smallest viewport (320px+).
- **Breakpoints** add complexity upward, never strip features down.
- Use `min-width` media queries: layout grows with space.

### 3. Breakpoint Definitions

```css
/* Small mobile */
--breakpoint-sm: 0;        /* default */
--breakpoint-md: 600px;    /* large phone / small tablet */
--breakpoint-lg: 960px;    /* tablet / small desktop */
--breakpoint-xl: 1280px;   /* desktop */
--breakpoint-2xl: 1536px;  /* large desktop */
```

### 4. Viewport Handling
- Use `dvh` / `svh` for height when supported (avoids mobile address bar issues).
- Fallback to `vh` for older browsers.
- Never assume `100vh` is accurate on mobile—use CSS `min-height: 100dvh` or layout primitives.

### 5. Safe Areas
Respect `env(safe-area-inset-*)` for notches, home indicators, and rounded corners. Apply as padding/margin on layout containers.

### 6. Touch vs Pointer
- Minimum touch target: **44×44px** for primary interactive elements.
- Use `@media (hover: hover)` to scope hover-only affordances to devices that support them.
- `pointer-events` and `touch-action` tuned per component when needed.

### 7. Runtime Context (Optional)
When behavior must differ (e.g., "Add to Home Screen" vs in-app WebView):

- Detect via `navigator.userAgent`, `window.electron`, or query params injected by native wrapper.
- Use a `FormFactorContext` to expose: `breakpoint`, `runtime`, `isStandalone`, etc.
- Keep logic minimal; prefer CSS/layout solutions over JS branching.

### 8. Layout Primitives
- **App shell**: Fixed header/footer on mobile, collapsible sidebar on desktop.
- **Content area**: Scrollable, respects safe areas.
- **Modals/drawers**: Full-screen on mobile, centered overlay on desktop.

## File Organization

```
client/src/
├── core/
│   ├── form-factor/     # Context, hooks, breakpoint constants
│   └── layout/          # Shell, content, responsive primitives
├── styles/
│   ├── tokens.css       # Breakpoints, spacing, typography
│   └── base.css         # Reset, viewport, safe areas
└── ...
```

## Anti-Patterns to Avoid

- **User-agent sniffing for layout**: Use CSS media queries.
- **Fixed pixel dimensions for containers**: Use relative units and flex/grid.
- **Assuming desktop by default**: Start with mobile styles.
- **Platform-specific branches for UI**: Prefer responsive design; branch only for behavior (e.g., share API).
