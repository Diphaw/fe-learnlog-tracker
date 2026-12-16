import type { Metadata } from "next";
import { NewNoteFeature } from "@/features/notes";

export const metadata: Metadata = {
  title: "New Note",
};

export default function NewNotePage() {
  return <NewNoteFeature />;
}
