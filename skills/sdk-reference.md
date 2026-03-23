# @athenaintel/react SDK Reference

## Installation

```bash
pnpm add @athenaintel/react
```

Import styles in your entry point:
```tsx
import "@athenaintel/react/styles.css";
```

---

## Provider

### `<AthenaProvider>`

Wraps the entire app. Configures auth, runtime, toolkits, and optional thread management.

```tsx
import { AthenaProvider } from "@athenaintel/react";

<AthenaProvider
  config={{
    apiKey: "...",                // API key (standalone mode: chat + thread list)
    token: "...",                 // PropelAuth token (takes priority over apiKey)
    apiUrl: "...",                // Chat streaming endpoint (optional)
    backendUrl: "...",            // Athena backend API (optional)
    appUrl: "...",                // Athena app origin for deep links (optional)
    environment: "staging",       // Athena preset when URLs are omitted (optional)
  }}
  agent="athena_assist_agent"     // Agent name
  model="claude-sonnet-4-6-low"   // LLM model
  tools={["document_toolkit"]}    // Backend toolkit IDs
  frontendTools={{}}               // Frontend-executable tools (Toolkit type)
  systemPrompt="..."               // System prompt override (optional)
  threadId="..."                   // Fixed thread ID (optional, auto-generated if omitted)
  workbench={["asset_id"]}         // Asset IDs for workbench (optional)
  knowledgeBase={["kb_id"]}        // Knowledge base IDs (optional)
  enableThreadList                 // Enable thread list management (optional)
>
  {children}
</AthenaProvider>
```

Top-level `apiKey`, `token`, `apiUrl`, `backendUrl`, `appUrl`, and `environment` props still work as compatibility aliases, but `config` is the preferred API.

---

## Chat

### `<AthenaChat>`

Full chat UI with composer, messages, and tool rendering.

```tsx
import { AthenaChat, TOOL_UI_REGISTRY } from "@athenaintel/react";

<AthenaChat
  welcomeMessage="Hi! How can I help?"
  welcomeSubtext="What can I help you with?"
  welcomeSuggestions={[]}              // WelcomeSuggestion[] — pass [] to hide
  toolUIs={TOOL_UI_REGISTRY}
  maxWidth="44rem"                     // Max content width (optional)
  mentionTools={[]}                    // MentionTool[] for @-mentions (optional)
/>
```

### `<AthenaLayout>`

Split-pane layout for chat + asset panel side by side.

```tsx
import { AthenaLayout } from "@athenaintel/react";

<AthenaLayout defaultChatPercent={50}>
  <AthenaChat ... />
</AthenaLayout>
```

---

## Thread Management

Enable with `enableThreadList` on `<AthenaProvider>`. This provides thread list, switching, creation, and archiving.

### `<ThreadList>` (batteries-included component)

Pre-built thread list UI with new chat button, thread items, and archive.

```tsx
import { ThreadList } from "@athenaintel/react";

// Inside an AthenaProvider with enableThreadList:
<ThreadList className="px-2" />
```

Styling: Uses Tailwind CSS variables (`text-foreground`, `bg-muted`, `border-border`). Automatically matches the app's theme defined in `index.css`.

### `useThreadList()` (headless hook)

Full control over thread state and actions. Use this to build a custom thread list UI.

```tsx
import { useThreadList } from "@athenaintel/react";

function MyThreadList() {
  const {
    threads,        // ThreadSummary[] — sorted by updated_at desc
    activeThreadId, // string | null — currently active thread
    isLoading,      // boolean
    error,          // string | null
    fetchThreads,   // () => Promise<void> — refresh thread list
    switchThread,   // (threadId: string) => void — switch to thread
    newThread,      // () => Promise<string> — create new thread, returns ID
    archiveThread,  // (threadId: string) => Promise<void> — archive thread
  } = useThreadList();

  return (
    <div>
      <button onClick={() => newThread()}>New Chat</button>
      {threads.map((t) => (
        <div
          key={t.thread_id}
          onClick={() => switchThread(t.thread_id)}
          style={{ fontWeight: activeThreadId === t.thread_id ? "bold" : "normal" }}
        >
          {t.title || "Untitled"}
          <button onClick={(e) => { e.stopPropagation(); archiveThread(t.thread_id); }}>
            Archive
          </button>
        </div>
      ))}
    </div>
  );
}
```

### `useActiveThreadId()`

Lightweight hook that returns just the active thread ID.

```tsx
import { useActiveThreadId } from "@athenaintel/react";

const threadId = useActiveThreadId(); // string | null
```

### `ThreadSummary` type

```tsx
interface ThreadSummary {
  thread_id: string;
  title: string;
  created_at: string;    // ISO 8601
  updated_at: string;    // ISO 8601
  last_message: string | null;
  message_count: number;
  state: string | null;  // "running" | "completed" | "failed" | "cancelled"
}
```

### How thread switching works

1. User calls `switchThread(threadId)` (or clicks a thread in `<ThreadList>`)
2. The active thread ID updates in the store
3. `AthenaProvider` detects the change and remounts the runtime with the new thread ID
4. The sync server returns the thread's existing messages
5. Chat UI renders the thread's history

---

## Composer Hooks

### `useAppendToComposer()`

Programmatically add or replace text in the chat composer without sending it.

```tsx
import { useAppendToComposer } from "@athenaintel/react";

function MyComponent() {
  const append = useAppendToComposer();

  // Append text to existing composer content
  append("Check this out: ...");

  // Replace composer content entirely
  append("New text", { replace: true });
}
```

### `useSendMessage()`

