"use client";

import { useRouter } from "next/navigation";
import { useLearnLog } from "@/providers/learnlog-store";
import { useToast } from "@/providers/toast-provider";
import { getErrorMessage } from "@/utils/error";
import type { NoteFormValues } from "../types";
import { NoteEditor } from "./note-editor";

export function NewNoteView() {
  const router = useRouter();
  const { createNote } = useLearnLog();
  const { toast } = useToast();

  const handleCreate = async (values: NoteFormValues) => {
    try {
      const created = await createNote({
        title: values.title,
        summary: values.summary || null,
        source_url: values.source_url || null,
        content: values.content,
        status: values.status,
        is_pinned: values.is_pinned,
        tag_ids: values.tag_ids,
      });
      toast({
        tone: "success",
        title: "Note saved",
        description: `"${created.title}" added to your Knowledge Base.`,
      });
      router.push(`/notes/${created.id}`);
    } catch (err) {
      toast({
        tone: "danger",
        title: "Failed to save note",
        description: getErrorMessage(err),
      });
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-2xl font-medium tracking-tight text-text-primary sm:text-3xl">
          New Learning Note
        </h1>
        <p className="mt-0.5 text-xs text-text-secondary">
          Saving adds this note to your Knowledge Base and counts toward today&apos;s heatmap.
        </p>
      </div>

      <NoteEditor
        backHref="/notes"
        backLabel="Back to Notes"
        submitLabel="Save Note"
        onSubmit={(values) => void handleCreate(values)}
      />
    </div>
  );
}
