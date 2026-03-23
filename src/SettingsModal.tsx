import { useEffect, useState } from "react";
import { X, Eye, EyeOff, Check } from "lucide-react";
import type { AppSettings } from "./settings";

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSave,
}: {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (s: AppSettings) => void;
}) {
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [showApiKey, setShowApiKey] = useState(false);
  const [saved, setSaved] = useState(false);

  // Sync draft when modal opens
  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
      setSaved(false);
    }
  }, [isOpen, settings]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(draft);
    setSaved(true);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const update = (key: keyof AppSettings, value: string) =>
    setDraft((d) => ({ ...d, [key]: value }));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-border/60 bg-background shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/40 px-6 py-4">
          <h2 className="text-base font-semibold text-foreground">Settings</h2>
          <button
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5">
          {/* API Key */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              API Key
            </label>
            <div className="relative">
              <input
                type={showApiKey ? "text" : "password"}
                value={draft.apiKey}
                onChange={(e) => update("apiKey", e.target.value)}
                placeholder="Enter your Athena API key"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 pr-10 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => setShowApiKey((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showApiKey ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Required for authentication. Stored locally in your browser.
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground/80">
              Other settings are session-only and reset on refresh.
            </p>
          </div>

          {/* Model */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Model
            </label>
            <input
              type="text"
              value={draft.model}
              onChange={(e) => update("model", e.target.value)}
              placeholder="claude-opus-4-6-thinking-fast"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* System Prompt */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              System Prompt
            </label>
            <textarea
              value={draft.systemPrompt}
              onChange={(e) => update("systemPrompt", e.target.value)}
              rows={3}
              className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Theme */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              Theme
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: "", label: "Donor Green", color: "#15803d" },
                { id: "light", label: "Light", color: "oklch(0.55 0.2 250)" },
                { id: "dark", label: "Dark", color: "oklch(0.7 0.15 250)" },
                { id: "midnight", label: "Midnight", color: "oklch(0.68 0.16 250)" },
                { id: "warm", label: "Warm", color: "oklch(0.55 0.12 50)" },
                { id: "purple", label: "Purple", color: "oklch(0.55 0.22 310)" },
                { id: "green", label: "Green", color: "oklch(0.55 0.18 155)" },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => update("theme", t.id)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    draft.theme === t.id
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  <span
                    className="size-3 shrink-0 rounded-full"
                    style={{ background: t.color }}
                  />
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Advanced section */}
          <details className="group">
            <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground">
              Advanced
            </summary>
            <div className="mt-3 space-y-4">
              {/* Agent */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Agent
                </label>
                <input
                  type="text"
                  value={draft.agent}
                  onChange={(e) => update("agent", e.target.value)}
                  placeholder="athena_assist_agent (default)"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* API URL */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  API URL
                </label>
                <input
                  type="text"
                  value={draft.apiUrl}
                  onChange={(e) => update("apiUrl", e.target.value)}
                  placeholder="https://sync.athenaintel.com/api/chat (default)"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Backend URL */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                  Backend URL
                </label>
                <input
                  type="text"
                  value={draft.backendUrl}
                  onChange={(e) => update("backendUrl", e.target.value)}
                  placeholder="https://api.athenaintel.com/api/assistant-ui (default)"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              {/* Version info */}
              <div className="mt-2 rounded-lg bg-muted/30 px-3 py-2">
                <p className="text-[10px] text-muted-foreground/60">
                  SDK: @athenaintel/react v{import.meta.env.VITE_SDK_VERSION || "unknown"}
                </p>
              </div>
            </div>
          </details>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-border/40 px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saved}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {saved ? (
              <>
                <Check className="size-4" />
                Saved
              </>
            ) : (
              "Save"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
