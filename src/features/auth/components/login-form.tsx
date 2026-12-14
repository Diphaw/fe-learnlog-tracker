"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { EyeIcon, EyeOffIcon } from "@/components/ui/icons";
import { useLearnLog } from "@/providers/learnlog-store";
import { AUTH_VALIDATION } from "../constants";

export function LoginForm() {
  const router = useRouter();
  const { user, updateProfile } = useLearnLog();

  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < AUTH_VALIDATION.MIN_LOGIN_PASSWORD_LENGTH) {
      setError(
        `Password must be at least ${AUTH_VALIDATION.MIN_LOGIN_PASSWORD_LENGTH} characters.`
      );
      return;
    }

    setSubmitting(true);
    updateProfile({ email: email.trim() });
    router.push("/dashboard");
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
        >
          {error}
        </div>
      )}

      <div>
        <Label htmlFor="login-email">Email address</Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div>
        <Label htmlFor="login-password">Password</Label>
        <div className="relative">
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pr-10"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-text-muted transition-colors hover:bg-surface-hover hover:text-text-primary"
          >
            {showPassword ? (
              <EyeOffIcon className="h-4 w-4" />
            ) : (
              <EyeIcon className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? "Signing in..." : "Sign in to workspace"}
      </Button>

      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-surface px-2 text-text-muted">or</span>
        </div>
      </div>

      <Link
        href="/dashboard"
        className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-border bg-surface-subtle/60 px-4 text-sm font-medium text-text-primary transition-colors hover:bg-surface-hover"
      >
        Continue with Demo Account
      </Link>

      <p className="pt-2 text-center text-xs text-text-secondary">
        Don&apos;t have an account yet?{" "}
        <Link href="/register" className="font-medium text-accent hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
