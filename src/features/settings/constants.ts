import { MonitorIcon, MoonIcon, SunIcon } from "@/components/ui/icons";
import type { KeyboardShortcutItem, ThemeOptionItem } from "./types";

export const THEME_OPTIONS: ThemeOptionItem[] = [
  {
    id: "light",
    label: "Light",
    description: "Crisp white surfaces for daytime reading",
    icon: SunIcon,
  },
  {
    id: "dark",
    label: "Dark",
    description: "Low-glare dark workspace for late-night study",
    icon: MoonIcon,
  },
  {
    id: "system",
    label: "System",
    description: "Automatically follows your OS appearance",
    icon: MonitorIcon,
  },
];

export const KEYBOARD_SHORTCUTS: KeyboardShortcutItem[] = [
  { label: "Create a new Markdown note", keys: ["C"] },
  { label: "Open quick search & command palette", keys: ["⌘ / Ctrl", "K"] },
  { label: "Save note while editing", keys: ["⌘ / Ctrl", "S"] },
  { label: "Close active modal or palette", keys: ["Esc"] },
];

export const SAVED_BANNER_DURATION_MS = 3000;
export const CLOCK_REFRESH_INTERVAL_MS = 1000;
