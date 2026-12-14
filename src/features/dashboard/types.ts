import type { ComponentType } from "react";
import type { HeatmapDay } from "@/types/models";

export type HeatmapLevel = HeatmapDay["level"];

export type HeatmapWeek = Array<HeatmapDay | null>;

export interface HeatmapMonthLabel {
  col: number;
  label: string;
}

export interface StatCardItem {
  label: string;
  value: string;
  subtext: string;
  icon: ComponentType<{ className?: string }>;
  iconClass: string;
}

export interface TodayProgressSummary {
  total: number;
  done: number;
  minutesToday: number;
}
