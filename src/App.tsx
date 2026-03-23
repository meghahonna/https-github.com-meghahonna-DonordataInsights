import { useEffect, useMemo, useState } from "react";
import {
  AthenaProvider,
  AthenaChat,
  AthenaLayout,
  TOOL_UI_REGISTRY,
  ThreadList,
  Toolkits,
  themes,
} from "@athenaintel/react";
import "@athenaintel/react/styles.css";
import type { Toolkit, AthenaTheme, WelcomeSuggestion } from "@athenaintel/react";
import { useAppSettings } from "./settings";
import { SettingsModal } from "./SettingsModal";
import { Sidebar } from "./Sidebar";
import {
  BarChart3,
  RefreshCw,
  TrendingUp,
  Heart,
} from "lucide-react";

// ─── Backend Toolkits ───────────────────────────────────────────────

const ENABLED_TOOLKITS = [
  Toolkits.SPREADSHEET,
  Toolkits.DOCUMENT,
  Toolkits.PYTHON,
  Toolkits.NOTEBOOK,
  Toolkits.DRIVE,
  Toolkits.WEB_SEARCH,
];

// ─── Frontend Tools ─────────────────────────────────────────────────

const FRONTEND_TOOLS: Toolkit = {};

// ─── Theme Map ──────────────────────────────────────────────────────

const DONOR_GREEN_THEME: AthenaTheme = {
  ...themes.green,
  primary: '#15803d',
  primaryForeground: '#ffffff',
  background: '#fafdf7',
  foreground: '#1a2e1a',
  card: '#f0faf0',
  cardForeground: '#1a2e1a',
  muted: '#e8f5e4',
  mutedForeground: '#4a6b4a',
  accent: '#dcfce7',
  accentForeground: '#14532d',
  secondary: '#e8f5e4',
  secondaryForeground: '#1a2e1a',
  border: '#c6e4c0',
  input: '#c6e4c0',
  ring: '#15803d',
  userBubble: '#15803d',
  userBubbleForeground: '#ffffff',
  assistantBubble: '#f0faf0',
  assistantForeground: '#1a2e1a',
  sidebarBackground: '#f0f9ee',
  sidebarBorder: '#c6e4c0',
};

const THEME_MAP: Record<string, AthenaTheme | undefined> = {
  "": DONOR_GREEN_THEME,
  light: themes.light,
  dark: themes.dark,
  midnight: themes.midnight,
  warm: themes.warm,
  purple: themes.purple,
  green: themes.green,
  "donor-green": DONOR_GREEN_THEME,
};

// ─── Welcome / Starter Prompts ──────────────────────────────────────

const WELCOME_MESSAGE = "Green Fairways Foundation — Donor Analytics";

const WELCOME_SUBTEXT =
  "Upload your donor CSV or Excel file and I'll generate a board-ready analysis covering retention, upgrade pathways, lapsed recovery (RFM), channel effectiveness, recurring giving opportunities, and data quality flags.";

const WELCOME_SUGGESTIONS: WelcomeSuggestion[] = [
  {
    icon: BarChart3,
    title: "Full Donor Analysis",
    prompt: "Upload my donor file and run the full board-ready analysis",
  },
  {
    icon: RefreshCw,
    title: "Lapsed Donor Recovery",
    prompt: "Identify our top lapsed donors with the highest reactivation potential using RFM scoring",
  },
  {
    icon: TrendingUp,
    title: "Retention by Cohort",
    prompt: "Show me donor retention rates by segment and fiscal year cohort",
  },
  {
    icon: Heart,
    title: "Recurring Giving Prospects",
    prompt: "Which donors are the best candidates to convert to recurring giving?",
  },
];

// ─── App ────────────────────────────────────────────────────────────

export function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { settings, updateSettings } = useAppSettings();

  const activeTheme = useMemo(
    () => THEME_MAP[settings.theme] ?? DONOR_GREEN_THEME,
    [settings.theme],
  );

  // If no API key is configured, open settings on first load
  useEffect(() => {
    if (!settings.apiKey) {
      setSettingsOpen(true);
    }
  }, []);

  return (
    <AthenaProvider
      config={{
        apiKey: settings.apiKey || undefined,
        apiUrl: settings.apiUrl || undefined,
        backendUrl: settings.backendUrl || undefined,
      }}
      model={settings.model || undefined}
      agent={settings.agent || undefined}
      tools={ENABLED_TOOLKITS}
      frontendTools={FRONTEND_TOOLS}
      systemPrompt={settings.systemPrompt || undefined}
      enableThreadList
      theme={activeTheme}
    >
      <div className="flex h-screen w-screen">
        <Sidebar
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen((o) => !o)}
          onOpenSettings={() => setSettingsOpen(true)}
        >
          <ThreadList />
        </Sidebar>
        <div className="flex-1 min-w-0">
          <AthenaLayout defaultChatPercent={50}>
            <AthenaChat
              toolUIs={TOOL_UI_REGISTRY}
              welcomeMessage={WELCOME_MESSAGE}
              welcomeSubtext={WELCOME_SUBTEXT}
              welcomeSuggestions={WELCOME_SUGGESTIONS}
            />
          </AthenaLayout>
        </div>
      </div>
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSave={updateSettings}
      />
    </AthenaProvider>
  );
}
