/**
 * Example: Custom Tool UIs for @athenaintel/react
 *
 * This file shows two approaches to creating custom tool UIs:
 *
 * 1. Using the `createAssetToolUI` helper (simplest — no schema knowledge needed)
 * 2. Writing a full custom ToolCallMessagePartComponent (for complex rendering)
 *
 * Usage in App.tsx:
 *
 *   import { myCustomToolUIs } from "./custom-tool-uis.example";
 *
 *   <AthenaChat toolUIs={{ ...TOOL_UI_REGISTRY, ...myCustomToolUIs }} />
 *
 * The `toolUIs` prop on AthenaChat is spread last, so your custom UIs
 * override any built-in ones for the same tool name.
 */

import { memo } from "react";
import type { ToolCallMessagePartComponent } from "@athenaintel/react";
import { createAssetToolUI } from "@athenaintel/react";
import { FileSpreadsheetIcon, WrenchIcon } from "lucide-react";

// ─── Approach 1: createAssetToolUI helper ────────────────────────────
// Use this when the tool creates an asset and you just want a card
// with auto-open + "Open" button. No need to know the tool schema.

const MyCustomSheetToolUI = createAssetToolUI({
  icon: FileSpreadsheetIcon,
  assetType: "spreadsheet",
  runningLabel: "Building custom report...",
  doneLabel: "Custom report ready",
});

// ─── Approach 2: Full custom component ───────────────────────────────
// Use this when you need full control over the rendering.
// `args` and `result` are untyped — inspect them at runtime.

const MyCustomToolUIImpl: ToolCallMessagePartComponent = ({
  toolName,
  args,
  result,
  status,
}) => {
  const typedArgs = args as Record<string, unknown> | undefined;
  const isRunning = status?.type === "running";
  const isComplete = status?.type === "complete";

  return (
    <div className="my-3 w-full rounded-xl border border-border/60 bg-background p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <WrenchIcon className="size-4 text-muted-foreground" />
        <span className="text-sm font-medium">
          {isRunning ? "Working..." : "Done"}
        </span>
      </div>
      {isComplete && result && (
        <pre className="mt-2 text-xs text-muted-foreground">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  );
};

const MyCustomToolUI = memo(
  MyCustomToolUIImpl,
) as unknown as ToolCallMessagePartComponent;

// ─── Export registry ─────────────────────────────────────────────────

export const myCustomToolUIs: Record<string, ToolCallMessagePartComponent> = {
  // Override built-in or register new tool UIs by tool name
  my_custom_report_tool: MyCustomSheetToolUI,
  my_custom_tool: MyCustomToolUI,
};
