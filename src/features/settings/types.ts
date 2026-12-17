import type { ComponentType } from "react";
import type { ThemePreference, User } from "@/types/models";

export type ProfileSettingsPatch = Pick<User, "full_name" | "timezone">;

export interface ProfileSettingsFormProps {
  user: User;
  isSaving?: boolean;
  onSave: (patch: ProfileSettingsPatch) => void | Promise<void>;
}

export interface ThemeOptionItem {
  id: ThemePreference;
  label: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
}

export interface KeyboardShortcutItem {
  label: string;
  keys: readonly string[];
}
