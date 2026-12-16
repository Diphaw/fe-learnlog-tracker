import type { ReactNode } from "react";

export type AuthMode = "login" | "register";

export interface AuthCopy {
  title: string;
  subtitle: string;
}

export interface AuthFeatureProps {
  mode: AuthMode;
}

export interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}
