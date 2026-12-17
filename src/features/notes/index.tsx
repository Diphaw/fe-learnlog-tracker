"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLearnLog } from "@/providers/learnlog-store";
import { useToast } from "@/providers/toast-provider";
import type { Note } from "@/types/models";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { TagPill } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  BookOpenIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { getErrorMessage } from "@/utils/error";
import { NoteCard } from "./components/note-card";
import { NOTE_SORT_OPTIONS } from "./constants";
import type { NoteSortBy, NoteStatusTab, NoteStatusTabItem } from "./types";

export function NotesFeature() {
  const { notes, tags, todayKey, togglePinNote, setNoteStatus } = useLearnLog();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<NoteStatusTab>("ALL");
  const [sortBy, setSortBy] = useState<NoteSortBy>("UPDATED_DESC");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);

  const tagMap = useMemo(() => new Map(tags.map((t) => [t.id, t])), [tags]);

  const toggleTagFilter = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const tabCounts = useMemo(() => {
    return {
      ALL: notes.filter((n) => n.status !== "ARCHIVED").length,
      PINNED: notes.filter((n) => n.is_pinned && n.status !== "ARCHIVED").length,
      DRAFT: notes.filter((n) => n.status === "DRAFT").length,
      ARCHIVED: notes.filter((n) => n.status === "ARCHIVED").length,
    };
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();

    return notes
      .filter((note) => {
        if (activeTab === "ALL" && note.status === "ARCHIVED") return false;
        if (activeTab === "PINNED" && (!note.is_pinned || note.status === "ARCHIVED")) {
          return false;
        }
        if (activeTab === "DRAFT" && note.status !== "DRAFT") return false;
        if (activeTab === "ARCHIVED" && note.status !== "ARCHIVED") return false;

        if (selectedTagIds.length > 0) {
          const hasAll = selectedTagIds.every((id) => note.tag_ids.includes(id));
          if (!hasAll) return false;
        }

        if (q) {
          const haystack = `${note.title} ${note.summary ?? ""} ${note.content}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      })
      .slice()
      .sort((a, b) => {
        if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
        if (sortBy === "TITLE_ASC") {
          return a.title.localeCompare(b.title);
        }
        if (sortBy === "CREATED_DESC") {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      });
  }, [activeTab, notes, search, selectedTagIds, sortBy]);

  const handleTogglePin = async (noteId: string) => {
    try {
      await togglePinNote(noteId);
    } catch (err) {
      toast({
        tone: "danger",
        title: "Failed to update pin status",
        description: getErrorMessage(err),
      });
    }
  };

  const handleToggleArchive = async (note: Note) => {
    const prevStatus = note.status;
    const nextStatus = note.status === "ARCHIVED" ? "PUBLISHED" : "ARCHIVED";
    try {
      await setNoteStatus(note.id, nextStatus);
      toast({
        title: nextStatus === "ARCHIVED" ? "Note archived" : "Note restored",
        description: note.title,
        action: {
          label: "Undo",
          onClick: () => {
            void setNoteStatus(note.id, prevStatus).catch((err) =>
              toast({
                tone: "danger",
                title: "Failed to restore status",
                description: getErrorMessage(err),
              })
            );
          },
        },
      });
    } catch (err) {
      toast({
        tone: "danger",
        title: "Failed to update note status",
        description: getErrorMessage(err),
      });
    }
  };

  const tabs: NoteStatusTabItem[] = [
    { id: "ALL", label: "All", count: tabCounts.ALL },
    { id: "PINNED", label: "Pinned", count: tabCounts.PINNED },
    { id: "DRAFT", label: "Drafts", count: tabCounts.DRAFT },
    { id: "ARCHIVED", label: "Archived", count: tabCounts.ARCHIVED },
  ];

  const hasFilters = Boolean(search.trim()) || selectedTagIds.length > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-text-muted">
            Markdown Library
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight text-text-primary">
            Knowledge Base
          </h1>
          <p className="mt-0.5 text-sm text-text-secondary">
            Technical notes, code snippets, and reading summaries.
          </p>
        </div>

        <Link href="/notes/new" className={buttonVariants({ size: "md" })}>
          <PlusIcon className="h-4 w-4" />
          <span>New Note</span>
          <kbd className="ml-1 hidden rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] sm:inline">
            C
          </kbd>
        </Link>
      </header>

      {/* Search, Sort & Status Tabs */}
      <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Status tabs */}
          <div
            role="tablist"
            aria-label="Filter notes by status"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-surface-subtle p-1"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-surface text-text-primary shadow-xs"
                      : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-[11px] text-text-muted">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Sort controls */}
          <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto">
            <div className="relative w-full md:w-64">
              <SearchIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or markdown content..."
                aria-label="Search notes"
                className="h-9 w-full rounded-lg border border-border bg-surface-subtle/50 pl-9 pr-8 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-2 rounded p-0.5 text-text-muted hover:text-text-primary"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              )}
            </div>

            <Select
              aria-label="Sort notes"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as NoteSortBy)}
              className="w-full text-xs sm:w-auto sm:min-w-[155px]"
            >
              {NOTE_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Multi-tag filter bar */}
        {tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
            <span className="mr-1 text-xs font-medium text-text-muted">Tags:</span>
            {tags.map((tag) => (
              <TagPill
                key={tag.id}
                name={tag.name}
                color={tag.color}
                active={selectedTagIds.includes(tag.id)}
                onClick={() => toggleTagFilter(tag.id)}
              />
            ))}
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedTagIds([]);
                }}
                className="ml-auto text-xs font-medium text-accent hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results list */}
      {filteredNotes.length === 0 ? (
        <EmptyState
          icon={<BookOpenIcon className="h-5 w-5" />}
          title={hasFilters ? "No matching notes found" : "No notes in this view"}
          description={
            hasFilters
              ? "Try broadening your search keyword or clearing one of the active tag filters."
              : "Start documenting your technical learnings in Markdown."
          }
          action={
            hasFilters ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setSelectedTagIds([]);
                }}
              >
                Reset filters
              </Button>
            ) : (
              <Link href="/notes/new" className={buttonVariants({ size: "sm" })}>
                <PlusIcon className="h-3.5 w-3.5" />
                <span>Create Note</span>
              </Link>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredNotes.map((note) => {
            const noteTags = note.tag_ids
              .map((id) => tagMap.get(id))
              .filter((t): t is NonNullable<typeof t> => Boolean(t));

            return (
              <NoteCard
                key={note.id}
                note={note}
                tags={noteTags}
                todayKey={todayKey}
                onTogglePin={(id) => void handleTogglePin(id)}
                onToggleArchive={(n) => void handleToggleArchive(n)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export { NewNoteView as NewNoteFeature } from "./components/new-note-view";
export { NoteDetailView as NoteDetailFeature } from "./components/note-detail-view";
export type {
  EditorMode,
  NoteCardProps,
  NoteDetailViewProps,
  NoteEditorProps,
  NoteFormValues,
  NoteSortBy,
  NoteStatusTab,
  TagPickerProps,
} from "./types";
