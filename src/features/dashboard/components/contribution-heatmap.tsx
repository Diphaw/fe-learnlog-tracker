"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLearnLog } from "@/providers/learnlog-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { HeatmapDay } from "@/types/models";
import { formatHumanDate, getDayOfWeekFromKey } from "@/utils/date";
import { cn } from "@/utils/cn";
import {
  HEATMAP_CELL_STEP_PX,
  HEATMAP_LEVEL_COLORS,
  HEATMAP_LEVELS,
  HEATMAP_MIN_MONTH_GAP_COLS,
  HEATMAP_MONTH_NAMES,
  HEATMAP_WEEKDAY_LABELS,
} from "../constants";
import type { HeatmapMonthLabel, HeatmapWeek } from "../types";

export function ContributionHeatmap() {
  const { heatmapDays, todayKey, user } = useLearnLog();
  const [selectedDay, setSelectedDay] = useState<HeatmapDay | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Scroll to the latest weeks (right edge) on small screens so today is immediately visible
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [heatmapDays.length]);

  const { weeks, monthLabels, totalContributions } = useMemo(() => {
    const total = heatmapDays.reduce((acc, day) => acc + day.count, 0);
    if (heatmapDays.length === 0) {
      return {
        weeks: [] as HeatmapWeek[],
        monthLabels: [] as HeatmapMonthLabel[],
        totalContributions: 0,
      };
    }

    const firstDow = getDayOfWeekFromKey(heatmapDays[0].date);
    const padded: Array<HeatmapDay | null> = [
      ...Array.from({ length: firstDow }, () => null),
      ...heatmapDays,
    ];

    const groupedWeeks: HeatmapWeek[] = [];
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7);
      while (slice.length < 7) slice.push(null);
      groupedWeeks.push(slice);
    }

    const labels: HeatmapMonthLabel[] = [];
    let lastMonth = -1;
    groupedWeeks.forEach((week, colIndex) => {
      const firstReal = week.find((d): d is HeatmapDay => d !== null);
      if (!firstReal) return;
      const monthIdx = Number(firstReal.date.slice(5, 7)) - 1;
      if (monthIdx !== lastMonth) {
        if (
          labels.length === 0 ||
          colIndex - labels[labels.length - 1].col >= HEATMAP_MIN_MONTH_GAP_COLS
        ) {
          labels.push({ col: colIndex, label: HEATMAP_MONTH_NAMES[monthIdx] });
        }
        lastMonth = monthIdx;
      }
    });

    return { weeks: groupedWeeks, monthLabels: labels, totalContributions: total };
  }, [heatmapDays]);

  const activePreview =
    selectedDay ?? heatmapDays[heatmapDays.length - 1] ?? null;

  return (
    <Card>
      <CardHeader className="flex-wrap">
        <div>
          <CardTitle>Learning Contribution Heatmap</CardTitle>
          <CardDescription>
            {totalContributions.toLocaleString()} learning activities logged over the past 365 days
            {" · "}
            <span className="font-mono">{user.timezone}</span>
          </CardDescription>
        </div>

        {/* Live day inspector badge */}
        {activePreview && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-surface-subtle/70 px-3 py-1.5 text-xs">
            <span className="font-semibold text-text-primary">
              {formatHumanDate(activePreview.date)}
              {activePreview.date === todayKey && (
                <span className="ml-1.5 rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                  Today
                </span>
              )}
            </span>
            <span className="text-text-muted">·</span>
            <span className="text-text-secondary">
              {activePreview.count === 0
                ? "No activity"
                : `${activePreview.habitCount} habit${activePreview.habitCount === 1 ? "" : "s"}, ${activePreview.noteCount} note${activePreview.noteCount === 1 ? "" : "s"}`}
              {activePreview.minutes > 0 ? ` (${activePreview.minutes}m)` : ""}
            </span>
          </div>
        )}
      </CardHeader>

      <CardContent className="pt-4">
        <div ref={scrollContainerRef} className="overflow-x-auto pb-2">
          <div className="inline-block min-w-[740px]">
            {/* Month headers */}
            <div className="mb-1.5 flex pl-8 text-[11px] text-text-muted">
              <div className="relative h-4 w-full">
                {monthLabels.map((m) => (
                  <span
                    key={`${m.label}-${m.col}`}
                    className="absolute top-0"
                    style={{ left: `${m.col * HEATMAP_CELL_STEP_PX}px` }}
                  >
                    {m.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              {/* Day of week labels */}
              <div className="grid grid-rows-7 gap-[3px] pr-1 text-[10px] leading-[11px] text-text-muted">
                {HEATMAP_WEEKDAY_LABELS.map((day) => (
                  <span key={day.label} className={day.visible ? undefined : "opacity-0"}>
                    {day.label}
                  </span>
                ))}
              </div>

              {/* Heatmap columns */}
              <div
                className="flex gap-[3px]"
                role="grid"
                aria-label="365-day learning activity heatmap"
              >
                {weeks.map((week, weekIdx) => (
                  <div key={weekIdx} className="grid grid-rows-7 gap-[3px]" role="row">
                    {week.map((day, dayIdx) => {
                      if (!day) {
                        return <span key={dayIdx} className="h-[11px] w-[11px]" />;
                      }

                      const isToday = day.date === todayKey;
                      const isSelected = activePreview?.date === day.date;

                      return (
                        <button
                          key={day.date}
                          type="button"
                          onMouseEnter={() => setSelectedDay(day)}
                          onFocus={() => setSelectedDay(day)}
                          onClick={() => setSelectedDay(day)}
                          aria-label={`${formatHumanDate(day.date)}: ${day.count} activities`}
                          style={{ backgroundColor: HEATMAP_LEVEL_COLORS[day.level] }}
                          className={cn(
                            "h-[11px] w-[11px] rounded-[2px] transition-transform duration-100 hover:scale-125 focus:scale-125",
                            isToday && "ring-1 ring-accent ring-offset-1 ring-offset-surface",
                            isSelected && !isToday && "ring-1 ring-text-primary/60"
                          )}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Legend footer */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-text-muted">
          <span>Habits checked in &amp; notes created both increase your daily score.</span>
          <div className="flex items-center gap-1.5">
            <span>Less</span>
            {HEATMAP_LEVELS.map((level) => (
              <span
                key={level}
                className="h-[11px] w-[11px] rounded-[2px]"
                style={{ backgroundColor: HEATMAP_LEVEL_COLORS[level] }}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
