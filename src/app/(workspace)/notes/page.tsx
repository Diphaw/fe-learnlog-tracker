import type { Metadata } from "next";
import { NotesFeature } from "@/features/notes";

export const metadata: Metadata = {
  title: "Knowledge Base",
};

export default function NotesPage() {
  return <NotesFeature />;
}
