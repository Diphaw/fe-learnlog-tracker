"use client";

import { useMemo, useState } from "react";
import { useLearnLog } from "@/providers/learnlog-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { formatHumanDate } from "@/utils/date";
import {
  CALENDAR_WEEK_HEADER,
  DEFAULT_HABIT_FALLBACK_COLOR,
  MAX_CALENDAR_DOTS,
} from "../constants";
import type { HabitCalendarProps } from "../types";

function getMonthGrid(year: number, monthIndex: number) {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1, 12, 0, 0));
  const startDow = firstDay.getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0, 12, 0, 0)).getUTCDate();

  const cells: Array<string | null> = [];
  for (let i = 0; i < startDow; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    const mm = String(monthIndex + 1).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    cells.push(`${year}-${mm}-${dd}`);
  }
  return cells;
}

export function HabitCalendar({
  selectedDate,
  onSelectDate,
  focusHabitId,
}: HabitCalendarProps) {
  const { habits, habitLogs, todayKey } = useLearnLog();

  const [viewYear, setViewYear] = useState(() => Number(todayKey.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState(() => Number(todayKey.slice(5, 7)) - 1);

  const habitColorMap = useMemo(
    () => new Map(habits.map((h) => [h.id, h.color])),
    [habits]
  );

  const logsByDate = useMemo(() => {
    const map = new Map<string, typeof habitLogs>();
    for (const log of habitLogs) {
      if (focusHabitId && log.habit_id !== focusHabitId) continue;
      const list = map.get(log.log_date) ?? [];
      list.push(log);
      map.set(log.log_date, list);
    }
    return map;
  }, [focusHabitId, habitLogs]);

  const cells = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewMonth, viewYear]);

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(viewYear, viewMonth, 1, 12, 0, 0)));
  }, [viewMonth, viewYear]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const jumpToday = () => {
    setViewYear(Number(todayKey.slice(0, 4)));
    setViewMonth(Number(todayKey.slice(5, 7)) - 1);
    onSelectDate(todayKey);
  };

  return (
    <Card>
      <CardHeader className="flex-wrap">
        <div>
          <CardTitle>Check-in History Calendar</CardTitle>
          <CardDescription>
            Select any date to inspect or log habit check-ins
          </CardDescription>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={jumpToday} className="text-xs">
            Today
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={goPrevMonth}
            aria-label="Previous month"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </Button>
          <span className="min-w-[120px] text-center text-xs font-semibold text-text-primary">
            {monthLabel}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={goNextMonth}
            aria-label="Next month"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {CALENDAR_WEEK_HEADER.map((day) => (
            <div
              key={day}
              className="pb-1.5 text-[11px] font-medium uppercase tracking-wider text-text-muted"
            >
              {day}
            </div>
          ))}

          {cells.map((dateKey, idx) => {
            if (!dateKey) {
              return <div key={`empty-${idx}`} className="h-12" />;
            }

            const dayLogs = logsByDate.get(dateKey) ?? [];
            const isToday = dateKey === todayKey;
            const isSelected = dateKey === selectedDate;
            const isFuture = dateKey > todayKey;

            return (
              <button
                key={dateKey}
                type="button"
                disabled={isFuture}
                onClick={() => onSelectDate(dateKey)}
                aria-label={`${formatHumanDate(dateKey)}: ${dayLogs.length} habit check-ins`}
                className={cn(
                  "flex h-12 flex-col items-center justify-between rounded-lg border p-1.5 transition-colors",
                  isSelected
                    ? "border-accent bg-accent-soft/80 text-accent"
                    : isToday
                      ? "border-border-strong bg-surface-subtle text-text-primary"
                      : "border-border/70 bg-surface hover:border-border-strong hover:bg-surface-hover/50",
                  isFuture && "pointer-events-none opacity-35"
                )}
              >
                <span className="text-xs font-medium tabular-nums">
                  {Number(dateKey.slice(8, 10))}
                </span>

                {/* Colored habit dots */}
                <div className="flex items-center justify-center gap-0.5">
                  {dayLogs.slice(0, MAX_CALENDAR_DOTS).map((log) => (
                    <span
                      key={log.id}
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor:
                          habitColorMap.get(log.habit_id) ?? DEFAULT_HABIT_FALLBACK_COLOR,
                      }}
                    />
                  ))}
                  {dayLogs.length > MAX_CALENDAR_DOTS && (
                    <span className="font-mono text-[9px] text-text-muted">+</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
