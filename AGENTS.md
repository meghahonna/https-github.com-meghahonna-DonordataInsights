# AGENTS.md — Athena App Template Reference

**IMPORTANT: Before making any changes, read `CLAUDE.md` for project-specific conventions and gotchas.**

Path note for the preinstalled DeepAgents developer agent:
- File tools are rooted at `/`, so project files should be read as `/CLAUDE.md`, `/src/App.tsx`, etc.
- Shell commands run from `/workspace/template`, so host-path commands can still use `/workspace/template/...` when needed.

This template uses the `@athenaintel/react` SDK (v0.9.0+). All runtime, auth, chat UI, tool UIs, and theming are provided by the SDK — you only need to configure and compose them.

---

## Project Structure

```
src/
├── App.tsx          # Entry point — config, toolkit list, provider + chat
├── Sidebar.tsx      # Sidebar with settings button
├── SettingsModal.tsx # Runtime settings UI
├── settings.ts      # Settings hook (API key localStorage + session/env defaults)
├── main.tsx         # React root
└── index.css        # Tailwind theme + base styles
.env.example         # Environment variables (copy to .env)
```

---

## Environment Variables (.env)

Copy `.env.example` to `.env` to configure:

| Variable | Required | Default | Purpose |
|----------|----------|---------|---------|
| `VITE_API_KEY` | Yes | — | API key for authentication (standalone mode) |
| `VITE_API_URL` | No | `https://sync.athenaintel.com/api/chat` | Sync server streaming endpoint |
| `VITE_BACKEND_URL` | No | `https://api.athenaintel.com/api/assistant-ui` | Agora backend API |
| `VITE_MODEL` | No | `claude-opus-4-6-thinking-fast` | LLM model identifier |
| `VITE_AGENT` | No | `athena_assist_agent` | Agent name |

**Note:** When running inside a Marathon wrapper (shared computer asset URLs), the SDK automatically receives the correct `apiUrl` and `backendUrl` via PostMessage — environment variables are only needed for standalone/local development.

In standalone/local development, `VITE_API_KEY` is used for both chat requests and thread-list/history requests when no parent auth token is available.

---

## SDK Imports

Everything comes from `@athenaintel/react`:

```tsx
import {
  AthenaProvider,       // Wraps your app — handles runtime, auth, tooltips
  AthenaChat,           // Full chat UI with composer, messages, tool UIs
  AthenaLayout,         // Split-pane layout (chat + asset panel)
  TOOL_UI_REGISTRY,     // Pre-built tool UIs (web search, browse, email, etc.)
  ThreadList,           // Pre-built thread list sidebar
  Toolkits,             // Toolkit ID constants
  themes,               // Preset themes (light, dark, midnight, warm, purple, green)
  useParentAuth,        // Advanced: iframe PostMessage auth hook
  useParentBridge,      // Advanced: iframe PostMessage auth + config hook
  useAthenaRuntime,     // Advanced: access the runtime directly
  useRefreshThreadList, // Advanced: manually refresh the thread list
  useAppendToComposer,  // Programmatic composer text
  useSendMessage,       // Programmatic prompt send from anywhere inside AthenaProvider
  useComposerAttachment,// Programmatic file attachments
} from '@athenaintel/react';
import '@athenaintel/react/styles.css';  // Required for chat prose styles
```

Re-exported types from assistant-ui:

```tsx
import type { Toolkit, ToolCallMessagePartComponent, AthenaTheme } from '@athenaintel/react';
```

---

## 1. Enabling Backend Toolkits

Edit the `ENABLED_TOOLKITS` array in `src/App.tsx`:

```tsx
const ENABLED_TOOLKITS = [
  'document_toolkit',
  'web_search_browse_toolkit',
  // 'email_calendar_toolkit',    // uncomment to enable
];
```

Pass to `<AthenaProvider tools={ENABLED_TOOLKITS}>`.

### Full Toolkit Reference

