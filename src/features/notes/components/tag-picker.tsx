"use client";

import { useMemo, useState } from "react";
import { useLearnLog } from "@/providers/learnlog-store";
import { useToast } from "@/providers/toast-provider";
import { TagPill } from "@/components/ui/badge";
import { PlusIcon, TagIcon } from "@/components/ui/icons";
import { getErrorMessage } from "@/utils/error";
import { MAX_TAG_SUGGESTIONS } from "../constants";
import type { TagPickerProps } from "../types";

export function TagPicker({ selectedTagIds, onChange }: TagPickerProps) {
  const { tags, ensureTag } = useLearnLog();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);

  const selectedSet = useMemo(() => new Set(selectedTagIds), [selectedTagIds]);

  const selectedTags = useMemo(
    () => tags.filter((t) => selectedSet.has(t.id)),
    [selectedSet, tags]
  );

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tags.filter(
      (t) => !selectedSet.has(t.id) && (!q || t.name.toLowerCase().includes(q))
    );
  }, [query, selectedSet, tags]);

  const trimmedQuery = query.trim().toLowerCase();
  const exactMatchExists = tags.some(
    (t) => t.name.toLowerCase() === trimmedQuery
  );

  const addOrCreateTag = async (rawName: string) => {
    const clean = rawName.replace(/^#/, "").trim();
    if (!clean || creating) return;

    setCreating(true);
    try {
      const tag = await ensureTag(clean);
      if (!selectedSet.has(tag.id)) {
        onChange([...selectedTagIds, tag.id]);
      }
      setQuery("");
    } catch (err) {
      toast({
        tone: "danger",
        title: "Failed to create tag",
        description: getErrorMessage(err),
      });
    } finally {
      setCreating(false);
    }
  };

  const removeTag = (tagId: string) => {
    onChange(selectedTagIds.filter((id) => id !== tagId));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      if (trimmedQuery) {
        void addOrCreateTag(trimmedQuery);
      }
    } else if (
      event.key === "Backspace" &&
      !query &&
      selectedTagIds.length > 0
    ) {
      removeTag(selectedTagIds[selectedTagIds.length - 1]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
        <TagIcon className="h-3.5 w-3.5 shrink-0 text-text-muted" />
        {selectedTags.map((tag) => (
          <TagPill
            key={tag.id}
            name={tag.name}
            color={tag.color}
            onRemove={() => removeTag(tag.id)}
          />
        ))}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={creating}
          placeholder={
            selectedTags.length === 0
              ? "Add tags (e.g. nestjs, postgresql) & press Enter..."
              : "Add another tag..."
          }
          className="min-w-[140px] flex-1 bg-transparent text-xs text-text-primary placeholder:text-text-muted focus:outline-none"
        />
      </div>

      {/* Existing suggestions & auto-create chip */}
      <div className="flex flex-wrap items-center gap-1.5">
        {trimmedQuery && !exactMatchExists && (
          <button
            type="button"
            disabled={creating}
            onClick={() => void addOrCreateTag(trimmedQuery)}
            className="inline-flex items-center gap-1 rounded-md border border-dashed border-accent bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent hover:opacity-85 disabled:opacity-50"
          >
            <PlusIcon className="h-3 w-3" />
            <span>
              {creating
                ? `Creating "#${trimmedQuery}"...`
                : `Create tag "#${trimmedQuery}"`}
            </span>
          </button>
        )}
        {suggestions.slice(0, MAX_TAG_SUGGESTIONS).map((tag) => (
          <TagPill
            key={tag.id}
            name={tag.name}
            color={tag.color}
            onClick={() => onChange([...selectedTagIds, tag.id])}
          />
        ))}
      </div>
    </div>
  );
}
