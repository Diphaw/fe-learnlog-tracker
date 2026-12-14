"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type {
  Habit,
  HabitLog,
  HeatmapDay,
  Note,
  NoteStatus,
  StreakStats,
  Tag,
  TargetFrequency,
  User,
} from "@/types/models";
import {
  buildHeatmapDays,
  computeStreakStats,
  formatDateKeyInTimezone,
  getTodayKey,
} from "@/utils/date";
import { createSeedDataset, type SeedDataset } from "@/utils/mock-data";
import { pickTagColor, slugify } from "@/utils/slug";

const STORAGE_KEY = "learnlog:store:v1";
const SERVER_TODAY_KEY = "2026-12-10";
const SERVER_SNAPSHOT: SeedDataset = createSeedDataset(SERVER_TODAY_KEY);

const storeListeners = new Set<() => void>();
let clientSnapshot: SeedDataset | null = null;

function ensureClientSnapshot(): SeedDataset {
  if (clientSnapshot) return clientSnapshot;
  const liveToday = getTodayKey("Asia/Jakarta");
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SeedDataset;
      if (parsed && parsed.user && Array.isArray(parsed.notes) && Array.isArray(parsed.habits)) {
        clientSnapshot = parsed;
        return clientSnapshot;
      }
    }
  } catch {
    // Fallback to seed data
  }
  clientSnapshot = createSeedDataset(liveToday);
  return clientSnapshot;
}

function updateStore(updater: (prev: SeedDataset) => SeedDataset) {
  const current = ensureClientSnapshot();
  const next = updater(current);
  clientSnapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  storeListeners.forEach((listener) => listener());
}

function subscribeStore(listener: () => void) {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}

function subscribeHydration() {
  return () => {};
}

export interface CreateNoteInput {
  title: string;
  content: string;
  summary?: string | null;
  source_url?: string | null;
  is_pinned?: boolean;
  status?: NoteStatus;
  tag_ids: string[];
}

export interface UpdateNoteInput {
  title?: string;
  content?: string;
  summary?: string | null;
  source_url?: string | null;
  is_pinned?: boolean;
  status?: NoteStatus;
  tag_ids?: string[];
}

export interface CreateHabitInput {
  name: string;
  description?: string | null;
  target_frequency: TargetFrequency;
  color: string;
  is_active?: boolean;
}

export interface UpdateHabitInput {
  name?: string;
  description?: string | null;
  target_frequency?: TargetFrequency;
  color?: string;
  is_active?: boolean;
}

export interface CheckInHabitInput {
  habit_id: string;
  log_date?: string;
  duration_minutes?: number | null;
  notes?: string | null;
}

interface LearnLogStoreContextValue {
  hydrated: boolean;
  todayKey: string;
  user: User;
  tags: Tag[];
  notes: Note[];
  habits: Habit[];
  habitLogs: HabitLog[];
  heatmapDays: HeatmapDay[];
  overallStreak: StreakStats;

  updateProfile: (patch: Partial<Pick<User, "full_name" | "email" | "timezone">>) => void;
  ensureTag: (name: string) => Tag;

  createNote: (input: CreateNoteInput) => Note;
  updateNote: (id: string, input: UpdateNoteInput) => void;
  deleteNote: (id: string) => void;
  togglePinNote: (id: string) => void;
  setNoteStatus: (id: string, status: NoteStatus) => void;

  createHabit: (input: CreateHabitInput) => Habit;
  updateHabit: (id: string, input: UpdateHabitInput) => void;
  deleteHabit: (id: string) => void;
  toggleHabitActive: (id: string) => void;

  upsertHabitLog: (input: CheckInHabitInput) => HabitLog;
  removeHabitLog: (habitId: string, logDate: string) => void;
  toggleHabitCheckIn: (habitId: string, logDate?: string) => boolean;
  getHabitLogForDate: (habitId: string, logDate: string) => HabitLog | undefined;
  getHabitStats: (habitId: string) => StreakStats & { completionRate30d: number };

  resetDemoData: () => void;
}

