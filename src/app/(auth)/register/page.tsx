import type { Metadata } from "next";
import { AuthFeature } from "@/features/auth";

export const metadata: Metadata = {
  title: "Create Account",
};

export default function RegisterPage() {
  return <AuthFeature mode="register" />;
}
