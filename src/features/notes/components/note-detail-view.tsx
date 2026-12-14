"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLearnLog } from "@/providers/learnlog-store";
import { useToast } from "@/providers/toast-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { NoteStatusBadge, TagPill } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { EmptyState } from "@/components/ui/empty-state";
import { MarkdownRenderer } from "@/components/markdown/markdown-renderer";
import {
  ArchiveIcon,
  ArrowLeftIcon,
  BookOpenIcon,
  EditIcon,
  ExternalLinkIcon,
  PinIcon,
  TrashIcon,
} from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { estimateReadingMinutes, formatHumanDate } from "@/utils/date";
import type { NoteDetailViewProps, NoteFormValues } from "../types";
import { NoteEditor } from "./note-editor";

export function NoteDetailView({ noteId }: NoteDetailViewProps) {
  const router = useRouter();
  const { notes, tags, updateNote, deleteNote, togglePinNote, setNoteStatus } =
    useLearnLog();
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const note = useMemo(() => notes.find((n) => n.id === noteId), [noteId, notes]);
  const tagMap = useMemo(() => new Map(tags.map((t) => [t.id, t])), [tags]);

  if (!note) {
    return (
      <EmptyState
        icon={<BookOpenIcon className="h-5 w-5" />}
        title="Note not found"
        description="This note may have been deleted or the URL is no longer valid."
        action={
          <Link href="/notes" className={buttonVariants({ size: "sm" })}>
            Return to Knowledge Base
          </Link>
        }
      />
    );
  }

  const noteTags = note.tag_ids
    .map((id) => tagMap.get(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  if (isEditing) {
    const handleSave = (values: NoteFormValues) => {
      updateNote(note.id, {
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
        title: "Changes saved",
      });
      setIsEditing(false);
    };

    return (
      <NoteEditor
        initialNote={note}
        backHref={`/notes/${note.id}`}
        backLabel="Cancel Editing"
        submitLabel="Save Changes"
        onSubmit={handleSave}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Top reader toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/notes"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>All Notes</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => togglePinNote(note.id)}
            className={cn(note.is_pinned && "border-accent/40 bg-accent-soft text-accent")}
          >
            <PinIcon className="h-3.5 w-3.5" />
            <span>{note.is_pinned ? "Pinned" : "Pin"}</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const nextStatus = note.status === "ARCHIVED" ? "PUBLISHED" : "ARCHIVED";
              const prevStatus = note.status;
              setNoteStatus(note.id, nextStatus);
              toast({
                title: nextStatus === "ARCHIVED" ? "Note archived" : "Note restored",
                action: {
                  label: "Undo",
                  onClick: () => setNoteStatus(note.id, prevStatus),
                },
              });
            }}
          >
            <ArchiveIcon className="h-3.5 w-3.5" />
            <span>{note.status === "ARCHIVED" ? "Restore" : "Archive"}</span>
          </Button>

          <Button variant="primary" size="sm" onClick={() => setIsEditing(true)}>
            <EditIcon className="h-3.5 w-3.5" />
            <span>Edit</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setConfirmDeleteOpen(true)}
            aria-label="Delete note"
            className="text-text-muted hover:bg-danger-soft hover:text-danger"
          >
            <TrashIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Focused Reading Surface */}
      <article className="mx-auto max-w-3xl rounded-2xl border border-border bg-surface p-6 sm:p-10">
        <header className="space-y-4 border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
            <NoteStatusBadge status={note.status} />
            <span>·</span>
            <span>Updated {formatHumanDate(note.updated_at)}</span>
            <span>·</span>
            <span>{estimateReadingMinutes(note.content)} min read</span>
          </div>

          <h1 className="font-serif text-3xl font-medium leading-tight tracking-tight text-text-primary sm:text-4xl">
            {note.title}
          </h1>

          {note.summary && (
            <p className="text-sm leading-relaxed text-text-secondary">
              {note.summary}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {noteTags.map((tag) => (
                <TagPill key={tag.id} name={tag.name} color={tag.color} />
              ))}
            </div>

            {note.source_url && (
              <a
                href={note.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-subtle px-2.5 py-1 text-xs font-medium text-text-secondary transition-colors hover:border-accent/40 hover:text-accent"
              >
                <ExternalLinkIcon className="h-3.5 w-3.5" />
                <span>Reference Source</span>
              </a>
            )}
          </div>
        </header>

        <div className="pt-6">
          <MarkdownRenderer content={note.content} />
        </div>
      </article>

      {/* Delete confirmation modal */}
      <Modal
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        title="Delete this note?"
        description="This action permanently removes the note from your Knowledge Base."
        maxWidthClassName="max-w-sm"
      >
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setConfirmDeleteOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              deleteNote(note.id);
              setConfirmDeleteOpen(false);
              toast({
                tone: "danger",
                title: "Note deleted",
                description: `"${note.title}" has been removed.`,
              });
              router.push("/notes");
            }}
          >
            Delete Note
          </Button>
        </div>
      </Modal>
    </div>
  );
}
