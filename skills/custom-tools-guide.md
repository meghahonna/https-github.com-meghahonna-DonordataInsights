# Custom Tool UIs & Agent Instructions Guide

## Overview

The `@athenaintel/react` SDK lets you:
1. **Register custom Tool UIs** — control how tool calls render in chat
2. **Define frontend tools** — tools that execute in the browser
3. **Add agent instructions** — guide the AI's behavior via system prompt

---

## 1. Custom Tool UIs

Tool UIs control how a backend tool's execution appears in the chat. When the agent calls a tool, the SDK renders the matching UI component.

### How it works

```
Agent calls tool → SDK looks up toolUIs[toolName] → Renders your component
```

Every tool UI receives these props:

```tsx
interface ToolCallMessagePartProps {
  toolName: string;                    // e.g. "search", "run_python_code"
  args: Record<string, unknown>;       // Tool call arguments
  result: unknown;                     // Tool result (null while running)
  status: {
    type: "running" | "complete" | "incomplete";
    error?: string;                    // Present when type === "incomplete"
    reason?: string;                   // e.g. "cancelled"
  };
}
```

### Approach 1: `createAssetToolUI` helper (simplest)

For tools that create an asset (document, spreadsheet, etc.):

```tsx
import { createAssetToolUI } from "@athenaintel/react";
import { FileSpreadsheetIcon } from "lucide-react";

const MyReportToolUI = createAssetToolUI({
  icon: FileSpreadsheetIcon,
  assetType: "spreadsheet",        // "document" | "spreadsheet" | "presentation" | "notebook"
  runningLabel: "Generating report...",
  doneLabel: "Report ready",
});
```

This gives you a card with loading state, auto-open on completion, and an "Open" button.

### Approach 2: Full custom component

For complete control over rendering:

```tsx
import { memo } from "react";
import type { ToolCallMessagePartComponent } from "@athenaintel/react";

const MyToolUIImpl: ToolCallMessagePartComponent = ({ toolName, args, result, status }) => {
  const typedArgs = args as Record<string, unknown> | undefined;
  const isRunning = status?.type === "running";
  const isComplete = status?.type === "complete";
  const isError = status?.type === "incomplete";
  const errorMsg = isError ? (status.error as string) : null;

  // Parse your result
  const data = isComplete && result
    ? (typeof result === "string" ? JSON.parse(result) : result) as Record<string, unknown>
    : null;

  return (
    <div className="my-3 w-full rounded-xl border border-border/60 bg-background p-4 shadow-sm">
      <div className="flex items-center gap-2">
        {isRunning && <div className="size-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />}
        <span className="text-sm font-medium">
          {isRunning ? "Processing..." : isError ? "Failed" : "Complete"}
        </span>
      </div>

      {errorMsg && (
        <p className="mt-2 text-xs text-destructive">{errorMsg}</p>
      )}

      {isComplete && data && (
        <div className="mt-2">
          {/* Render your result however you want */}
          <pre className="text-xs text-muted-foreground">
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

// Always wrap in memo and cast for assistant-ui compatibility
const MyToolUI = memo(MyToolUIImpl) as unknown as ToolCallMessagePartComponent;
MyToolUI.displayName = "MyToolUI";
```

### Registering tool UIs

Pass them to `<AthenaChat>` via the `toolUIs` prop. The key must match the backend tool name exactly:

```tsx
import { AthenaChat, TOOL_UI_REGISTRY } from "@athenaintel/react";

const myToolUIs = {
  my_custom_tool: MyToolUI,
  generate_report: MyReportToolUI,
};

<AthenaChat
  toolUIs={{ ...TOOL_UI_REGISTRY, ...myToolUIs }}
/>
```

- `TOOL_UI_REGISTRY` contains pre-built UIs for common tools (search, browse, email, documents, spreadsheets, presentations, python code, etc.)
- Your custom UIs override built-in ones for the same tool name
- Tools without a matching UI get the generic `ToolFallback` component (collapsible card showing args/result)

### Styling conventions

- Use Tailwind classes that reference CSS variables: `text-foreground`, `bg-background`, `border-border`, `text-muted-foreground`, `bg-muted`
- Standard card pattern: `rounded-xl border border-border/60 bg-background shadow-sm`
- Use `my-3` for vertical spacing between tool cards
- Text sizes: `text-sm` (13px) for titles, `text-xs` (12px) for details, `text-[11px]` for code/data
- Import `cn` from `@athenaintel/react` for conditional class merging
- Import icons from `lucide-react`

### Built-in tool UIs available for import

