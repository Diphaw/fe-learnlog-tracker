import type { Habit, HabitLog, TargetFrequency } from "@/types/models";

export type HabitFilter = "ACTIVE" | "ALL" | "PAUSED";
export type HabitFrequencyType = TargetFrequency["type"];

export interface HabitFilterTab {
  id: HabitFilter;
  label: string;
}

export interface HabitFrequencyOption {
  id: HabitFrequencyType;
  label: string;
}

export interface HabitFormPayload {
  name: string;
  description: string | null;
  target_frequency: TargetFrequency;
  color: string;
  is_active: boolean;
}

export interface HabitFormModalProps {
  open: boolean;
  editingHabit: Habit | null;
  onClose: () => void;
  onSubmit: (payload: HabitFormPayload) => void;
}

export interface HabitCheckInPayload {
  duration_minutes: number | null;
  notes: string | null;
}

export interface HabitCheckInModalProps {
  open: boolean;
  habit: Habit | null;
  logDate: string;
  existingLog?: HabitLog;
  onClose: () => void;
  onSave: (payload: HabitCheckInPayload) => void;
  onRemove?: () => void;
}

export interface HabitCalendarProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  focusHabitId: string | null;
}
