import type { Metadata } from "next";
import { AuthFeature } from "@/features/auth";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return <AuthFeature mode="login" />;
}