If you want to selectively use or compose with built-in UIs:

```tsx
import {
  WebSearchToolUI,
  BrowseToolUI,
  EmailSearchToolUI,
  CreateDocumentToolUI,
  CreateSheetToolUI,
  CreatePresentationToolUI,
  CreateNotebookToolUI,
  RunPythonCodeToolUI,
  OpenAssetToolUI,
  CreateEmailDraftToolUI,
  ToolFallback,           // Generic fallback (collapsible args/result)
  createAssetToolUI,      // Helper factory
  resetAssetAutoOpen,     // Reset auto-open tracking
} from "@athenaintel/react";
```

---

## 2. Frontend Tools

Frontend tools execute in the browser, not on the backend. The agent can call them and receive the result.

```tsx
import type { Toolkit } from "@athenaintel/react";

const FRONTEND_TOOLS: Toolkit = {
  get_current_time: {
    description: "Get the user's current local time and timezone",
    parameters: {
      type: "object",
      properties: {},
    },
    execute: async () => ({
      time: new Date().toLocaleTimeString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }),
  },

  navigate_to_page: {
    description: "Navigate to a specific page in the app",
    parameters: {
      type: "object",
      properties: {
        page: { type: "string", description: "Page name or path" },
      },
      required: ["page"],
    },
    execute: async ({ page }) => {
      window.location.hash = `#/${page}`;
      return { navigated: true, page };
    },
  },
};

<AthenaProvider frontendTools={FRONTEND_TOOLS} ... />
```

Frontend tools automatically get a generic tool UI. To customize their appearance, add a matching entry in `toolUIs`.

---

## 3. Agent Instructions (System Prompt / Readables)

The `systemPrompt` prop on `<AthenaProvider>` lets you inject custom instructions that guide the AI agent's behavior.

### Basic usage

```tsx
<AthenaProvider
  systemPrompt="You are a helpful financial analyst. Always provide data sources when citing statistics. Format currency values with proper symbols."
  ...
/>
```

### Common patterns

#### Tool usage instructions

Tell the agent how and when to use specific tools:

```tsx
const SYSTEM_PROMPT = `
## Available Tools

You have access to the following tools. Follow these guidelines:

### Data Analysis
- When analyzing data, always use run_python_code with pandas and plotly
- ALWAYS convert pandas Series to plain lists using .tolist() before passing to Plotly traces
- Call display(fig) or fig.show() for every chart so the user can see it
- Use plotly for all charts (not matplotlib or seaborn)

### Documents
- When asked to write a report, use create_new_document to create an Athena document
- Structure documents with proper headings and sections

### Research
- Use the search tool for current information
- Always cite your sources with URLs
`;

<AthenaProvider systemPrompt={SYSTEM_PROMPT} ... />
```

#### Persona and behavior

```tsx
const SYSTEM_PROMPT = `
You are a senior data analyst at Acme Corp. You help the team analyze sales data,
create visualizations, and prepare reports.

Guidelines:
- Be concise and data-driven
- Always include key metrics when discussing performance
- When creating charts, use the company color palette: blue (#2563eb), green (#16a34a), amber (#d97706)
- Save important analysis results as assets for future reference
`;
```

#### Restricting behavior

```tsx
const SYSTEM_PROMPT = `
You are a customer support assistant. You can ONLY help with:
- Answering product questions
- Looking up order status
- Creating support tickets

Do NOT:
- Discuss competitors
- Make promises about future features
- Share internal pricing or discount information
`;
```

### Combining with toolkits

The system prompt works alongside backend toolkits. The agent receives both the toolkit's built-in instructions AND your custom system prompt:

```tsx
<AthenaProvider
  tools={[Toolkits.WEB_SEARCH, Toolkits.DOCUMENT, Toolkits.PYTHON]}
  systemPrompt="Focus on financial analysis. When the user asks about market data, search the web first, then create a document summarizing findings with charts."
  ...
/>
```

### Dynamic system prompts

You can change the system prompt at runtime based on app state:

```tsx
function App() {
  const [context, setContext] = useState("general");

  const systemPrompt = useMemo(() => {
    if (context === "sales") {
      return "You are a sales analyst. Focus on revenue metrics and pipeline data.";
    }
    if (context === "engineering") {
      return "You are a technical assistant. Help with code reviews and architecture decisions.";
    }
    return "You are a general assistant.";
  }, [context]);

  return (
    <AthenaProvider systemPrompt={systemPrompt} ...>
      ...
    </AthenaProvider>
  );
}
```

---

## 4. Complete Example: Custom App with Tools + UI + Instructions

```tsx
import { useMemo } from "react";
import {
  AthenaProvider,
  AthenaChat,
  AthenaLayout,
  TOOL_UI_REGISTRY,
  Toolkits,
  createAssetToolUI,
  themes,
} from "@athenaintel/react";
import "@athenaintel/react/styles.css";
import type { Toolkit, ToolCallMessagePartComponent } from "@athenaintel/react";
import { TrendingUpIcon } from "lucide-react";

