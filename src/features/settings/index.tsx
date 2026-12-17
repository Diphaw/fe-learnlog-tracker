"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useLogoutAll } from "@/api/domains/auth/query";
import { useChangePassword } from "@/api/domains/users/query";
import { useLearnLog } from "@/providers/learnlog-store";
import { useTheme } from "@/providers/theme-provider";
import { useToast } from "@/providers/toast-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { CheckIcon, KeyboardIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { getErrorMessage } from "@/utils/error";
import { clearAuthTokens } from "@/utils/token";
import { ProfileSettingsForm } from "./components/profile-settings-form";
import { KEYBOARD_SHORTCUTS, THEME_OPTIONS } from "./constants";

export function SettingsFeature() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, updateProfile } = useLearnLog();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const changePasswordMutation = useChangePassword();
  const logoutAllMutation = useLogoutAll();

  const [savingProfile, setSavingProfile] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmLogoutAllOpen, setConfirmLogoutAllOpen] = useState(false);

  const handleSaveProfile = async (patch: {
    full_name: string;
    timezone: string;
  }) => {
    setSavingProfile(true);
    try {
      await updateProfile(patch);
      toast({
        tone: "success",
        title: "Settings saved",
        description: "Profile and timezone preferences updated.",
      });
    } catch (err) {
      toast({
        tone: "danger",
        title: "Failed to save settings",
        description: getErrorMessage(err),
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordError(null);

    if (!currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError("New password must be different from your current password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    try {
      await changePasswordMutation.mutateAsync({
        body: { currentPassword, newPassword },
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast({
        tone: "success",
        title: "Password updated",
        description: "Your account password has been changed.",
      });
    } catch (err) {
      setPasswordError(getErrorMessage(err, "Failed to update password."));
    }
  };

  const handleLogoutAll = async () => {
    try {
      await logoutAllMutation.mutateAsync();
      clearAuthTokens();
      queryClient.clear();
      setConfirmLogoutAllOpen(false);
      router.replace("/login");
    } catch (err) {
      toast({
        tone: "danger",
        title: "Failed to sign out all devices",
        description: getErrorMessage(err),
      });
    }
  };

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
          Manage your account profile, streak timezone cutoff, password, and reading appearance.
        </p>
      </header>

      {/* Account & Timezone form */}
      <ProfileSettingsForm
        key={`${user.full_name}-${user.email}-${user.timezone}`}
        user={user}
        isSaving={savingProfile}
        onSave={handleSaveProfile}
      />

      {/* Change Password */}
      <form onSubmit={(e) => void handleChangePassword(e)}>
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Security &amp; Password</CardTitle>
              <CardDescription>
                Update your account password. Requires at least 8 characters.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {passwordError && (
              <div
                role="alert"
                className="rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
              >
                {passwordError}
              </div>
            )}

            <div>
              <Label htmlFor="current-password">Current password</Label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="new-password">New password</Label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Min. 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="confirm-new-password">Confirm new password</Label>
                <Input
                  id="confirm-new-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="flex justify-end border-t border-border pt-4">
              <Button
                type="submit"
                size="md"
                disabled={changePasswordMutation.isPending}
              >
                {changePasswordMutation.isPending
                  ? "Updating..."
                  : "Update Password"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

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

      {/* Active Sessions */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Active Sessions</CardTitle>
            <CardDescription>
              Revoke all refresh tokens and sign out from every signed-in device.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setConfirmLogoutAllOpen(true)}
          >
            Sign Out All Devices
          </Button>
        </CardHeader>
      </Card>

      <Modal
        open={confirmLogoutAllOpen}
        onClose={() => setConfirmLogoutAllOpen(false)}
        title="Sign out from all devices?"
        description="This revokes all active refresh tokens, including your current browser session."
        maxWidthClassName="max-w-sm"
      >
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setConfirmLogoutAllOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={logoutAllMutation.isPending}
            onClick={() => void handleLogoutAll()}
          >
            {logoutAllMutation.isPending ? "Signing out..." : "Sign Out All"}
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
