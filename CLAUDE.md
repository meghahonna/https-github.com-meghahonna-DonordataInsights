# Athena App Template

This is a demo app built with the `@athenaintel/react` SDK. It runs inside a Daytona sandbox.

## Project Structure

```
src/
  App.tsx          — Main app component, wires up AthenaProvider + Sidebar + Chat
  Sidebar.tsx      — Custom sidebar with thread list, logo, settings button
  SettingsModal.tsx — Settings dialog (API key, theme, model, etc.)
  settings.ts      — API key persistence + session-only settings defaults
  index.css        — Tailwind CSS + base theme variables
  main.tsx         — Entry point
```

## Theming Architecture

**This is critical to understand before making any color/styling changes.**

### How it works

1. `index.css` defines `:root` CSS variables (`--primary`, `--background`, `--muted`, etc.)
2. `AthenaProvider` accepts a `theme` prop (e.g. `themes.dark`, `themes.purple`)
3. When a theme is active, `AthenaProvider` wraps everything in `<div class="athena-themed" style="--primary:...; --background:...">` — the inline CSS variables **override** the `:root` ones
4. Tailwind classes like `bg-primary`, `text-foreground`, `bg-muted` resolve to these CSS variables via the `@theme inline` block in `index.css`

### Rules for color changes

- **DO NOT** edit `:root` CSS variables in `index.css` to change chat colors when a theme is active — the theme prop will override them
- **DO** use the `theme` prop on `AthenaProvider` to change colors. Pass a preset (`themes.dark`) or a custom object:
  ```tsx
  <AthenaProvider theme={{ primary: '#8b5cf6', background: '#1a1a1a' }}>
  ```
- **DO** use Tailwind classes that reference CSS variables (`bg-primary`, `text-muted-foreground`, `border-border`) — they'll automatically adapt to the active theme
- **DO NOT** use hardcoded hex colors in Tailwind classes (`bg-[#333]`) unless you want them to ignore theming

### Contrast-critical token pairs

The theme system does not auto-derive readable text colors from custom backgrounds. If you darken or saturate a background token, update its paired foreground token too.

- `primary` -> `primaryForeground`
- `background` -> `foreground`
- `card` -> `cardForeground`
- `popover` -> `popoverForeground`
- `accent` -> `accentForeground`
- `secondary` -> `secondaryForeground`
- `userBubble` -> `userBubbleForeground`
- `assistantBubble` -> `assistantForeground`

This matters especially when extending `themes.dark`: its default `primaryForeground` assumes the preset's lighter blue. If you replace `primary` with a darker brand color and do not also set `primaryForeground`, button text can become too dark. The same applies to `userBubble` and `userBubbleForeground`.

### Sidebar theming

The `Sidebar` component is **inside** `AthenaProvider` — it inherits all theme CSS variables. The Sidebar uses Tailwind classes like `bg-muted/30`, `text-primary`, `border-border/60`.

The theme system supports sidebar-specific variables:
```tsx
<AthenaProvider theme={{
  ...themes.dark,
  sidebarBackground: '#0f0f0f',  // → --sidebar-background
  sidebarBorder: '#222',          // → --sidebar-border
  sidebarWidth: '280px',          // → --sidebar-width
}}>
```

To use these in `Sidebar.tsx`, reference the CSS variables directly:
```tsx
<div style={{ background: 'var(--sidebar-background, var(--muted))' }}>
```

Or add a Tailwind arbitrary value: `bg-[var(--sidebar-background)]`

### Available theme properties

Core: `primary`, `primaryForeground`, `background`, `foreground`
Surfaces: `muted`, `mutedForeground`, `accent`, `accentForeground`, `secondary`, `card`, `popover`
Borders: `border`, `input`, `ring`
Layout: `radius`, `fontFamily`
Sidebar: `sidebarBackground`, `sidebarBorder`, `sidebarWidth`
Chat: `userBubble`, `userBubbleForeground`, `userBubbleRadius`, `assistantForeground`, `assistantBubble`, `composerBorder`, `composerRadius`, `threadMaxWidth`

### If you want different colors for sidebar vs chat

Since both are inside the same `AthenaProvider`, they share CSS variables. To give the sidebar a different color scheme:

1. **Option A (recommended):** Use `themeToStyleVars()` to set different CSS vars on the sidebar container:
   ```tsx
   import { themeToStyleVars } from '@athenaintel/react';
   const sidebarVars = themeToStyleVars({ background: '#111', foreground: '#eee' });
   <div style={sidebarVars}>...</div>
   ```

2. **Option B:** Use the sidebar-specific theme properties (`sidebarBackground`, etc.) and update `Sidebar.tsx` to reference them.

## SDK Components

- `AthenaProvider` — Root provider. Handles auth, theming, thread list state
- `AthenaChat` — Chat interface with messages, composer, tool UIs
- `AthenaLayout` — Split layout (chat + workbench panels)
- `ThreadList` — Thread sidebar with new chat button and refresh
- `TOOL_UI_REGISTRY` — Default tool UI renderers (spreadsheet, document, etc.)

## Workflow Launchers

- Use `useSendMessage()` for workflow buttons or sidebar shortcuts that should immediately submit a prompt from outside `AthenaChat`.
- Use `useAppendToComposer()` only for draft-prefill behavior.
- Avoid `aui.thread().append()` from app-level layout code outside the chat thread subtree. That API is thread-scoped and can hit assistant-ui's empty placeholder thread.

## Development

```bash
pnpm install          # Install dependencies
pnpm dev              # Start Vite dev server (port 5173)
pnpm build            # Production build
```

## Important Notes

- The app runs behind a Marathon proxy that handles auth via PropelAuth token bridge
- The API key in settings is the only value persisted to localStorage; other runtime settings are session-only
- The API key in settings is for standalone mode; when running in Marathon, auth comes via PostMessage
- PM2 manages the dev server process — check `ecosystem.config.cjs` for the config