const LearnLogStoreContext = createContext<LearnLogStoreContextValue | null>(null);

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function LearnLogStoreProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );

  const data = useSyncExternalStore(
    subscribeStore,
    ensureClientSnapshot,
    () => SERVER_SNAPSHOT
  );

  const todayKey = useMemo(
    () => (hydrated ? getTodayKey(data.user.timezone) : SERVER_TODAY_KEY),
    [data.user.timezone, hydrated]
  );

  const updateProfile = useCallback(
    (patch: Partial<Pick<User, "full_name" | "email" | "timezone">>) => {
      updateStore((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          ...patch,
          updated_at: new Date().toISOString(),
        },
      }));
    },
    []
  );

  const ensureTag = useCallback(
    (rawName: string): Tag => {
      const cleanName = rawName.trim().toLowerCase();
      const slug = slugify(cleanName);
      const existing = data.tags.find(
        (t) => t.slug === slug || t.name.toLowerCase() === cleanName
      );
      if (existing) return existing;

      const created: Tag = {
        id: generateId("tag"),
        user_id: data.user.id,
        name: cleanName,
        slug: slug || generateId("slug"),
        color: pickTagColor(cleanName),
      };

      updateStore((prev) => ({
        ...prev,
        tags: [...prev.tags, created],
      }));
      return created;
    },
    [data.tags, data.user.id]
  );

  const createNote = useCallback(
    (input: CreateNoteInput): Note => {
      const nowIso = new Date().toISOString();
      const created: Note = {
        id: generateId("note"),
        user_id: data.user.id,
        title: input.title.trim() || "Untitled Note",
        content: input.content,
        summary: input.summary?.trim() ? input.summary.trim() : null,
        source_url: input.source_url?.trim() ? input.source_url.trim() : null,
        is_pinned: Boolean(input.is_pinned),
        status: input.status ?? "PUBLISHED",
        tag_ids: Array.from(new Set(input.tag_ids)),
        created_at: nowIso,
        updated_at: nowIso,
      };
      updateStore((prev) => ({
        ...prev,
        notes: [created, ...prev.notes],
      }));
      return created;
    },
    [data.user.id]
  );

  const updateNote = useCallback((id: string, input: UpdateNoteInput) => {
    updateStore((prev) => ({
      ...prev,
      notes: prev.notes.map((note) =>
        note.id === id
          ? {
              ...note,
              ...input,
              summary:
                input.summary !== undefined
                  ? input.summary?.trim() || null
                  : note.summary,
              source_url:
                input.source_url !== undefined
                  ? input.source_url?.trim() || null
                  : note.source_url,
              tag_ids: input.tag_ids ? Array.from(new Set(input.tag_ids)) : note.tag_ids,
              updated_at: new Date().toISOString(),
            }
          : note
      ),
    }));
  }, []);

  const deleteNote = useCallback((id: string) => {
    updateStore((prev) => ({
      ...prev,
      notes: prev.notes.filter((note) => note.id !== id),
    }));
  }, []);

  const togglePinNote = useCallback((id: string) => {
    updateStore((prev) => ({
      ...prev,
      notes: prev.notes.map((note) =>
        note.id === id
          ? { ...note, is_pinned: !note.is_pinned, updated_at: new Date().toISOString() }
          : note
      ),
    }));
  }, []);

  const setNoteStatus = useCallback((id: string, status: NoteStatus) => {
    updateStore((prev) => ({
      ...prev,
      notes: prev.notes.map((note) =>
        note.id === id
          ? { ...note, status, updated_at: new Date().toISOString() }
          : note
      ),
    }));
  }, []);

  const createHabit = useCallback(
    (input: CreateHabitInput): Habit => {
      const nowIso = new Date().toISOString();
      const created: Habit = {
        id: generateId("hab"),
        user_id: data.user.id,
        name: input.name.trim(),
        description: input.description?.trim() ? input.description.trim() : null,
        target_frequency: input.target_frequency,
        color: input.color,
        is_active: input.is_active ?? true,
        created_at: nowIso,
        updated_at: nowIso,
      };
      updateStore((prev) => ({
        ...prev,
        habits: [created, ...prev.habits],
      }));
      return created;
    },
    [data.user.id]
  );

  const updateHabit = useCallback((id: string, input: UpdateHabitInput) => {
    updateStore((prev) => ({
      ...prev,
      habits: prev.habits.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              ...input,
              description:
                input.description !== undefined
                  ? input.description?.trim() || null
                  : habit.description,
              updated_at: new Date().toISOString(),
            }
          : habit
      ),
    }));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    updateStore((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
      habitLogs: prev.habitLogs.filter((l) => l.habit_id !== id),
    }));
  }, []);

  const toggleHabitActive = useCallback((id: string) => {
    updateStore((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === id ? { ...h, is_active: !h.is_active, updated_at: new Date().toISOString() } : h
      ),
    }));
  }, []);

  const upsertHabitLog = useCallback(
    (input: CheckInHabitInput): HabitLog => {
      const dateKey = input.log_date ?? todayKey;
      const nowIso = new Date().toISOString();
      let result: HabitLog = {
        id: generateId("log"),
        habit_id: input.habit_id,
        user_id: data.user.id,
        log_date: dateKey,
        duration_minutes: input.duration_minutes ?? null,
        notes: input.notes?.trim() ? input.notes.trim() : null,
        created_at: nowIso,
      };

      updateStore((prev) => {
        const existingIndex = prev.habitLogs.findIndex(
          (l) => l.habit_id === input.habit_id && l.log_date === dateKey
        );
        if (existingIndex >= 0) {
          const updated: HabitLog = {
            ...prev.habitLogs[existingIndex],
            duration_minutes: input.duration_minutes ?? null,
            notes: input.notes?.trim() ? input.notes.trim() : null,
          };
          result = updated;
          const nextLogs = prev.habitLogs.slice();
          nextLogs[existingIndex] = updated;
          return { ...prev, habitLogs: nextLogs };
        }
        return { ...prev, habitLogs: [...prev.habitLogs, result] };
      });

      return result;
    },
    [data.user.id, todayKey]
  );

  const removeHabitLog = useCallback((habitId: string, logDate: string) => {
    updateStore((prev) => ({
      ...prev,
      habitLogs: prev.habitLogs.filter(
        (l) => !(l.habit_id === habitId && l.log_date === logDate)
      ),
    }));
  }, []);

  const toggleHabitCheckIn = useCallback(
    (habitId: string, logDate?: string): boolean => {
      const dateKey = logDate ?? todayKey;
      const exists = data.habitLogs.some(
        (l) => l.habit_id === habitId && l.log_date === dateKey
      );
      if (exists) {
        removeHabitLog(habitId, dateKey);
        return false;
      }
      upsertHabitLog({ habit_id: habitId, log_date: dateKey });
      return true;
    },
    [data.habitLogs, removeHabitLog, todayKey, upsertHabitLog]
  );

  const getHabitLogForDate = useCallback(
    (habitId: string, logDate: string) =>
      data.habitLogs.find((l) => l.habit_id === habitId && l.log_date === logDate),
    [data.habitLogs]
  );

  const getHabitStats = useCallback(
    (habitId: string) => {
      const logs = data.habitLogs.filter((l) => l.habit_id === habitId);
      const dates = new Set(logs.map((l) => l.log_date));
      const totalMinutes = logs.reduce((acc, l) => acc + (l.duration_minutes ?? 0), 0);
      const base = computeStreakStats(dates, todayKey, totalMinutes);

      let hitsLast30 = 0;
      const todayMs = new Date(`${todayKey}T12:00:00Z`).getTime();
      for (const date of dates) {
        const ms = new Date(`${date}T12:00:00Z`).getTime();
        const diffDays = Math.round((todayMs - ms) / 86400000);
        if (diffDays >= 0 && diffDays < 30) hitsLast30 += 1;
      }
      const completionRate30d = Math.min(100, Math.round((hitsLast30 / 30) * 100));

      return { ...base, completionRate30d };
    },
    [data.habitLogs, todayKey]
  );

  const heatmapDays = useMemo(
    () => buildHeatmapDays(data.habitLogs, data.notes, todayKey, data.user.timezone, 365),
    [data.habitLogs, data.notes, data.user.timezone, todayKey]
  );

  const overallStreak = useMemo(() => {
    const activeDates = new Set<string>();
    let totalMinutes = 0;
    for (const log of data.habitLogs) {
      activeDates.add(log.log_date);
      totalMinutes += log.duration_minutes ?? 0;
    }
    for (const note of data.notes) {
      activeDates.add(formatDateKeyInTimezone(new Date(note.created_at), data.user.timezone));
    }
    return computeStreakStats(activeDates, todayKey, totalMinutes);
  }, [data.habitLogs, data.notes, data.user.timezone, todayKey]);

  const resetDemoData = useCallback(() => {
    updateStore((prev) => createSeedDataset(getTodayKey(prev.user.timezone)));
  }, []);

  const value = useMemo<LearnLogStoreContextValue>(
    () => ({
      hydrated,
      todayKey,
      user: data.user,
      tags: data.tags,
      notes: data.notes,
      habits: data.habits,
      habitLogs: data.habitLogs,
      heatmapDays,
      overallStreak,
      updateProfile,
      ensureTag,
      createNote,
      updateNote,
      deleteNote,
      togglePinNote,
      setNoteStatus,
      createHabit,
      updateHabit,
      deleteHabit,
      toggleHabitActive,
      upsertHabitLog,
      removeHabitLog,
      toggleHabitCheckIn,
      getHabitLogForDate,
      getHabitStats,
      resetDemoData,
    }),
    [
      createHabit,
      createNote,
      data.habitLogs,
      data.habits,
      data.notes,
      data.tags,
      data.user,
      deleteHabit,
      deleteNote,
      ensureTag,
      getHabitLogForDate,
      getHabitStats,
      heatmapDays,
      hydrated,
      overallStreak,
      removeHabitLog,
      resetDemoData,
      setNoteStatus,
      todayKey,
      toggleHabitActive,
      toggleHabitCheckIn,
      togglePinNote,
      updateHabit,
      updateNote,
      updateProfile,
      upsertHabitLog,
    ]
  );

  return (
    <LearnLogStoreContext.Provider value={value}>
      {children}
    </LearnLogStoreContext.Provider>
  );
}

export function useLearnLog(): LearnLogStoreContextValue {
  const ctx = useContext(LearnLogStoreContext);
  if (!ctx) {
    throw new Error("useLearnLog must be used inside LearnLogStoreProvider");
  }
  return ctx;
}
