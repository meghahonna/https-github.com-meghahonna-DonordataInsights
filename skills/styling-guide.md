# Styling & Theming Guide

## Theming API (Recommended)

The SDK provides a `theme` prop on `<AthenaProvider>` that injects CSS variables — **no CSS files needed**.

### Quick Start

```tsx
import { AthenaProvider, themes } from '@athenaintel/react';

// Use a preset theme
<AthenaProvider theme={themes.dark}>

// Customize a preset
<AthenaProvider theme={{ ...themes.dark, primary: '#8b5cf6' }}>

// Full custom
<AthenaProvider theme={{ primary: '#2563eb', background: '#fafafa', radius: '1rem' }}>
```

### Preset Themes

| Theme | Import | Description |
|-------|--------|-------------|
| `themes.light` | Blue accent on white | Clean, professional default |
| `themes.dark` | Blue accent on dark gray | Dark mode |
| `themes.midnight` | Soft blue on deep navy | Moodier dark mode |
| `themes.warm` | Brown on sand/cream | Earthy, organic feel |
| `themes.purple` | Purple accent | Creative, vibrant |
| `themes.green` | Green accent | Nature, fresh |

### Contrast Rules

The theme API is token-based. It does not auto-pick readable text colors when you swap in a darker or more saturated background.

Always update these pairs together when you materially change the background token:

- `primary` with `primaryForeground`
- `background` with `foreground`
- `card` with `cardForeground`
- `popover` with `popoverForeground`
- `accent` with `accentForeground`
- `secondary` with `secondaryForeground`
- `userBubble` with `userBubbleForeground`
- `assistantBubble` with `assistantForeground`

This is the most common cause of low-contrast theming regressions in Athena app templates.

### AthenaTheme Properties

All properties are optional. Only set what you want to change.

#### Core Colors

| Property | CSS Variable | Purpose |
|----------|-------------|---------|
| `primary` | `--primary` | Brand / accent. Send button, active states, spinner, focus ring. |
| `primaryForeground` | `--primary-foreground` | Text on primary background. |
| `background` | `--background` | Page / panel background. |
| `foreground` | `--foreground` | Primary text color. |

#### Surface Colors

| Property | CSS Variable | Purpose |
|----------|-------------|---------|
| `muted` | `--muted` | Subtle backgrounds. User bubble, sidebar hover, thread highlight. |
| `mutedForeground` | `--muted-foreground` | De-emphasized text. Timestamps, placeholders, sidebar items. |
| `accent` | `--accent` | Hover / focus highlight background. |
| `accentForeground` | `--accent-foreground` | Text on accent background. |
| `secondary` | `--secondary` | Secondary surfaces. |
| `secondaryForeground` | `--secondary-foreground` | Text on secondary. |
| `card` | `--card` | Card / modal surface. |
| `cardForeground` | `--card-foreground` | Text on card. |
| `popover` | `--popover` | Popover / tooltip surface. |
| `popoverForeground` | `--popover-foreground` | Text on popover. |

#### Feedback & Borders

| Property | CSS Variable | Purpose |
|----------|-------------|---------|
| `destructive` | `--destructive` | Error / danger color. |
| `border` | `--border` | Default border. Dividers, cards. |
| `input` | `--input` | Input border. Composer border. |
| `ring` | `--ring` | Focus ring color. |

#### Layout & Typography

| Property | CSS Variable | Purpose |
|----------|-------------|---------|
| `radius` | `--radius` | Base border radius for all corners. |
| `fontFamily` | `--font-family` | Font family for all SDK text. e.g. `"'Inter', sans-serif"` |
| `threadMaxWidth` | `--thread-max-width` | Max width of the chat message area. e.g. `'56rem'` |

#### Sidebar

| Property | CSS Variable | Purpose |
|----------|-------------|---------|
| `sidebarBackground` | `--sidebar-background` | Sidebar background color. |
| `sidebarBorder` | `--sidebar-border` | Sidebar border color. |
| `sidebarWidth` | `--sidebar-width` | Sidebar width. e.g. `'280px'`, `'20rem'`. |

#### Chat Messages

| Property | CSS Variable | Purpose |
|----------|-------------|---------|
| `userBubble` | `--user-bubble` | User message bubble background. Falls back to `--muted`. |
| `userBubbleForeground` | `--user-bubble-foreground` | User bubble text color. |
| `userBubbleRadius` | `--user-bubble-radius` | User bubble border radius. e.g. `'1rem'`, `'0.5rem'`. |
| `assistantForeground` | `--assistant-foreground` | Assistant message text color. |
| `assistantBubble` | `--assistant-bubble` | Assistant message background. Transparent by default. |
| `composerBorder` | `--composer-border` | Composer border color. |
| `composerRadius` | `--composer-radius` | Composer border radius. |

### Color Format

Any valid CSS color value works: hex, rgb, hsl, oklch.

```tsx
// Hex
theme={{ primary: '#2563eb' }}

// RGB
theme={{ primary: 'rgb(37, 99, 235)' }}

// OKLCH (recommended — perceptually uniform)
theme={{ primary: 'oklch(0.55 0.2 250)' }}
```

**OKLCH guide:**
- `oklch(lightness chroma hue)`
- Lightness: 0 (black) → 1 (white)
- Chroma: 0 (gray) → ~0.4 (vivid)
- Hue: 0=red, 90=yellow, 150=green, 250=blue, 310=purple

