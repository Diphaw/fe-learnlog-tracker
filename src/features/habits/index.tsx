"use client";

import { useMemo, useState } from "react";
import { useLearnLog } from "@/providers/learnlog-store";
import { useToast } from "@/providers/toast-provider";
import type { Habit } from "@/types/models";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import {
  CheckIcon,
  CheckSquareIcon,
  ClockIcon,
  EditIcon,
  FlameIcon,
  PlusIcon,
  TrashIcon,
  TrophyIcon,
} from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { formatFrequency, formatHumanDate, shiftDateKey } from "@/utils/date";
import { getErrorMessage } from "@/utils/error";
import { HabitCalendar } from "./components/habit-calendar";
import { HabitCheckInModal } from "./components/habit-checkin-modal";
import { HabitFormModal } from "./components/habit-form-modal";
import { HABIT_FILTER_TABS, LAST_DAYS_STRIP_COUNT } from "./constants";
import type { HabitFilter, HabitFormPayload } from "./types";

export function HabitsFeature() {
  const {
    habits,
    todayKey,
    createHabit,
    updateHabit,
    deleteHabit,
    toggleHabitActive,
    toggleHabitCheckIn,
    upsertHabitLog,
    removeHabitLog,
    getHabitLogForDate,
    getHabitStats,
  } = useLearnLog();
  const { toast } = useToast();

  const [filter, setFilter] = useState<HabitFilter>("ACTIVE");
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [focusHabitId, setFocusHabitId] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [checkInHabit, setCheckInHabit] = useState<Habit | null>(null);
  const [deletingHabit, setDeletingHabit] = useState<Habit | null>(null);

  const last7Days = useMemo(() => {
    return Array.from({ length: LAST_DAYS_STRIP_COUNT }, (_, i) =>
      shiftDateKey(todayKey, i - (LAST_DAYS_STRIP_COUNT - 1))
    );
  }, [todayKey]);

  const activeHabits = useMemo(
    () => habits.filter((h) => h.is_active),
    [habits]
  );

  const filteredHabits = useMemo(() => {
    return habits.filter((h) => {
      if (filter === "ACTIVE") return h.is_active;
      if (filter === "PAUSED") return !h.is_active;
      return true;
    });
  }, [filter, habits]);

  const shortSelectedDate = useMemo(
    () =>
      selectedDate === todayKey
        ? null
        : formatHumanDate(selectedDate, { month: "short", day: "numeric" }),
    [selectedDate, todayKey]
  );

  const handleToggleDateLog = async (habit: Habit, dateKey: string) => {
    const previousLog = getHabitLogForDate(habit.id, dateKey);
    try {
      const checkedNow = await toggleHabitCheckIn(habit.id, dateKey);

      if (checkedNow) {
        toast({
          tone: "success",
          title: `Checked in "${habit.name}"`,
          description: formatHumanDate(dateKey),
        });
      } else if (previousLog) {
        toast({
          title: `Removed check-in for "${habit.name}"`,
          description: formatHumanDate(dateKey),
          action: {
            label: "Undo",
            onClick: () => {
              void upsertHabitLog({
                habit_id: habit.id,
                log_date: dateKey,
                duration_minutes: previousLog.duration_minutes,
                notes: previousLog.notes,
              }).catch((err) =>
                toast({
                  tone: "danger",
                  title: "Failed to restore check-in",
                  description: getErrorMessage(err),
                })
              );
            },
          },
        });
      }
    } catch (err) {
      toast({
        tone: "danger",
        title: "Failed to update check-in",
        description: getErrorMessage(err),
      });
    }
  };

  const handleFormSubmit = async (payload: HabitFormPayload) => {
    try {
      if (editingHabit) {
        await updateHabit(editingHabit.id, payload);
        toast({ tone: "success", title: `Updated "${payload.name}"` });
      } else {
        await createHabit(payload);
        toast({ tone: "success", title: `Created "${payload.name}"` });
      }
      setEditingHabit(null);
    } catch (err) {
      toast({
        tone: "danger",
        title: "Failed to save habit",
        description: getErrorMessage(err),
      });
    }
  };

  const handleToggleHabitActive = async (habitId: string) => {
    try {
      await toggleHabitActive(habitId);
    } catch (err) {
      toast({
        tone: "danger",
        title: "Failed to update habit status",
        description: getErrorMessage(err),
      });
    }
  };

  const openCreateModal = () => {
    setEditingHabit(null);
    setFormOpen(true);
  };

  const openEditModal = (habit: Habit) => {
    setEditingHabit(habit);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <header className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-text-muted">
            Daily Rhythm
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight text-text-primary">
            Habit &amp; Learning Tracker
          </h1>
          <p className="mt-0.5 text-sm text-text-secondary">
            Build daily learning routines, inspect check-in history, and track per-habit streaks.
          </p>
        </div>

        <Button size="md" onClick={openCreateModal}>
          <PlusIcon className="h-4 w-4" />
          <span>New Habit</span>
        </Button>
      </header>

      {/* Main split layout: Habits list & analytics (left) + Monthly Calendar & Selected Day Logs (right) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left column: Habit list + per-habit analytics */}
        <div className="space-y-4 xl:col-span-7">
          {/* Filter bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface-subtle p-1">
              {HABIT_FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                    filter === tab.id
                      ? "bg-surface text-text-primary shadow-xs"
                      : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {focusHabitId && (
              <button
                type="button"
                onClick={() => setFocusHabitId(null)}
                className="text-xs font-medium text-accent hover:underline"
              >
                Show all habits on calendar
              </button>
            )}
          </div>

          {filteredHabits.length === 0 ? (
            <EmptyState
              icon={<CheckSquareIcon className="h-5 w-5" />}
              title="No habits in this list"
              description="Create a new learning habit to start building daily study momentum."
              action={
                <Button size="sm" onClick={openCreateModal}>
                  <PlusIcon className="h-3.5 w-3.5" />
                  <span>Create Habit</span>
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredHabits.map((habit) => {
                const stats = getHabitStats(habit.id);
                const selectedLog = getHabitLogForDate(habit.id, selectedDate);
                const isFocused = focusHabitId === habit.id;

                return (
                  <Card
                    key={habit.id}
                    className={cn(
                      "transition-colors",
                      isFocused && "border-accent ring-1 ring-accent/30"
                    )}
                  >
                    <CardContent className="space-y-4">
                      {/* Header row */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="h-3 w-3 shrink-0 rounded-full"
                              style={{ backgroundColor: habit.color }}
                            />
                            <h2 className="text-base font-semibold text-text-primary">
                              {habit.name}
                            </h2>
                            {!habit.is_active && <Badge tone="neutral">Paused</Badge>}
                          </div>
                          {habit.description && (
                            <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                              {habit.description}
                            </p>
                          )}
                          <p className="mt-1.5 text-[11px] font-medium text-text-muted">
                            Schedule: {formatFrequency(habit.target_frequency)}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setFocusHabitId(isFocused ? null : habit.id)
                            }
                            className={cn(
                              "text-xs",
                              isFocused && "bg-accent-soft text-accent"
                            )}
                          >
                            {isFocused ? "Filtering" : "Calendar"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditModal(habit)}
                            aria-label={`Edit ${habit.name}`}
                          >
                            <EditIcon className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeletingHabit(habit)}
                            aria-label={`Delete ${habit.name}`}
                            className="text-text-muted hover:bg-danger-soft hover:text-danger"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Stats metrics strip */}
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        <div className="rounded-lg bg-surface-subtle/70 px-3 py-2">
                          <p className="text-[11px] text-text-muted">Current Streak</p>
                          <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold tabular-nums text-text-primary">
                            <FlameIcon className="h-3.5 w-3.5 text-streak" />
                            {stats.currentStreak}d
                          </p>
                        </div>
                        <div className="rounded-lg bg-surface-subtle/70 px-3 py-2">
                          <p className="text-[11px] text-text-muted">Longest Streak</p>
                          <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold tabular-nums text-text-primary">
                            <TrophyIcon className="h-3.5 w-3.5 text-warning" />
                            {stats.longestStreak}d
                          </p>
                        </div>
                        <div className="rounded-lg bg-surface-subtle/70 px-3 py-2">
                          <p className="text-[11px] text-text-muted">30d Consistency</p>
                          <p className="mt-0.5 text-sm font-semibold tabular-nums text-text-primary">
                            {stats.completionRate30d}%
                          </p>
                        </div>
                        <div className="rounded-lg bg-surface-subtle/70 px-3 py-2">
                          <p className="text-[11px] text-text-muted">Total Logged</p>
                          <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold tabular-nums text-text-primary">
                            <ClockIcon className="h-3.5 w-3.5 text-accent" />
                            {Math.round(stats.totalMinutes / 60)}h
                          </p>
                        </div>
                      </div>

                      {/* Past 7 days interactive strip + action buttons */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                        <div className="flex items-center gap-1.5">
                          <span className="mr-1 text-[11px] text-text-muted">Last 7d:</span>
                          {last7Days.map((dateKey) => {
                            const done = Boolean(getHabitLogForDate(habit.id, dateKey));
                            const dayNum = dateKey.slice(8, 10);
                            return (
                              <button
                                key={dateKey}
                                type="button"
                                onClick={() => void handleToggleDateLog(habit, dateKey)}
                                aria-pressed={done}
                                title={`${formatHumanDate(dateKey)} · click to toggle`}
                                style={
                                  done
                                    ? { backgroundColor: habit.color, borderColor: habit.color }
                                    : undefined
                                }
                                className={cn(
                                  "flex h-8 w-8 items-center justify-center rounded-md border font-mono text-[11px] transition-colors",
                                  done
                                    ? "font-semibold text-white"
                                    : "border-border bg-surface-subtle/50 text-text-muted hover:border-border-strong hover:text-text-primary"
                                )}
                              >
                                {done ? <CheckIcon className="h-3.5 w-3.5" /> : dayNum}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => void handleToggleHabitActive(habit.id)}
                            className="text-xs"
                          >
                            {habit.is_active ? "Pause" : "Resume"}
                          </Button>
                          <Button
                            variant={selectedLog ? "secondary" : "primary"}
                            size="sm"
                            onClick={() => setCheckInHabit(habit)}
                          >
                            {selectedLog
                              ? shortSelectedDate
                                ? `Edit (${shortSelectedDate})`
                                : "Edit Today"
                              : shortSelectedDate
                                ? `Log (${shortSelectedDate})`
                                : "Log Today"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column: Monthly Calendar + Selected Date Inspector */}
        <div className="space-y-4 xl:col-span-5">
          <HabitCalendar
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            focusHabitId={focusHabitId}
          />

          <Card>
            <CardHeader>
              <div>
                <CardTitle>
                  Logs for {formatHumanDate(selectedDate)}
                  {selectedDate === todayKey ? " (Today)" : ""}
                </CardTitle>
                <CardDescription>
                  Click any habit below to check in or update duration &amp; notes
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-2.5">
              {activeHabits.length === 0 ? (
                <EmptyState
                  icon={<CheckSquareIcon className="h-5 w-5" />}
                  title="No active habits"
                  description="Resume a paused habit or create a new one to log daily progress."
                  className="py-8"
                />
              ) : (
                activeHabits.map((habit) => {
                  const log = getHabitLogForDate(habit.id, selectedDate);
                  const checked = Boolean(log);

                  return (
                    <div
                      key={habit.id}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors",
                        checked
                          ? "border-success/30 bg-success-soft/35"
                          : "border-border bg-surface"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => void handleToggleDateLog(habit, selectedDate)}
                          aria-pressed={checked}
                          aria-label={`Toggle ${habit.name} for ${selectedDate}`}
                          style={
                            checked
                              ? { backgroundColor: habit.color, borderColor: habit.color }
                              : undefined
                          }
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors",
                            checked
                              ? "text-white"
                              : "border-border-strong bg-surface hover:border-accent"
                          )}
                        >
                          {checked && <CheckIcon className="h-3.5 w-3.5 stroke-[2.5]" />}
                        </button>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-text-primary">
                            {habit.name}
                          </p>
                          {log ? (
                            <p className="truncate text-xs text-text-secondary">
                              {log.duration_minutes ? `${log.duration_minutes}m` : "Completed"}
                              {log.notes ? ` · ${log.notes}` : ""}
                            </p>
                          ) : (
                            <p className="text-xs text-text-muted">Not logged</p>
                          )}
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCheckInHabit(habit)}
                        className="shrink-0 text-xs"
                      >
                        {checked ? "Details" : "Log"}
                      </Button>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Create / Edit Habit modal */}
      <HabitFormModal
        open={formOpen}
        editingHabit={editingHabit}
        onClose={() => {
          setFormOpen(false);
          setEditingHabit(null);
        }}
        onSubmit={(payload) => void handleFormSubmit(payload)}
      />

      {/* Check-in detail modal for selectedDate */}
      <HabitCheckInModal
        open={Boolean(checkInHabit)}
        habit={checkInHabit}
        logDate={selectedDate}
        existingLog={
          checkInHabit ? getHabitLogForDate(checkInHabit.id, selectedDate) : undefined
        }
        onClose={() => setCheckInHabit(null)}
        onSave={({ duration_minutes, notes }) => {
          if (!checkInHabit) return;
          void upsertHabitLog({
            habit_id: checkInHabit.id,
            log_date: selectedDate,
            duration_minutes,
            notes,
          })
            .then(() =>
              toast({
                tone: "success",
                title: `Saved log for "${checkInHabit.name}"`,
              })
            )
            .catch((err) =>
              toast({
                tone: "danger",
                title: "Failed to save check-in",
                description: getErrorMessage(err),
              })
            );
        }}
        onRemove={
          checkInHabit
            ? () => {
                void removeHabitLog(checkInHabit.id, selectedDate).catch((err) =>
                  toast({
                    tone: "danger",
                    title: "Failed to remove check-in",
                    description: getErrorMessage(err),
                  })
                );
              }
            : undefined
        }
      />

      {/* Delete confirmation modal */}
      <Modal
        open={Boolean(deletingHabit)}
        onClose={() => setDeletingHabit(null)}
        title={`Delete "${deletingHabit?.name ?? ""}"?`}
        description="This removes the habit and all of its recorded check-in logs."
        maxWidthClassName="max-w-sm"
      >
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => setDeletingHabit(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              if (!deletingHabit) return;
              const target = deletingHabit;
              void deleteHabit(target.id)
                .then(() => {
                  if (focusHabitId === target.id) setFocusHabitId(null);
                  setDeletingHabit(null);
                  toast({ tone: "danger", title: `Deleted "${target.name}"` });
                })
                .catch((err) =>
                  toast({
                    tone: "danger",
                    title: "Failed to delete habit",
                    description: getErrorMessage(err),
                  })
                );
            }}
          >
            Delete Habit
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export { HabitCheckInModal } from "./components/habit-checkin-modal";
export type {
  HabitCalendarProps,
  HabitCheckInModalProps,
  HabitCheckInPayload,
  HabitFilter,
  HabitFormModalProps,
  HabitFormPayload,
} from "./types";
