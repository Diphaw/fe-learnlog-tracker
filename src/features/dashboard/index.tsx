"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useLearnLog } from "@/providers/learnlog-store";
import { buttonVariants } from "@/components/ui/button";
import { PlusIcon } from "@/components/ui/icons";
import { formatHumanDate } from "@/utils/date";
import { ContributionHeatmap } from "./components/contribution-heatmap";
import { RecentNotesCard } from "./components/recent-notes-card";
import { StreakStatsGrid } from "./components/streak-stats-grid";
import { TodayHabitsCard } from "./components/today-habits-card";
import { DASHBOARD_HEADER_DATE_FORMAT } from "./constants";

function getTimeGreeting(timezone: string, hydrated: boolean): string {
  if (!hydrated) return "Welcome back";
  try {
    const hourStr = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "numeric",
      hour12: false,
    }).format(new Date());
    const hour = Number.parseInt(hourStr, 10);
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  } catch {
    return "Welcome back";
  }
}

export function DashboardFeature() {
  const { user, todayKey, hydrated } = useLearnLog();
  const firstName = user.full_name.split(" ")[0] || "Learner";

  const greeting = useMemo(
    () => getTimeGreeting(user.timezone, hydrated),
    [hydrated, user.timezone]
  );

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <header className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-text-muted">
            {formatHumanDate(todayKey, DASHBOARD_HEADER_DATE_FORMAT)}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight text-text-primary sm:text-[34px] leading-tight">
            {greeting}, <span className="italic">{firstName}</span>
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/habits"
            className={buttonVariants({ variant: "outline", size: "md" })}
          >
            Habit Calendar
          </Link>
          <Link href="/notes/new" className={buttonVariants({ size: "md" })}>
            <PlusIcon className="h-4 w-4" />
            <span>New Note</span>
            <kbd className="ml-1 hidden rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] sm:inline">
              C
            </kbd>
          </Link>
        </div>
      </header>

      {/* Asymmetric Editorial Momentum & Metrics Strip */}
      <StreakStatsGrid />

      {/* Two-column primary workspace: Today's Habits + Pinned & Recent Notes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <TodayHabitsCard />
        </div>
        <div className="lg:col-span-6">
          <RecentNotesCard />
        </div>
      </div>

      {/* 365-day Contribution Heatmap */}
      <ContributionHeatmap />
    </div>
  );
}

export type {
  HeatmapLevel,
  HeatmapMonthLabel,
  HeatmapWeek,
  StatCardItem,
  TodayProgressSummary,
} from "./types";
