import type { ReactNode } from "react";
import {
  PanelLeftClose,
  PanelLeft,
  Settings,
} from "lucide-react";

export function Sidebar({
  isOpen,
  onToggle,
  onOpenSettings,
  children,
}: {
  isOpen: boolean;
  onToggle: () => void;
  onOpenSettings: () => void;
  children?: ReactNode;
}) {
  return (
    <div
      className={`flex flex-col border-r border-border/60 bg-muted/30 transition-all duration-200 ${
        isOpen ? "w-64" : "w-12"
      }`}
    >
      {/* Header: Logo / Company Name */}
      <div className="flex h-14 items-center gap-2 border-b border-border/40 px-3">
        {isOpen ? (
          <>
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <span className="text-sm font-bold text-primary">⛳</span>
            </div>
            <span className="flex-1 truncate text-sm font-semibold text-foreground">
              Green Fairways
            </span>
            <button
              onClick={onToggle}
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="size-4" />
            </button>
          </>
        ) : (
          <button
            onClick={onToggle}
            className="flex size-7 mx-auto items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Expand sidebar"
          >
            <PanelLeft className="size-4" />
          </button>
        )}
      </div>

      {/* Thread List / Children */}
      {isOpen ? (
        <div className="flex-1 overflow-y-auto px-2 py-2">
          {children}
        </div>
      ) : (
        <div className="flex-1" />
      )}

      {/* Settings */}
      <div className="border-t border-border/40 p-2">
        {isOpen ? (
          <button
            onClick={onOpenSettings}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Settings className="size-4" />
            Settings
          </button>
        ) : (
          <button
            onClick={onOpenSettings}
            className="flex size-8 mx-auto items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Settings"
          >
            <Settings className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}