Programmatically send a prompt from anywhere inside `AthenaProvider`.

Use this for workflow buttons, sidebar shortcuts, and other UI that lives outside `<AthenaChat>`. Unlike `aui.thread().append()`, it does not depend on `ThreadPrimitive` context.

```tsx
import { useSendMessage } from "@athenaintel/react";

function WorkflowButton() {
  const sendMessage = useSendMessage();

  return (
    <button onClick={() => void sendMessage("Run the audit workflow")}>
      Run workflow
    </button>
  );
}
```

### `useComposerAttachment()`

Programmatic file attachment control for the composer.

```tsx
import { useComposerAttachment } from "@athenaintel/react";

function MyComponent() {
  const { addFile, addContent, clear } = useComposerAttachment();

  // Attach a File object (e.g., from drag-and-drop or file input)
  addFile(fileObject);

  // Attach content by name
  addContent("data.csv", "col1,col2\n1,2");

  // Clear all attachments
  clear();
}
```

---

## Assets

### `<AssetPanel>`

Renders assets (documents, spreadsheets, presentations) in embedded iframes.

```tsx
import { AssetPanel } from "@athenaintel/react";

<AssetPanel />
```

### `useAssetEmbed()`

Hook to generate embed URLs for assets.

```tsx
import { useAssetEmbed } from "@athenaintel/react";

const { url, isLoading } = useAssetEmbed({ assetId: "...", assetType: "document" });
```

---

## Tools

### Built-in Tool UIs

Import `TOOL_UI_REGISTRY` for pre-built tool UIs covering search, browse, email, documents, spreadsheets, presentations, and a generic fallback for 70+ tools.

```tsx
import { TOOL_UI_REGISTRY } from "@athenaintel/react";

<AthenaChat toolUIs={TOOL_UI_REGISTRY} />
```

### Custom Tool UIs

Create custom rendering for specific tools. See `skills/custom-tools-guide.md` for full details.

```tsx
import { createAssetToolUI, TOOL_UI_REGISTRY } from "@athenaintel/react";
import type { ToolCallMessagePartComponent } from "@athenaintel/react";

// Quick: asset-creating tools
const MyToolUI = createAssetToolUI({
  icon: FileIcon,
  assetType: "document",
  runningLabel: "Creating...",
  doneLabel: "Created",
});

// Full: custom component
const CustomUI: ToolCallMessagePartComponent = ({ args, result, status }) => (
  <div>...</div>
);

<AthenaChat toolUIs={{ ...TOOL_UI_REGISTRY, my_tool: MyToolUI }} />
```

### `WelcomeSuggestion` type

```tsx
interface WelcomeSuggestion {
  icon: React.ElementType;   // Lucide icon component
  title: string;             // Card title text
  prompt: string;            // Message sent when clicked
}
```

### Frontend Tools

Define tools that execute in the browser (not on the backend).

```tsx
import type { Toolkit } from "@athenaintel/react";

const FRONTEND_TOOLS: Toolkit = {
  navigate_to: {
    description: "Navigate to a page",
    parameters: {
      type: "object",
      properties: { page: { type: "string" } },
      required: ["page"],
    },
    execute: async ({ page }) => {
      window.location.hash = `#/${page}`;
      return { success: true };
    },
  },
};

<AthenaProvider frontendTools={FRONTEND_TOOLS} ... />
```

---

## Theming

The SDK uses Tailwind CSS variables. Override them in your `index.css`:

```css
:root {
  --background: #ffffff;
  --foreground: #0a0a0a;
  --primary: #2563eb;
  --primary-foreground: #ffffff;
  --muted: #f4f4f5;
  --muted-foreground: #71717a;
  --border: #e4e4e7;
  /* ... etc */
}

.dark {
  --background: #0a0a0a;
  --foreground: #fafafa;
  /* ... dark mode overrides */
}
```

All SDK components (`ThreadList`, `AthenaChat`, `AssetPanel`, etc.) automatically pick up these variables.

---

## UI Primitives

For building custom layouts, the SDK re-exports utility components:

```tsx
import { Button, Tooltip, TooltipTrigger, TooltipContent, cn } from "@athenaintel/react";
```

- `cn()` — Tailwind class merging utility (clsx + tailwind-merge)
- `Button` — Styled button with variants
- `Tooltip` / `TooltipTrigger` / `TooltipContent` — Tooltip components

---

## Auth

Authentication is handled automatically by `AthenaProvider`:

1. **Parent bridge** — When embedded in Marathon/Olympus, receives auth token AND API URLs via PostMessage
2. **Explicit `config.token`** — PropelAuth Bearer token
3. **`config.apiKey`** — API key sent as `X-API-KEY` header (standalone mode)

No manual auth setup is needed. Just pass `config={{ apiKey }}` or `config={{ token }}` to `<AthenaProvider>`.

### `useParentBridge()` Hook

Access the full bridge state (auth + environment config from parent window):

```tsx
import { useParentBridge } from '@athenaintel/react';

const { token, apiUrl, backendUrl, ready } = useParentBridge();
```

| Field | Type | Description |
|-------|------|-------------|
| `token` | `string \| null` | PropelAuth access token from parent |
| `apiUrl` | `string \| null` | Sync server URL from Marathon wrapper |
| `backendUrl` | `string \| null` | Agora backend URL from Marathon wrapper |
| `ready` | `boolean` | `true` once config/auth received or timeout (2s) |

### `useParentAuth()` Hook (Legacy)

Returns just the auth token (shorthand for `useParentBridge().token`):

```tsx
import { useParentAuth } from '@athenaintel/react';

const token = useParentAuth(); // string | null
```
