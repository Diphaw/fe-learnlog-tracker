"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useRegister } from "@/api/domains/auth/query";
import { userService } from "@/api/domains/users/service";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { COMMON_TIMEZONES } from "@/utils/date";
import { getErrorMessage } from "@/utils/error";
import { hasAuthSession, saveAuthTokens } from "@/utils/token";
import { AUTH_VALIDATION, DEFAULT_AUTH_TIMEZONE } from "../constants";

export function RegisterForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const registerMutation = useRegister();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [timezone, setTimezone] = useState(DEFAULT_AUTH_TIMEZONE);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (hasAuthSession()) {
      router.replace("/dashboard");
    }
  }, [router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < AUTH_VALIDATION.MIN_NAME_LENGTH) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < AUTH_VALIDATION.MIN_REGISTER_PASSWORD_LENGTH) {
      setError(
        `Password must be at least ${AUTH_VALIDATION.MIN_REGISTER_PASSWORD_LENGTH} characters.`
      );
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerMutation.mutateAsync({
        body: {
          name: trimmedName,
          email: trimmedEmail,
          password,
        },
      });
      saveAuthTokens(res.data);

      if (timezone && timezone !== DEFAULT_AUTH_TIMEZONE) {
        try {
          await userService.updateMe({ body: { timezone } });
        } catch {
          // Account created; timezone can still be adjusted in Settings
        }
      }

      queryClient.clear();
      router.replace("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to create account."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
        >
          {error}
        </div>
      )}

      <div>
        <Label htmlFor="reg-name">Full name</Label>
        <Input
          id="reg-name"
          type="text"
          autoComplete="name"
          placeholder="e.g. Alex Pratama"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
      </div>

      <div>
        <Label htmlFor="reg-email">Email address</Label>
        <Input
          id="reg-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="reg-password">Password</Label>
          <Input
            id="reg-password"
            type="password"
            autoComplete="new-password"
            placeholder="Min. 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="reg-confirm">Confirm password</Label>
          <Input
            id="reg-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="reg-timezone">Local timezone (for streak accuracy)</Label>
        <Select
          id="reg-timezone"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
        >
          {COMMON_TIMEZONES.map((tz) => (
            <option key={tz.value} value={tz.value}>
              {tz.label}
            </option>
          ))}
        </Select>
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={submitting || registerMutation.isPending}
      >
        {submitting || registerMutation.isPending
          ? "Creating account..."
          : "Create account"}
      </Button>

      <p className="pt-2 text-center text-xs text-text-secondary">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