| Toolkit ID | Description |
|---|---|
| `document_toolkit` | Document creation, editing, and collaboration |
| `web_search_browse_toolkit` | Search and browse the web |
| `spreadsheet_toolkit` | Spreadsheet operations |
| `email_calendar_toolkit` | Email search, drafts, calendar events |
| `python_toolkit` | Execute Python code in a sandbox |
| `notebook_toolkit` | Jupyter-style notebooks |
| `browser_toolkit` | Control a Chrome browser |
| `canvas_toolkit` | Visual canvases, flowcharts, diagrams |
| `database_toolkit` | PostgreSQL databases |
| `presentation_toolkit` | Presentation slides |
| `powerpoint_deck_toolkit` | PowerPoint via PPTX Studio |
| `computer_asset_toolkit` | Ephemeral Computer Assets |
| `visualizations_toolkit` | Charts, dashboards (Plotly) |
| `sql_toolkit` | SQL queries on connected databases |
| `olympus_drive_toolkit` | Drive file management |

---

## 2. Frontend Tools

Frontend tools execute in the browser. Define them as a `Toolkit` object:

```tsx
import type { Toolkit } from '@athenaintel/react';

const FRONTEND_TOOLS: Toolkit = {
  navigate_to: {
    description: 'Navigate to a section of the app',
    parameters: {
      type: 'object' as const,
      properties: {
        section: { type: 'string' as const, description: 'Section name' },
      },
      required: ['section'],
    },
    execute: async ({ section }: { section: string }) => {
      return { success: true, navigatedTo: section };
    },
  },
};
```

Pass to `<AthenaProvider frontendTools={FRONTEND_TOOLS}>`. They are automatically registered and enabled.

---

## 3. Custom Tool UIs

Create custom displays for specific tools:

```tsx
import type { ToolCallMessagePartComponent } from '@athenaintel/react';

const MyToolUI: ToolCallMessagePartComponent = ({ argsText, result, status }) => {
  const isRunning = status?.type === 'running';
  const args = argsText ? JSON.parse(argsText) : {};
  return (
    <div className="rounded-xl border p-3">
      <p>{isRunning ? 'Running...' : 'Done'}</p>
      <p className="text-sm text-muted-foreground">{args.query}</p>
    </div>
  );
};
```

Pass custom UIs via `toolUIs` prop:

```tsx
import { TOOL_UI_REGISTRY } from '@athenaintel/react';

<AthenaChat
  toolUIs={{
    ...TOOL_UI_REGISTRY,      // built-in tool UIs
    my_custom_tool: MyToolUI,  // your custom tool UI
  }}
/>
```

---

## Composer Actions

- Use `useSendMessage()` for workflow launchers, sidebar shortcuts, and other controls that live outside `<AthenaChat>` but need to immediately submit a prompt.
- Use `useAppendToComposer()` only when you want to prefill a draft and let the user review or edit it before sending.
- Do not rely on `aui.thread().append()` from app-level layout code outside the chat thread tree. That API is thread-scoped and can resolve to assistant-ui's empty placeholder thread.

```tsx
import { useSendMessage } from '@athenaintel/react';

function WorkflowButton() {
  const sendMessage = useSendMessage();

  return (
    <button onClick={() => void sendMessage('Run the quarterly workflow')}>
      Run workflow
    </button>
  );
}
```

---

## 4. Theming & Styling

**CRITICAL**: When a `theme` prop is set on `AthenaProvider`, it injects inline CSS variables on a wrapper element that **override** the `:root` variables in `index.css`. Do NOT edit `:root` CSS variables to change themed colors — use the `theme` prop instead. The Sidebar, ThreadList, and all components inside `AthenaProvider` inherit the theme. See `CLAUDE.md` for the full theming architecture.

### Quick Theme Customization

```tsx
import { themes } from '@athenaintel/react';

// Preset theme
<AthenaProvider theme={themes.dark}>

// Custom brand colors
<AthenaProvider theme={{
  primary: '#e11d48',
  primaryForeground: '#ffffff',
  background: '#fef2f2',
  foreground: '#1c1917',
  fontFamily: "'Inter', sans-serif",
  userBubble: '#ffe4e6',
  userBubbleForeground: '#1c1917',
  userBubbleRadius: '1.5rem 1.5rem 0.25rem 1.5rem',
  composerRadius: '1.5rem',
  sidebarWidth: '300px',
  threadMaxWidth: '52rem',
}}>
```

