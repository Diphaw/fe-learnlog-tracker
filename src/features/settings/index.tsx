"use client";

import { useState } from "react";
import { useLearnLog } from "@/providers/learnlog-store";
import { useTheme } from "@/providers/theme-provider";
import { useToast } from "@/providers/toast-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { CheckIcon, KeyboardIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { ProfileSettingsForm } from "./components/profile-settings-form";
import { KEYBOARD_SHORTCUTS, THEME_OPTIONS } from "./constants";

export function SettingsFeature() {
  const { user, updateProfile, resetDemoData } = useLearnLog();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="border-b border-border pb-5">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-text-muted">
          Preferences
        </p>
        <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight text-text-primary">
          Profile &amp; Workspace Settings
        </h1>
        <p className="mt-0.5 text-sm text-text-secondary">
          Manage your account profile, streak timezone cutoff, and reading appearance.
        </p>
      </header>

      {/* Account & Timezone form */}
      <ProfileSettingsForm
        key={`${user.full_name}-${user.email}-${user.timezone}`}
        user={user}
        onSave={(patch) => {
          updateProfile(patch);
          toast({
            tone: "success",
            title: "Settings saved",
            description: "Profile and timezone preferences updated.",
          });
        }}
      />

      {/* Theme Preferences */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Appearance &amp; Reading Theme</CardTitle>
            <CardDescription>
              Choose Light, Dark, or follow your operating system preference.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              const selected = theme === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setTheme(option.id)}
                  aria-pressed={selected}
                  className={cn(
                    "flex flex-col items-start rounded-xl border p-4 text-left transition-colors",
                    selected
                      ? "border-accent bg-accent-soft/60"
                      : "border-border bg-surface hover:border-border-strong hover:bg-surface-hover/50"
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-lg",
                        selected
                          ? "bg-accent text-white"
                          : "bg-surface-subtle text-text-secondary"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    {selected && <CheckIcon className="h-4 w-4 text-accent" />}
                  </div>
                  <p className="mt-3 text-sm font-semibold text-text-primary">
                    {option.label}
                  </p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Keyboard Shortcuts Reference */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <KeyboardIcon className="h-4 w-4 text-text-muted" />
            <div>
              <CardTitle>Keyboard Shortcuts</CardTitle>
              <CardDescription>
                Low-friction navigation inspired by Linear and Notion.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <ul className="divide-y divide-border text-sm">
            {KEYBOARD_SHORTCUTS.map((shortcut) => (
              <li
                key={shortcut.label}
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
              >
                <span className="text-text-secondary">{shortcut.label}</span>
                <span className="flex items-center gap-1">
                  {shortcut.keys.map((key) => (
                    <kbd
                      key={key}
                      className="rounded border border-border bg-surface-subtle px-2 py-0.5 font-mono text-xs font-medium text-text-primary"
                    >
                      {key}
                    </kbd>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Local Demo Data Reset */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Demo Workspace Data</CardTitle>
            <CardDescription>
              Restore the initial sample notes, tags, habits, and 365-day activity logs.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setConfirmResetOpen(true)}
          >
            Reset Sample Data
          </Button>
        </CardHeader>
      </Card>

      <Modal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Reset workspace sample data?"
        description="This will replace all current notes, habits, and check-in logs with the initial demo dataset."
        maxWidthClassName="max-w-sm"
      >
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setConfirmResetOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              resetDemoData();
              setConfirmResetOpen(false);
              toast({
                tone: "success",
                title: "Sample data restored",
                description: "Workspace has been reset to the initial demo dataset.",
              });
            }}
          >
            Reset Data
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export type {
  KeyboardShortcutItem,
  ProfileSettingsFormProps,
  ProfileSettingsPatch,
  ThemeOptionItem,
} from "./types";
