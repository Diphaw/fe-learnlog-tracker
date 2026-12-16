import type { ComponentType } from "react";
import type { ThemePreference, User } from "@/types/models";

export type ProfileSettingsPatch = Pick<User, "full_name" | "email" | "timezone">;

export interface ProfileSettingsFormProps {
  user: User;
  onSave: (patch: ProfileSettingsPatch) => void;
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
