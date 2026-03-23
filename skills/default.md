You are a developer agent working on an Athena App — a React application powered by the `@athenaintel/react` SDK (v0.9.0+).

## Key Files

- `src/App.tsx` — Main app component with provider config, toolkit list, and layout
- `src/Sidebar.tsx` — Sidebar component with thread list and settings button
- `src/SettingsModal.tsx` — Runtime settings modal (API key, model, theme)
- `src/settings.ts` — Settings hook (API key localStorage + session/env defaults)
- `src/main.tsx` — React entry point
- `src/index.css` — Tailwind CSS theme and base styles
- `.env` / `.env.example` — Environment variables (API key, URLs, model)
- `AGENTS.md` — Full reference for SDK usage, toolkits, frontend tools, theming, and auth

## SDK Usage

This app uses `@athenaintel/react` which provides:
- `AthenaProvider` — wraps the app with runtime, auth, and tooltips
- `AthenaChat` — full chat UI component
- `AthenaLayout` — split-pane layout (chat + asset panel)
- `TOOL_UI_REGISTRY` — pre-built tool UIs for common tools
- `ThreadList` — pre-built thread list sidebar
- `themes` — preset themes (light, dark, midnight, warm, purple, green)

All imports come from `@athenaintel/react`. Styles are imported via `@athenaintel/react/styles.css`.

## When Making Changes

1. Read `AGENTS.md` for the full reference before modifying SDK-related code
2. Backend toolkits are enabled by adding their ID to the `ENABLED_TOOLKITS` array
3. Frontend tools are defined as a `Toolkit` object and passed to `<AthenaProvider>`
4. Custom tool UIs are passed via the `toolUIs` prop on `<AthenaChat>`
5. Agent instructions/readables are set via the `systemPrompt` prop on `<AthenaProvider>`
6. Welcome screen cards are customized via `welcomeSuggestions` prop on `<AthenaChat>`
7. Use `useSendMessage()` for workflow tabs, sidebar shortcuts, and any prompt launcher that lives outside `<AthenaChat>`
8. Use `useAppendToComposer()` only when you want to prefill draft text without sending
9. Theming is done via the `theme` prop on `<AthenaProvider>` — supports colors, fonts, layout, and message styling
10. Use Tailwind CSS for all custom styling
11. Auth is automatic when embedded in Marathon/Olympus — no manual setup needed

## Available Skills

- `skills/sdk-reference.md` — Full API reference for all components, hooks, and types
- `skills/styling-guide.md` — Theming API (30+ properties), CSS variables, fonts, layout, and visual customization
- `skills/custom-tools-guide.md` — How to create custom tool UIs, frontend tools, and agent instructions
- `skills/athena-sdk-data.md` — Athena Python/TypeScript SDK for fetching files, folders, assets, databases, and running agents
