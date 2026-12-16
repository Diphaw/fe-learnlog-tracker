"use client";

import { useState } from "react";
import type { DayOfWeek, Habit } from "@/types/models";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { TAG_COLOR_PALETTE } from "@/utils/slug";
import { WEEKDAY_SHORT } from "@/utils/date";
import { cn } from "@/utils/cn";
import {
  DEFAULT_WEEKLY_DAYS,
  HABIT_FREQUENCY_OPTIONS,
  HABIT_WEEKDAYS_ORDER,
} from "../constants";
import type {
  HabitFormModalProps,
  HabitFormPayload,
  HabitFrequencyType,
} from "../types";

function HabitFormBody({
  editingHabit,
  onClose,
  onSubmit,
}: {
  editingHabit: Habit | null;
  onClose: () => void;
  onSubmit: (payload: HabitFormPayload) => void;
}) {
  const [name, setName] = useState(editingHabit?.name ?? "");
  const [description, setDescription] = useState(editingHabit?.description ?? "");
  const [frequencyType, setFrequencyType] = useState<HabitFrequencyType>(
    editingHabit?.target_frequency.type ?? "DAILY"
  );
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>(
    editingHabit?.target_frequency.type === "WEEKLY_DAYS"
      ? editingHabit.target_frequency.days
      : DEFAULT_WEEKLY_DAYS
  );
  const [color, setColor] = useState<string>(
    editingHabit?.color ?? TAG_COLOR_PALETTE[0]
  );
  const [isActive, setIsActive] = useState(editingHabit?.is_active ?? true);
  const [error, setError] = useState<string | null>(null);

  const toggleDay = (day: DayOfWeek) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please enter a habit name.");
      return;
    }

    if (frequencyType === "WEEKLY_DAYS" && selectedDays.length === 0) {
      setError("Select at least one day of the week.");
      return;
    }

    onSubmit({
      name: name.trim(),
      description: description.trim() || null,
      target_frequency:
        frequencyType === "DAILY"
          ? { type: "DAILY" }
          : { type: "WEEKLY_DAYS", days: selectedDays },
      color,
      is_active: isActive,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-xs font-medium text-danger"
        >
          {error}
        </div>
      )}

      <div>
        <Label htmlFor="habit-name">Habit name</Label>
        <Input
          id="habit-name"
          placeholder="e.g. Coding 1 Hour, Read Official Docs"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div>
        <Label htmlFor="habit-desc">Target description (optional)</Label>
        <Textarea
          id="habit-desc"
          rows={2}
          placeholder="What counts as completing this habit?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div>
        <Label>Target frequency</Label>
        <div className="grid grid-cols-2 gap-2">
          {HABIT_FREQUENCY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFrequencyType(opt.id)}
              className={cn(
                "rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                frequencyType === opt.id
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface text-text-secondary hover:bg-surface-hover"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {frequencyType === "WEEKLY_DAYS" && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {HABIT_WEEKDAYS_ORDER.map((day) => {
              const selected = selectedDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  aria-pressed={selected}
                  className={cn(
                    "h-8 w-10 rounded-md border text-xs font-medium transition-colors",
                    selected
                      ? "border-accent bg-accent text-white"
                      : "border-border bg-surface-subtle text-text-secondary hover:text-text-primary"
                  )}
                >
                  {WEEKDAY_SHORT[day]}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <Label>Badge color</Label>
        <div className="flex flex-wrap items-center gap-2">
          {TAG_COLOR_PALETTE.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => setColor(swatch)}
              aria-label={`Select color ${swatch}`}
              style={{ backgroundColor: swatch }}
              className={cn(
                "h-7 w-7 rounded-full transition-transform",
                color === swatch
                  ? "scale-110 ring-2 ring-text-primary ring-offset-2 ring-offset-surface"
                  : "opacity-80 hover:opacity-100"
              )}
            />
          ))}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs font-medium text-text-secondary">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 rounded border-border accent-accent"
        />
        <span>Habit is active and shown in Today&apos;s Habits</span>
      </label>

      <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" size="sm">
          {editingHabit ? "Save Changes" : "Create Habit"}
        </Button>
      </div>
    </form>
  );
}

export function HabitFormModal({
  open,
  editingHabit,
  onClose,
  onSubmit,
}: HabitFormModalProps) {
  if (!open) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingHabit ? "Edit Learning Habit" : "New Learning Habit"}
      description="Define a clear target frequency and badge color for your study routine."
      maxWidthClassName="max-w-md"
    >
      <HabitFormBody
        key={editingHabit?.id ?? "create-habit"}
        editingHabit={editingHabit}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    </Modal>
  );
}
