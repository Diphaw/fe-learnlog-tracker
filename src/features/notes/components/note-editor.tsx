"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { NoteStatus } from "@/types/models";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { MarkdownRenderer } from "@/components/markdown/markdown-renderer";
import { ArrowLeftIcon, PinIcon } from "@/components/ui/icons";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut";
import { cn } from "@/utils/cn";
import { estimateReadingMinutes } from "@/utils/date";
import {
  DEFAULT_NOTE_TEMPLATE,
  EDITOR_MODE_OPTIONS,
  MARKDOWN_TOOLBAR_ITEMS,
  NOTE_STATUS_OPTIONS,
} from "../constants";
import type { EditorMode, NoteEditorProps } from "../types";
import { TagPicker } from "./tag-picker";

export function NoteEditor({
  initialNote,
  backHref,
  backLabel,
  submitLabel,
  onSubmit,
  onCancel,
}: NoteEditorProps) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [mode, setMode] = useState<EditorMode>("split");
  const [title, setTitle] = useState(initialNote?.title ?? "");
  const [summary, setSummary] = useState(initialNote?.summary ?? "");
  const [sourceUrl, setSourceUrl] = useState(initialNote?.source_url ?? "");
  const [content, setContent] = useState(initialNote?.content ?? "");
  const [status, setStatus] = useState<NoteStatus>(initialNote?.status ?? "PUBLISHED");
  const [isPinned, setIsPinned] = useState(initialNote?.is_pinned ?? false);
  const [tagIds, setTagIds] = useState<string[]>(initialNote?.tag_ids ?? []);
  const [error, setError] = useState<string | null>(null);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  // Switch to clean single-pane "write" mode on narrow mobile screens
  useEffect(() => {
    if (window.innerWidth < 1024) {
      const id = window.setTimeout(() => setMode("write"), 0);
      return () => window.clearTimeout(id);
    }
  }, []);

  const isDirty = useMemo(() => {
    const baseTitle = initialNote?.title ?? "";
    const baseSummary = initialNote?.summary ?? "";
    const baseSource = initialNote?.source_url ?? "";
    const baseContent = initialNote?.content ?? "";
    const baseStatus = initialNote?.status ?? "PUBLISHED";
    const basePinned = initialNote?.is_pinned ?? false;
    const baseTags = initialNote?.tag_ids ?? [];

    return (
      title !== baseTitle ||
      summary !== baseSummary ||
      sourceUrl !== baseSource ||
      content !== baseContent ||
      status !== baseStatus ||
      isPinned !== basePinned ||
      tagIds.join(",") !== baseTags.join(",")
    );
  }, [content, initialNote, isPinned, sourceUrl, status, summary, tagIds, title]);

  const wordCount = useMemo(
    () => content.trim().split(/\s+/).filter(Boolean).length,
    [content]
  );

  const submitForm = useCallback(() => {
    setError(null);

    if (!title.trim()) {
      setError("Please provide a title for your note.");
      return;
    }
    if (!content.trim()) {
      setError("Note content cannot be empty.");
      return;
    }

    onSubmit({
      title: title.trim(),
      summary: summary.trim(),
      source_url: sourceUrl.trim(),
      content,
      status,
      is_pinned: isPinned,
      tag_ids: tagIds,
    });
  }, [content, isPinned, onSubmit, sourceUrl, status, summary, tagIds, title]);

  // Keyboard-first save: Cmd/Ctrl + S
  useKeyboardShortcut({
    key: "s",
    metaOrCtrl: true,
    ignoreInputs: false,
    onTrigger: submitForm,
  });

  const handleLeave = () => {
    if (isDirty) {
      setConfirmDiscardOpen(true);
      return;
    }
    if (onCancel) {
      onCancel();
    } else {
      router.push(backHref);
    }
  };

  const confirmLeave = () => {
    setConfirmDiscardOpen(false);
    if (onCancel) {
      onCancel();
    } else {
      router.push(backHref);
    }
  };

  const insertSnippet = (before: string, after = "", placeholder = "text") => {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => `${prev}\n${before}${placeholder}${after}`);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || placeholder;
    const nextValue =
      content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(nextValue);

    window.requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    submitForm();
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Top action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={handleLeave}>
              <ArrowLeftIcon className="h-4 w-4" />
              <span>{backLabel}</span>
            </Button>

            {isDirty && (
              <span className="inline-flex items-center gap-1.5 text-xs text-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-warning" />
                <span>Unsaved changes</span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View mode switcher */}
            <div className="inline-flex items-center rounded-lg border border-border bg-surface-subtle p-0.5">
              {EDITOR_MODE_OPTIONS.map((item) => {
                const Icon = item.icon;
                const active = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                      active
                        ? "bg-surface text-text-primary shadow-xs"
                        : "text-text-secondary hover:text-text-primary"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <Button
              type="button"
              variant={isPinned ? "secondary" : "outline"}
              size="sm"
              onClick={() => setIsPinned((prev) => !prev)}
              className={cn(isPinned && "border-accent/40 bg-accent-soft text-accent")}
            >
              <PinIcon className="h-3.5 w-3.5" />
              <span>{isPinned ? "Pinned" : "Pin"}</span>
            </Button>

            <Select
              aria-label="Note status"
              value={status}
              onChange={(e) => setStatus(e.target.value as NoteStatus)}
              className="h-8 w-auto min-w-[118px] text-xs"
            >
              {NOTE_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>

            <Button type="submit" size="sm">
              <span>{submitLabel}</span>
              <kbd className="ml-1 hidden rounded bg-black/15 px-1.5 py-0.5 font-mono text-[10px] sm:inline">
                ⌘S
              </kbd>
            </Button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-2.5 text-xs font-medium text-danger"
          >
            {error}
          </div>
        )}

        {/* Metadata card */}
        <div className="space-y-4 rounded-2xl border border-border bg-surface p-5">
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Note title"
              placeholder="Untitled learning note..."
              className="w-full rounded-md bg-transparent px-1 py-0.5 font-serif text-2xl font-medium tracking-tight text-text-primary placeholder:text-text-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/25 sm:text-3xl"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="note-summary">Short summary (optional)</Label>
              <Input
                id="note-summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="One-line takeaway shown on note cards..."
              />
            </div>
            <div>
              <Label htmlFor="note-source-url">Reference URL (optional)</Label>
              <Input
                id="note-source-url"
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://docs.nestjs.com/..."
              />
            </div>
          </div>

          <div>
            <Label>Topic tags</Label>
            <TagPicker selectedTagIds={tagIds} onChange={setTagIds} />
          </div>
        </div>

        {/* Markdown Workspace */}
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          {/* Markdown formatting toolbar */}
          {mode !== "preview" && (
            <div className="flex flex-wrap items-center gap-1 border-b border-border bg-surface-subtle/60 px-3 py-2 text-xs">
              {MARKDOWN_TOOLBAR_ITEMS.map((tool) => (
                <button
                  key={tool.label}
                  type="button"
                  onClick={() => insertSnippet(tool.before, tool.after, tool.placeholder)}
                  className="rounded-md px-2 py-1 font-mono text-[11px] font-medium text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
                >
                  {tool.label}
                </button>
              ))}

              <div className="ml-auto flex items-center gap-2">
                {!content.trim() && (
                  <button
                    type="button"
                    onClick={() => setContent(DEFAULT_NOTE_TEMPLATE)}
                    className="rounded-md border border-border bg-surface px-2.5 py-0.5 text-[11px] font-medium text-accent transition-colors hover:bg-surface-hover"
                  >
                    Insert template
                  </button>
                )}
              </div>
            </div>
          )}

          <div
            className={cn(
              "grid min-h-[460px]",
              mode === "split"
                ? "grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-border"
                : "grid-cols-1"
            )}
          >
            {mode !== "preview" && (
              <div className="flex flex-col">
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your technical notes in Markdown... (or click 'Insert template' above)"
                  aria-label="Markdown note content"
                  className="min-h-[460px] w-full flex-1 resize-none bg-transparent p-5 font-mono text-[13.5px] leading-6 text-text-primary placeholder:text-text-muted focus:outline-none"
                />
              </div>
            )}

            {mode !== "write" && (
              <div className="min-h-[460px] overflow-y-auto bg-background/45 p-5 sm:p-6">
                <MarkdownRenderer content={content} />
              </div>
            )}
          </div>

          {/* Subtle status bar */}
          <div className="flex items-center justify-between border-t border-border bg-surface-subtle/40 px-4 py-2 text-[11px] text-text-muted">
            <span>Markdown · Syntax highlighting enabled</span>
            <span className="font-mono tabular-nums">
              {wordCount} {wordCount === 1 ? "word" : "words"} ·{" "}
              {wordCount > 0 ? `${estimateReadingMinutes(content)} min read` : "0 min read"}
            </span>
          </div>
        </div>
      </form>

      <Modal
        open={confirmDiscardOpen}
        onClose={() => setConfirmDiscardOpen(false)}
        title="Discard unsaved changes?"
        description="Your edits haven't been saved yet. Leaving now will discard them."
        maxWidthClassName="max-w-sm"
      >
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setConfirmDiscardOpen(false)}
          >
            Keep editing
          </Button>
          <Button variant="danger" size="sm" onClick={confirmLeave}>
            Discard
          </Button>
        </div>
      </Modal>
    </>
  );
}
