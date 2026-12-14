"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useLearnLog } from "@/providers/learnlog-store";
import { Card } from "@/components/ui/card";
import {
  BookOpenIcon,
  ClockIcon,
  FlameIcon,
  TrophyIcon,
} from "@/components/ui/icons";
import { isHabitScheduledForDate } from "@/utils/date";
import type { TodayProgressSummary } from "../types";

const RING_RADIUS = 24;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function StreakStatsGrid() {
  const { overallStreak, habits, habitLogs, notes, todayKey } = useLearnLog();

  const todayProgress = useMemo<TodayProgressSummary>(() => {
    const scheduled = habits.filter(
      (h) => h.is_active && isHabitScheduledForDate(h.target_frequency, todayKey)
    );
    const done = scheduled.filter((h) =>
      habitLogs.some((l) => l.habit_id === h.id && l.log_date === todayKey)
    );
    const minutesToday = habitLogs
      .filter((l) => l.log_date === todayKey)
      .reduce((sum, l) => sum + (l.duration_minutes ?? 0), 0);

    return {
      total: scheduled.length,
      done: done.length,
      minutesToday,
    };
  }, [habitLogs, habits, todayKey]);

  const notesSummary = useMemo(() => {
    const active = notes.filter((n) => n.status !== "ARCHIVED");
    const drafts = active.filter((n) => n.status === "DRAFT").length;
    return { total: active.length, drafts };
  }, [notes]);

  const completionRatio =
    todayProgress.total > 0
      ? Math.min(1, todayProgress.done / todayProgress.total)
      : 0;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - completionRatio);
  const remainingCount = Math.max(0, todayProgress.total - todayProgress.done);

  const momentumCopy =
    todayProgress.total === 0
      ? "Add a daily habit to start building your rhythm."
      : remainingCount === 0
        ? "All scheduled habits done — today's streak is locked in."
        : `${remainingCount} more ${remainingCount === 1 ? "habit" : "habits"} left to wrap up today's target.`;

  return (
    <section
      aria-label="Learning overview metrics"
      className="grid grid-cols-1 gap-4 lg:grid-cols-12"
    >
      {/* Focal Hero Card: Streak + Circular Daily Progress Ring */}
      <Card className="relative overflow-hidden p-5 lg:col-span-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-accent-soft/65 to-transparent"
        />

        <div className="relative flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-streak/20 bg-streak-soft px-2.5 py-0.5 text-xs font-semibold text-streak">
              <FlameIcon className="h-3.5 w-3.5" />
              <span>
                {overallStreak.currentStreak}{" "}
                {overallStreak.currentStreak === 1 ? "day" : "days"} in a row
              </span>
            </div>

            <p className="mt-3 text-sm font-medium text-text-primary leading-snug">
              {momentumCopy}
            </p>
            <p className="mt-1 text-xs text-text-muted">
              {todayProgress.minutesToday > 0
                ? `${todayProgress.minutesToday} min studied today`
                : "Check off a habit or write a note to log today"}
            </p>
          </div>

          {/* Circular SVG Progress Ring */}
          <div
            className="relative flex h-16 w-16 shrink-0 items-center justify-center"
            aria-label={`Today's habits: ${todayProgress.done} of ${todayProgress.total} completed`}
          >
            <svg className="h-16 w-16 -rotate-90" viewBox="0 0 60 60">
              <circle
                cx="30"
                cy="30"
                r={RING_RADIUS}
                fill="none"
                stroke="var(--border)"
                strokeWidth="4.5"
              />
              <circle
                cx="30"
                cy="30"
                r={RING_RADIUS}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-500 ease-out"
              />
            </svg>
            <span className="absolute font-mono text-xs font-semibold tabular-nums text-text-primary">
              {todayProgress.done}/{todayProgress.total}
            </span>
          </div>
        </div>
      </Card>

      {/* Unified Editorial Metrics Rail (3 linked columns with hairline dividers) */}
      <Card className="grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-7">
        <Link
          href="/habits"
          className="group flex flex-col justify-between p-5 transition-colors hover:bg-surface-subtle/50 first:rounded-t-2xl sm:first:rounded-l-2xl sm:first:rounded-tr-none"
        >
          <div className="flex items-center justify-between text-xs font-medium text-text-muted">
            <span>Best Streak</span>
            <TrophyIcon className="h-4 w-4 text-warning transition-transform duration-150 group-hover:-translate-y-0.5" />
          </div>
          <div className="mt-3">
            <p className="font-serif text-3xl font-medium tracking-tight tabular-nums text-text-primary">
              {overallStreak.longestStreak}
              <span className="ml-1 font-sans text-xs font-normal text-text-muted">days</span>
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              {overallStreak.totalActiveDays} active days this year
            </p>
          </div>
        </Link>

        <Link
          href="/habits"
          className="group flex flex-col justify-between p-5 transition-colors hover:bg-surface-subtle/50"
        >
          <div className="flex items-center justify-between text-xs font-medium text-text-muted">
            <span>Study Time</span>
            <ClockIcon className="h-4 w-4 text-accent transition-transform duration-150 group-hover:-translate-y-0.5" />
          </div>
          <div className="mt-3">
            <p className="font-serif text-3xl font-medium tracking-tight tabular-nums text-text-primary">
              {Math.round(overallStreak.totalMinutes / 60)}
              <span className="ml-1 font-sans text-xs font-normal text-text-muted">hrs</span>
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              {todayProgress.minutesToday > 0
                ? `+${todayProgress.minutesToday} min logged today`
                : "Tracked across all habits"}
            </p>
          </div>
        </Link>

        <Link
          href="/notes"
          className="group flex flex-col justify-between p-5 transition-colors hover:bg-surface-subtle/50 last:rounded-b-2xl sm:last:rounded-r-2xl sm:last:rounded-bl-none"
        >
          <div className="flex items-center justify-between text-xs font-medium text-text-muted">
            <span>Knowledge Base</span>
            <BookOpenIcon className="h-4 w-4 text-text-secondary transition-transform duration-150 group-hover:-translate-y-0.5" />
          </div>
          <div className="mt-3">
            <p className="font-serif text-3xl font-medium tracking-tight tabular-nums text-text-primary">
              {notesSummary.total}
              <span className="ml-1 font-sans text-xs font-normal text-text-muted">notes</span>
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              {notesSummary.drafts > 0
                ? `${notesSummary.drafts} in draft · View all`
                : "Browse & search notes"}
            </p>
          </div>
        </Link>
      </Card>
    </section>
  );
}
