"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLearnLog } from "@/providers/learnlog-store";
import { useToast } from "@/providers/toast-provider";
import type { Habit } from "@/types/models";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  CheckIcon,
  CheckSquareIcon,
  ClockIcon,
  FlameIcon,
  PlusIcon,
} from "@/components/ui/icons";
import { HabitCheckInModal } from "@/features/habits";
import { cn } from "@/utils/cn";
import { formatFrequency, isHabitScheduledForDate } from "@/utils/date";
import { getErrorMessage } from "@/utils/error";

export function TodayHabitsCard() {
  const {
    habits,
    todayKey,
    getHabitLogForDate,
    getHabitStats,
    toggleHabitCheckIn,
    upsertHabitLog,
    removeHabitLog,
  } = useLearnLog();
  const { toast } = useToast();

  const [detailHabit, setDetailHabit] = useState<Habit | null>(null);

  const activeHabits = useMemo(() => {
    const active = habits.filter((h) => h.is_active);
    return active.sort((a, b) => {
      const aScheduled = isHabitScheduledForDate(a.target_frequency, todayKey) ? 0 : 1;
      const bScheduled = isHabitScheduledForDate(b.target_frequency, todayKey) ? 0 : 1;
      return aScheduled - bScheduled;
    });
  }, [habits, todayKey]);

  const scheduledHabits = useMemo(
    () => activeHabits.filter((h) => isHabitScheduledForDate(h.target_frequency, todayKey)),
    [activeHabits, todayKey]
  );

  const scheduledCompletedCount = scheduledHabits.filter((h) =>
    Boolean(getHabitLogForDate(h.id, todayKey))
  ).length;
  const progressPercent =
    scheduledHabits.length > 0
      ? Math.round((scheduledCompletedCount / scheduledHabits.length) * 100)
      : 0;

  const handleToggleHabit = async (habit: Habit) => {
    const previousLog = getHabitLogForDate(habit.id, todayKey);
    try {
      const checkedNow = await toggleHabitCheckIn(habit.id, todayKey);

      if (checkedNow) {
        toast({
          tone: "success",
          title: `Checked in "${habit.name}"`,
          description: "Today's streak and heatmap updated.",
          action: {
            label: "+ Duration",
            onClick: () => setDetailHabit(habit),
          },
        });
      } else if (previousLog) {
        toast({
          title: `Removed check-in for "${habit.name}"`,
          description: previousLog.duration_minutes
            ? `Cleared ${previousLog.duration_minutes} min log.`
            : undefined,
          action: {
            label: "Undo",
            onClick: () => {
              void upsertHabitLog({
                habit_id: habit.id,
                log_date: todayKey,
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

  return (
    <>
      <Card className="flex h-full flex-col">
        <CardHeader>
          <div>
            <CardTitle>Today&apos;s Habits</CardTitle>
            <CardDescription>
              Tap to check off · add study minutes anytime
            </CardDescription>
          </div>
          <Link
            href="/habits"
            className="text-xs font-medium text-accent transition-colors hover:text-accent-hover"
          >
            Manage all →
          </Link>
        </CardHeader>

        {/* Progress strip — aligned with scheduled habits */}
        {scheduledHabits.length > 0 && (
          <div className="border-b border-border bg-surface-subtle/45 px-5 py-2.5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-text-secondary">
                {scheduledCompletedCount} of {scheduledHabits.length} scheduled completed
              </span>
              <span className="font-mono text-text-muted">{progressPercent}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        <CardContent className="flex-1 space-y-2">
          {activeHabits.length === 0 ? (
            <EmptyState
              icon={<CheckSquareIcon className="h-5 w-5" />}
              title="No active habits yet"
              description="Create daily or weekly learning targets to start tracking your consistency."
              action={
                <Link href="/habits" className={buttonVariants({ size: "sm" })}>
                  <PlusIcon className="h-3.5 w-3.5" />
                  <span>Add Habit</span>
                </Link>
              }
            />
          ) : (
            activeHabits.map((habit) => {
              const log = getHabitLogForDate(habit.id, todayKey);
              const stats = getHabitStats(habit.id);
              const isChecked = Boolean(log);
              const isScheduledToday = isHabitScheduledForDate(
                habit.target_frequency,
                todayKey
              );

              return (
                <div
                  key={habit.id}
                  className={cn(
                    "group flex items-center justify-between gap-3 rounded-xl border p-3 transition-all duration-150",
                    isChecked
                      ? "border-accent/30 bg-accent-soft/45"
                      : "border-border bg-surface hover:border-border-strong",
                    !isScheduledToday && !isChecked && "opacity-75"
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => void handleToggleHabit(habit)}
                      aria-pressed={isChecked}
                      aria-label={`Toggle check-in for ${habit.name}`}
                      style={
                        isChecked
                          ? { backgroundColor: habit.color, borderColor: habit.color }
                          : undefined
                      }
                      className={cn(
                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-all duration-150 active:scale-90",
                        isChecked
                          ? "text-white shadow-xs"
                          : "border-border-strong bg-surface hover:border-accent"
                      )}
                    >
                      {isChecked && <CheckIcon className="h-3.5 w-3.5 stroke-[2.5]" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setDetailHabit(habit)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: habit.color }}
                        />
                        <span
                          className={cn(
                            "truncate text-sm font-medium transition-colors",
                            isChecked
                              ? "text-text-secondary line-through"
                              : "text-text-primary group-hover:text-accent"
                          )}
                        >
                          {habit.name}
                        </span>
                        {!isScheduledToday && (
                          <Badge tone="neutral" className="text-[10px]">
                            Optional today
                          </Badge>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-text-muted">
                        <span>{formatFrequency(habit.target_frequency)}</span>
                        <span className="inline-flex items-center gap-1 text-text-secondary">
                          <FlameIcon className="h-3 w-3 text-streak" />
                          {stats.currentStreak}d
                        </span>
                        {log?.duration_minutes && (
                          <span className="inline-flex items-center gap-1 font-mono text-accent">
                            <ClockIcon className="h-3 w-3" />
                            {log.duration_minutes}m
                          </span>
                        )}
                      </div>
                      {log?.notes && (
                        <p className="mt-1 truncate text-xs italic text-text-secondary">
                          &ldquo;{log.notes}&rdquo;
                        </p>
                      )}
                    </button>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDetailHabit(habit)}
                    className="shrink-0 text-xs text-text-muted hover:text-text-primary"
                  >
                    {isChecked ? "Edit" : "+ Time"}
                  </Button>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <HabitCheckInModal
        open={Boolean(detailHabit)}
        habit={detailHabit}
        logDate={todayKey}
        existingLog={detailHabit ? getHabitLogForDate(detailHabit.id, todayKey) : undefined}
        onClose={() => setDetailHabit(null)}
        onSave={({ duration_minutes, notes }) => {
          if (!detailHabit) return;
          const target = detailHabit;
          void upsertHabitLog({
            habit_id: target.id,
            log_date: todayKey,
            duration_minutes,
            notes,
          })
            .then(() =>
              toast({
                tone: "success",
                title: `Saved log for "${target.name}"`,
                description: duration_minutes
                  ? `${duration_minutes} min recorded.`
                  : undefined,
              })
            )
            .catch((err) =>
              toast({
                tone: "danger",
                title: "Failed to save log",
                description: getErrorMessage(err),
              })
            );
        }}
        onRemove={
          detailHabit
            ? () => {
                const target = detailHabit;
                const prev = getHabitLogForDate(target.id, todayKey);
                void removeHabitLog(target.id, todayKey)
                  .then(() => {
                    if (prev) {
                      toast({
                        title: `Removed check-in for "${target.name}"`,
                        action: {
                          label: "Undo",
                          onClick: () => {
                            void upsertHabitLog({
                              habit_id: target.id,
                              log_date: todayKey,
                              duration_minutes: prev.duration_minutes,
                              notes: prev.notes,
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
                  })
                  .catch((err) =>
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
    </>
  );
}