### Example: Custom Branded Theme

```tsx
<AthenaProvider
  theme={{
    primary: '#e11d48',            // Rose red
    primaryForeground: '#ffffff',
    background: '#fef2f2',         // Soft pink tint
    foreground: '#1c1917',
    muted: '#fecdd3',
    mutedForeground: '#78716c',
    border: '#fda4af',
    radius: '1rem',
    fontFamily: "'Inter', sans-serif",
    userBubble: '#ffe4e6',         // Light pink user bubbles
    userBubbleForeground: '#1c1917',
    userBubbleRadius: '1.5rem 1.5rem 0.25rem 1.5rem',  // Chat-app style
    assistantBubble: 'transparent',
    composerRadius: '1.5rem',      // Pill-shaped composer
    threadMaxWidth: '52rem',       // Wider chat area
    sidebarWidth: '300px',
  }}
>
```

If you later change `userBubble` to a darker brand color, update `userBubbleForeground` too.

### Example: Dark Corporate Theme

```tsx
<AthenaProvider
  theme={{
    ...themes.dark,
    primary: '#3b82f6',
    primaryForeground: '#eff6ff',
    fontFamily: "'IBM Plex Sans', sans-serif",
    userBubble: '#1e3a5f',
    userBubbleForeground: '#e0f2fe',
    assistantBubble: 'oklch(0.18 0.01 250)',
    radius: '0.5rem',
  }}
>
```

When extending `themes.dark`, be especially careful with `primaryForeground`: the preset assumes a lighter primary by default, so darker replacements should usually override the foreground too.

### Utility: `themeToStyleVars()`

Convert a theme to CSS variable key-value pairs (for use outside the provider):

```tsx
import { themeToStyleVars, themes } from '@athenaintel/react';

const vars = themeToStyleVars(themes.dark);
// { '--primary': 'oklch(0.7 0.15 250)', '--background': 'oklch(0.15 0 0)', ... }
```

---

## CSS Overrides (Advanced)

For fine-grained control beyond the theme API, use CSS selectors.

### `.aui-*` Selectors

| Selector | Element |
|----------|---------|
| `.aui-root` | Root chat container |
| `.aui-thread-root` | Thread wrapper |
| `.aui-thread-viewport` | Scrollable message area |
| `.aui-composer-root` | Message input box |
| `.aui-user-message-root` | User message wrapper |
| `.aui-user-message-content` | User message bubble |
| `.aui-assistant-message-root` | Assistant message wrapper |
| `.aui-assistant-message-content` | Assistant message text |
| `.aui-assistant-message-footer` | Action bar below messages |
| `.aui-assistant-action-bar-root` | Copy / more actions toolbar |
| `.aui-thread-welcome-root` | Welcome screen container |
| `.aui-thread-welcome-message-inner` | Welcome text |
| `.aui-composer-send` | Send button |
| `.aui-composer-cancel` | Stop button |
| `.aui-thread-scroll-to-bottom` | Scroll-to-bottom button |
| `.aui-thread-loading-overlay` | Thread switch loading overlay |
| `.aui-tool-fallback-root` | Tool execution card |
| `.aui-tool-fallback-trigger` | Tool header (collapsible) |
| `.aui-tool-fallback-content` | Tool details / results |
| `.aui-message-error-root` | Error message banner |

### Example: Custom User Bubble

```css
.aui-user-message-content {
  background: oklch(0.92 0.03 250);
  border-radius: 1rem 1rem 0.25rem 1rem;
}
```

### Example: Custom Composer

```css
.aui-composer-root {
  border-radius: 1.5rem;
  border-color: oklch(0.85 0.05 250);
}
.aui-composer-root:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px oklch(0.55 0.2 250 / 15%);
}
```

### Example: Custom Font

```css
/* In your index.css or a <link> in index.html */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
```

Then set `fontFamily: "'Inter', sans-serif"` in the theme.

---

## Component Props

### Chat Layout

```tsx
<AthenaChat maxWidth="56rem" />   // wider messages
<AthenaChat maxWidth="36rem" />   // narrower

<AthenaChat
  welcomeMessage="Hey! What are you working on?"
  welcomeSubtext="I can help with documents, research, and more."
/>
```

### Thread List

```tsx
<ThreadList className="my-custom-class" />
```

### Asset Panel Layout

```tsx
<AthenaLayout defaultChatPercent={60} minPercent={30} />
```

---

## Adding a Custom Logo / Header

The SDK doesn't have a built-in logo prop. Add it above or alongside the chat:

```tsx
function App() {
  return (
    <AthenaProvider theme={myTheme}>
      <div className="flex h-screen">
        {/* Sidebar with logo */}
        <div className="w-64 border-r flex flex-col">
          <div className="p-4 border-b flex items-center gap-2">
            <img src="/logo.svg" alt="Logo" className="h-8 w-8" />
            <span className="font-semibold">My Brand</span>
          </div>
          <ThreadList />
        </div>
        {/* Chat area */}
        <div className="flex-1">
          <AthenaLayout defaultChatPercent={50}>
            <AthenaChat toolUIs={TOOL_UI_REGISTRY} />
          </AthenaLayout>
        </div>
      </div>
    </AthenaProvider>
  );
}
```
