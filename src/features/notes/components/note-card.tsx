"use client";

import Link from "next/link";
import { NoteStatusBadge, TagPill } from "@/components/ui/badge";
import { ArchiveIcon, ExternalLinkIcon, PinIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { estimateReadingMinutes, formatRelativeTime } from "@/utils/date";
import type { NoteCardProps } from "../types";

export function NoteCard({
  note,
  tags,
  todayKey,
  onTogglePin,
  onToggleArchive,
}: NoteCardProps) {
  return (
    <article className="group relative flex flex-col rounded-xl border border-border bg-surface p-5 transition-colors duration-150 hover:border-border-strong">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <NoteStatusBadge status={note.status} />
            {note.is_pinned && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                <PinIcon className="h-3 w-3" />
                Pinned
              </span>
            )}
            <span className="text-[11px] text-text-muted">
              {estimateReadingMinutes(note.content)} min read
            </span>
          </div>

          <Link
            href={`/notes/${note.id}`}
            className="block rounded-md focus-visible:outline-2 focus-visible:outline-accent"
          >
            <h2 className="text-base font-semibold tracking-tight text-text-primary transition-colors group-hover:text-accent">
              {note.title}
            </h2>
            {note.summary && (
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
                {note.summary}
              </p>
            )}
          </Link>
        </div>

        {/* Quick actions */}
        <div className="flex shrink-0 items-center gap-1 opacity-80 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onClick={() => onTogglePin(note.id)}
            aria-label={note.is_pinned ? "Unpin note" : "Pin note"}
            title={note.is_pinned ? "Unpin note" : "Pin note"}
            className={cn(
              "inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors",
              note.is_pinned
                ? "bg-accent-soft text-accent"
                : "text-text-muted hover:bg-surface-hover hover:text-text-primary"
            )}
          >
            <PinIcon className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onToggleArchive(note)}
            aria-label={note.status === "ARCHIVED" ? "Restore note" : "Archive note"}
            title={note.status === "ARCHIVED" ? "Restore to Published" : "Archive note"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-hover hover:text-text-primary"
          >
            <ArchiveIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {tags.length > 0 ? (
              tags.map((tag) => (
                <TagPill key={tag.id} name={tag.name} color={tag.color} />
              ))
            ) : (
              <span className="text-xs text-text-muted">No tags</span>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-text-muted">
            {note.source_url && (
              <a
                href={note.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-text-secondary hover:text-accent"
                title="Open reference source"
              >
                <ExternalLinkIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Source</span>
              </a>
            )}
            <span>Updated {formatRelativeTime(note.updated_at, todayKey)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