See `skills/styling-guide.md` for the full list of 30+ theme properties covering colors, typography, layout, sidebar, and chat message styling.

Important: when you change a darker or more saturated background token, update its paired foreground token too. The most common contrast mistakes are `primary` without `primaryForeground` and `userBubble` without `userBubbleForeground`.

### Adding a Logo

The SDK doesn't have a built-in logo prop. Add it in your layout:

```tsx
<div className="p-4 border-b flex items-center gap-2">
  <img src="/logo.svg" alt="Logo" className="h-8 w-8" />
  <span className="font-semibold">My Brand</span>
</div>
```

---

## 5. Workbench & Knowledge Base

Attach assets for the agent to work with:

```tsx
<AthenaProvider
  workbench={['asset_abc123']}       // Assets shown in the workbench panel
  knowledgeBase={['asset_ghi789']}   // Assets used as RAG context
>
```

---

## 6. System Prompt Override

```tsx
<AthenaProvider systemPrompt="You are a helpful deal analyst. Always respond concisely.">
```

---

## 7. Auth

Authentication is handled automatically:

1. **Parent bridge (Marathon/Olympus)** — When embedded in a Marathon wrapper or Olympus iframe, the SDK receives auth tokens AND correct API URLs via PostMessage automatically. No configuration needed.
2. **`config.token`** — If you have a PropelAuth token, pass it directly
3. **`config.apiKey`** — For standalone development, pass an API key from `.env`

```tsx
<AthenaProvider config={{ apiKey: 'your-key' }}>         {/* standalone */}
<AthenaProvider config={{ token: propelToken }}>         {/* explicit token */}
<AthenaProvider>                                          {/* auto iframe auth */}
```

### How PostMessage Auth Works

When this app runs inside a Marathon URL (e.g. `uuid--5173.app.athenaintel.com`):

1. Marathon serves a wrapper page with a hidden token-bridge iframe
2. The bridge has PropelAuth access and sends the user's access token
3. The wrapper also sends `athena-config` with the correct API URLs for the environment
4. The SDK's `useParentBridge()` hook receives both and configures the runtime
5. API calls use `Authorization: Bearer {token}` instead of `X-API-KEY`
6. This means each user who opens the shared URL is authenticated as themselves

The SDK defers all API calls (thread list, chat) until config arrives from the bridge (2s timeout fallback to env defaults).

### Advanced: `useParentBridge()` Hook

Access the bridge state directly:

```tsx
import { useParentBridge } from '@athenaintel/react';

function MyComponent() {
  const { token, apiUrl, backendUrl, ready } = useParentBridge();
  // token: PropelAuth access token or null
  // apiUrl: sync server URL from Marathon or null
  // backendUrl: Agora backend URL from Marathon or null
  // ready: true once config/auth received (or timeout)
}
```

---

## Quick Start: Common Tasks

| Task | How |
|------|-----|
| Enable a backend toolkit | Add its ID to `ENABLED_TOOLKITS` array |
| Add a frontend tool | Add to `FRONTEND_TOOLS` object |
| Customize the chat welcome | Set `welcomeMessage` prop on `<AthenaChat>` |
| Add a custom tool UI | Create component, add to `toolUIs` prop |
| Change theme colors | Pass `theme` prop to `<AthenaProvider>` |
| Change font | Set `fontFamily` in theme: `"'Inter', sans-serif"` |
| Customize message bubbles | Set `userBubble` with `userBubbleForeground`, plus `userBubbleRadius` / `assistantBubble` as needed |
| Add a logo | Add an `<img>` in your sidebar/header layout |
| Wider/narrower chat | Set `threadMaxWidth` in theme or `maxWidth` prop on `<AthenaChat>` |
| Wider sidebar | Set `sidebarWidth` in theme |
| Attach assets | Set `workbench` / `knowledgeBase` on `<AthenaProvider>` |
| Override system prompt | Set `systemPrompt` on `<AthenaProvider>` |
