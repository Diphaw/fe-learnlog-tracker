"use client";

import { useState } from "react";
import type { HabitLog } from "@/types/models";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { formatHumanDate } from "@/utils/date";
import { CHECKIN_DURATION_PRESETS, DEFAULT_CHECKIN_DURATION } from "../constants";
import type { HabitCheckInModalProps, HabitCheckInPayload } from "../types";

function HabitCheckInForm({
  existingLog,
  onClose,
  onSave,
  onRemove,
}: {
  existingLog?: HabitLog;
  onClose: () => void;
  onSave: (payload: HabitCheckInPayload) => void;
  onRemove?: () => void;
}) {
  const [duration, setDuration] = useState(
    existingLog?.duration_minutes
      ? String(existingLog.duration_minutes)
      : DEFAULT_CHECKIN_DURATION
  );
  const [notes, setNotes] = useState(existingLog?.notes ?? "");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsedMinutes = duration.trim() ? Number.parseInt(duration, 10) : null;
    onSave({
      duration_minutes:
        parsedMinutes && !Number.isNaN(parsedMinutes) && parsedMinutes > 0
          ? parsedMinutes
          : null,
      notes: notes.trim() || null,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="checkin-duration">Study duration (minutes, optional)</Label>
        <div className="flex items-center gap-2">
          <Input
            id="checkin-duration"
            type="number"
            min={1}
            max={600}
            placeholder="e.g. 45"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
          <div className="flex items-center gap-1">
            {CHECKIN_DURATION_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDuration(String(preset))}
                className="h-9 rounded-lg border border-border bg-surface-subtle px-2.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
              >
                {preset}m
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="checkin-notes">Progress note (optional)</Label>
        <Textarea
          id="checkin-notes"
          rows={3}
          placeholder="What did you build, read, or practice today?"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
        {existingLog && onRemove ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-danger hover:bg-danger-soft hover:text-danger"
            onClick={() => {
              onRemove();
              onClose();
            }}
          >
            Remove check-in
          </Button>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm">
            {existingLog ? "Save changes" : "Complete check-in"}
          </Button>
        </div>
      </div>
    </form>
  );
}

export function HabitCheckInModal({
  open,
  habit,
  logDate,
  existingLog,
  onClose,
  onSave,
  onRemove,
}: HabitCheckInModalProps) {
  if (!open || !habit) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={existingLog ? `Update check-in · ${habit.name}` : `Check in · ${habit.name}`}
      description={`Logging learning progress for ${formatHumanDate(logDate)}`}
      maxWidthClassName="max-w-md"
    >
      <HabitCheckInForm
        key={`${habit.id}-${logDate}-${existingLog?.id ?? "new"}`}
        existingLog={existingLog}
        onClose={onClose}
        onSave={onSave}
        onRemove={onRemove}
      />
    </Modal>
  );
}
