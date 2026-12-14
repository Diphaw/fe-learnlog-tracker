import type { ComponentType } from "react";
import type { Note, NoteStatus, Tag } from "@/types/models";

export type NoteStatusTab = "ALL" | "PINNED" | "DRAFT" | "ARCHIVED";

export type NoteSortBy = "UPDATED_DESC" | "CREATED_DESC" | "TITLE_ASC";

export type EditorMode = "split" | "write" | "preview";

export interface NoteStatusTabItem {
  id: NoteStatusTab;
  label: string;
  count: number;
}

export interface NoteSortOption {
  value: NoteSortBy;
  label: string;
}

export interface NoteStatusOption {
  value: NoteStatus;
  label: string;
}

export interface EditorModeOption {
  id: EditorMode;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

export interface MarkdownToolbarItem {
  label: string;
  before: string;
  after: string;
  placeholder: string;
}

export interface NoteFormValues {
  title: string;
  summary: string;
  source_url: string;
  content: string;
  status: NoteStatus;
  is_pinned: boolean;
  tag_ids: string[];
}

export interface NoteEditorProps {
  initialNote?: Note;
  backHref: string;
  backLabel: string;
  submitLabel: string;
  onSubmit: (values: NoteFormValues) => void;
  onCancel?: () => void;
}

export interface NoteCardProps {
  note: Note;
  tags: Tag[];
  todayKey: string;
  onTogglePin: (id: string) => void;
  onToggleArchive: (note: Note) => void;
}

export interface TagPickerProps {
  selectedTagIds: string[];
  onChange: (nextTagIds: string[]) => void;
}

export interface NoteDetailViewProps {
  noteId: string;
}
