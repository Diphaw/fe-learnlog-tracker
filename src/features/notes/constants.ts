import { ColumnsIcon, EditIcon, EyeIcon } from "@/components/ui/icons";
import type {
  EditorModeOption,
  MarkdownToolbarItem,
  NoteSortOption,
  NoteStatusOption,
} from "./types";

export const NOTE_STATUS_OPTIONS: readonly NoteStatusOption[] = [
  { value: "PUBLISHED", label: "Published" },
  { value: "DRAFT", label: "Draft" },
  { value: "ARCHIVED", label: "Archived" },
];

export const NOTE_SORT_OPTIONS: readonly NoteSortOption[] = [
  { value: "UPDATED_DESC", label: "Recently updated" },
  { value: "CREATED_DESC", label: "Newest created" },
  { value: "TITLE_ASC", label: "Title (A–Z)" },
];

export const EDITOR_MODE_OPTIONS: readonly EditorModeOption[] = [
  { id: "write", label: "Write", icon: EditIcon },
  { id: "split", label: "Split", icon: ColumnsIcon },
  { id: "preview", label: "Preview", icon: EyeIcon },
];

export const MARKDOWN_TOOLBAR_ITEMS: readonly MarkdownToolbarItem[] = [
  { label: "H2", before: "\n## ", after: "", placeholder: "Section Heading" },
  { label: "Bold", before: "**", after: "**", placeholder: "bold text" },
  { label: "Italic", before: "*", after: "*", placeholder: "italic text" },
  { label: "Code", before: "`", after: "`", placeholder: "inlineCode" },
  { label: "Code Block", before: "\n```ts\n", after: "\n```\n", placeholder: "// snippet" },
  { label: "Quote", before: "\n> ", after: "", placeholder: "Key insight" },
  { label: "Checklist", before: "\n- [ ] ", after: "", placeholder: "Action item" },
  { label: "Link", before: "[", after: "](https://example.com)", placeholder: "Reference" },
];

export const DEFAULT_NOTE_TEMPLATE = `## Overview
Summarize the key concept you learned today.

## Code Example
\`\`\`ts
export function learnDaily(streak: number): number {
  return streak + 1;
}
\`\`\`

## Key Takeaways
- Keep notes concise and searchable.
- Link primary references for future review.`;

export const MAX_TAG_SUGGESTIONS = 8;
