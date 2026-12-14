"use client";

import { AuthShell } from "./components/auth-shell";
import { LoginForm } from "./components/login-form";
import { RegisterForm } from "./components/register-form";
import { AUTH_COPY } from "./constants";
import type { AuthFeatureProps } from "./types";

export function AuthFeature({ mode }: AuthFeatureProps) {
  const copy = AUTH_COPY[mode];

  return (
    <AuthShell title={copy.title} subtitle={copy.subtitle}>
      {mode === "login" ? <LoginForm /> : <RegisterForm />}
    </AuthShell>
  );
}

export type { AuthCopy, AuthFeatureProps, AuthMode, AuthShellProps } from "./types";
