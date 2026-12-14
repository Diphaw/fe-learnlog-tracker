"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useLearnLog } from "@/providers/learnlog-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { NoteStatusBadge, TagPill } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BookOpenIcon, PinIcon, PlusIcon } from "@/components/ui/icons";
import { estimateReadingMinutes, formatRelativeTime } from "@/utils/date";
import { MAX_NOTE_CARD_TAGS, RECENT_NOTES_LIMIT } from "../constants";

export function RecentNotesCard() {
  const { notes, tags, todayKey } = useLearnLog();

  const tagMap = useMemo(() => new Map(tags.map((t) => [t.id, t])), [tags]);

  const highlightedNotes = useMemo(() => {
    return notes
      .filter((n) => n.status !== "ARCHIVED")
      .slice()
      .sort((a, b) => {
        if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      })
      .slice(0, RECENT_NOTES_LIMIT);
  }, [notes]);

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Pinned &amp; Recent Notes</CardTitle>
          <CardDescription>
            Pick up right where you left off in your study log
          </CardDescription>
        </div>
        <Link
          href="/notes"
          className="text-xs font-medium text-accent transition-colors hover:text-accent-hover"
        >
          View all →
        </Link>
      </CardHeader>

      <CardContent className="flex-1 p-0">
        {highlightedNotes.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<BookOpenIcon className="h-5 w-5" />}
              title="No notes documented yet"
              description="Capture technical summaries, code snippets, and reading takeaways in Markdown."
              action={
                <Link href="/notes/new" className={buttonVariants({ size: "sm" })}>
                  <PlusIcon className="h-3.5 w-3.5" />
                  <span>Write First Note</span>
                </Link>
              }
            />
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {highlightedNotes.map((note) => {
              const noteTags = note.tag_ids
                .map((id) => tagMap.get(id))
                .filter((t): t is NonNullable<typeof t> => Boolean(t));

              return (
                <li key={note.id}>
                  <Link
                    href={`/notes/${note.id}`}
                    className="group block px-5 py-3.5 transition-colors duration-150 hover:bg-surface-subtle/60"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="line-clamp-1 text-sm font-semibold text-text-primary transition-colors group-hover:text-accent">
                        {note.title}
                      </h3>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {note.is_pinned && (
                          <span
                            title="Pinned note"
                            className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-accent-soft text-accent"
                          >
                            <PinIcon className="h-3 w-3" />
                          </span>
                        )}
                        {note.status === "DRAFT" && <NoteStatusBadge status="DRAFT" />}
                      </div>
                    </div>

                    {note.summary && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-secondary">
                        {note.summary}
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {noteTags.slice(0, MAX_NOTE_CARD_TAGS).map((tag) => (
                          <TagPill key={tag.id} name={tag.name} color={tag.color} />
                        ))}
                      </div>
                      <span className="text-[11px] text-text-muted">
                        {estimateReadingMinutes(note.content)} min read ·{" "}
                        {formatRelativeTime(note.updated_at, todayKey)}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
