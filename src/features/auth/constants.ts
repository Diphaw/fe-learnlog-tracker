import type { AuthCopy, AuthMode } from "./types";

export const AUTH_COPY: Record<AuthMode, AuthCopy> = {
  login: {
    title: "Welcome back",
    subtitle: "Sign in to access your knowledge base and keep your streak alive.",
  },
  register: {
    title: "Create your LearnLog account",
    subtitle: "Set up your personal learning workspace in seconds.",
  },
};

export const AUTH_VALIDATION = {
  MIN_NAME_LENGTH: 2,
  MIN_LOGIN_PASSWORD_LENGTH: 6,
  MIN_REGISTER_PASSWORD_LENGTH: 8,
} as const;

export const DEFAULT_AUTH_TIMEZONE = "Asia/Jakarta";