// 1. Backend toolkits to enable
const ENABLED_TOOLKITS = [
  Toolkits.WEB_SEARCH,
  Toolkits.DOCUMENT,
  Toolkits.SPREADSHEET,
  Toolkits.PYTHON,
];

// 2. Frontend tools (execute in browser)
const FRONTEND_TOOLS: Toolkit = {
  get_portfolio_context: {
    description: "Get the current portfolio context and user preferences",
    parameters: { type: "object", properties: {} },
    execute: async () => ({
      portfolio: "Growth Portfolio",
      riskTolerance: "moderate",
      sectors: ["tech", "healthcare", "energy"],
    }),
  },
};

// 3. Custom tool UIs
const AnalysisToolUI = createAssetToolUI({
  icon: TrendingUpIcon,
  assetType: "spreadsheet",
  runningLabel: "Running analysis...",
  doneLabel: "Analysis complete",
});

const CUSTOM_TOOL_UIS: Record<string, ToolCallMessagePartComponent> = {
  ...TOOL_UI_REGISTRY,
  run_portfolio_analysis: AnalysisToolUI,
};

// 4. Agent instructions
const SYSTEM_PROMPT = `
You are an investment research assistant. Help analyze market data and portfolio performance.

When creating charts:
- Use plotly with a professional color scheme
- Always convert pandas Series to lists with .tolist() before Plotly
- Call fig.show() for every visualization
- Include clear titles and axis labels

When writing reports:
- Use create_new_document for formal reports
- Include executive summary, key findings, and recommendations sections
`;

export function App() {
  return (
    <AthenaProvider
      config={{ apiKey: 'your-api-key' }}
      tools={ENABLED_TOOLKITS}
      frontendTools={FRONTEND_TOOLS}
      systemPrompt={SYSTEM_PROMPT}
      theme={themes.dark}
      enableThreadList
    >
      <AthenaLayout defaultChatPercent={50}>
        <AthenaChat toolUIs={CUSTOM_TOOL_UIS} />
      </AthenaLayout>
    </AthenaProvider>
  );
}
```

---

## Available Toolkit IDs

Use these with the `tools` prop on `<AthenaProvider>`:

```tsx
import { Toolkits } from "@athenaintel/react";

Toolkits.DOCUMENT        // "document_toolkit"
Toolkits.SPREADSHEET     // "spreadsheet_toolkit"
Toolkits.WEB_SEARCH      // "web_search_toolkit"
Toolkits.POWERPOINT      // "powerpoint_toolkit"
Toolkits.NOTEBOOK         // "notebook_toolkit"
Toolkits.PYTHON           // "python_toolkit"
Toolkits.DRIVE            // "drive_toolkit"
Toolkits.BROWSE           // "browse_toolkit"
Toolkits.EMAIL            // "email_toolkit"
```

---

## Welcome Screen Customization

Customize the welcome screen with your own message and suggestion cards:

```tsx
import { AthenaChat } from "@athenaintel/react";
import type { WelcomeSuggestion } from "@athenaintel/react";
import { BarChart3Icon, FileTextIcon } from "lucide-react";

const MY_SUGGESTIONS: WelcomeSuggestion[] = [
  {
    icon: BarChart3Icon,
    title: "Analyze quarterly revenue",
    prompt: "Load the Q1 sales data and create a chart showing revenue by region.",
  },
  {
    icon: FileTextIcon,
    title: "Draft a market report",
    prompt: "Research current market trends in AI and create a summary document.",
  },
];

<AthenaChat
  welcomeMessage="Welcome to Acme Analytics"
  welcomeSubtext="What would you like to analyze today?"
  welcomeSuggestions={MY_SUGGESTIONS}
/>

// Pass [] to hide suggestions entirely
<AthenaChat welcomeSuggestions={[]} />
```

If you need workflow launchers outside `<AthenaChat>` itself, do not try to reuse `welcomeSuggestions` or call `aui.thread().append()` from sidebar/layout code. Use `useSendMessage()` from `@athenaintel/react` instead so the prompt can be submitted from anywhere inside `AthenaProvider`.
