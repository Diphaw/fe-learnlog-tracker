"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import {
  mapFrequencyToDto,
  mapHabitDto,
  mapHabitLogDto,
  mapHeatmapDays,
  mapNoteDto,
  mapTagDto,
  mapUserDto,
} from "@/api/configs/mappers";
import { authKeys, useLogout } from "@/api/domains/auth/query";
import {
  dashboardKeys,
  useGetDashboardHeatmap,
  useGetDashboardOverview,
} from "@/api/domains/dashboard/query";
import {
  habitKeys,
  useCheckInHabit,
  useCreateHabit,
  useDeleteHabit,
  useGetHabitList,
  useUncheckInHabit,
  useUpdateHabit,
} from "@/api/domains/habits/query";
import { habitService } from "@/api/domains/habits/service";
import type { HabitSummaryDto } from "@/api/domains/habits/types";
import {
  noteKeys,
  useCreateNote,
  useDeleteNote,
  useGetNoteList,
  useToggleNotePin,
  useUpdateNote,
} from "@/api/domains/notes/query";
import { tagKeys, useCreateTag, useGetTagList } from "@/api/domains/tags/query";
import {
  userKeys,
  useGetUserMe,
  useUpdateProfile,
} from "@/api/domains/users/query";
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
import { getErrorMessage } from "@/utils/error";
import { getTodayKey } from "@/utils/date";
import { pickTagColor, slugify } from "@/utils/slug";
import {
  clearAuthTokens,
  getRefreshToken,
  hasAuthSession,
  subscribeAuthSession,
} from "@/utils/token";

const SERVER_TODAY_KEY = "2026-12-10";

const FALLBACK_USER: User = {
  id: "",
  email: "",
  full_name: "",
  timezone: "Asia/Jakarta",
  created_at: "",
  updated_at: "",
};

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
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  authError: string | null;
  retryAuth: () => void;
  isLoadingData: boolean;
  todayKey: string;
  user: User;
  tags: Tag[];
  notes: Note[];
  habits: Habit[];
  habitLogs: HabitLog[];
  heatmapDays: HeatmapDay[];
  overallStreak: StreakStats;

  updateProfile: (
    patch: Partial<Pick<User, "full_name" | "timezone">>
  ) => Promise<User>;
  ensureTag: (name: string) => Promise<Tag>;

  createNote: (input: CreateNoteInput) => Promise<Note>;
  updateNote: (id: string, input: UpdateNoteInput) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  togglePinNote: (id: string) => Promise<void>;
  setNoteStatus: (id: string, status: NoteStatus) => Promise<void>;

  createHabit: (input: CreateHabitInput) => Promise<Habit>;
  updateHabit: (id: string, input: UpdateHabitInput) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabitActive: (id: string) => Promise<void>;

  upsertHabitLog: (input: CheckInHabitInput) => Promise<HabitLog>;
  removeHabitLog: (habitId: string, logDate: string) => Promise<void>;
  toggleHabitCheckIn: (habitId: string, logDate?: string) => Promise<boolean>;
  getHabitLogForDate: (habitId: string, logDate: string) => HabitLog | undefined;
  getHabitStats: (
    habitId: string
  ) => StreakStats & { completionRate30d: number };

  signOut: () => Promise<void>;
}

const LearnLogStoreContext = createContext<LearnLogStoreContextValue | null>(
  null
);

export function LearnLogStoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );

  const hasSession = useSyncExternalStore(
    subscribeAuthSession,
    hasAuthSession,
    () => false
  );
  const shouldFetchWorkspace = hydrated && hasSession;

  const userQuery = useGetUserMe({
    enabled: shouldFetchWorkspace,
  });

  const user = useMemo<User>(
    () =>
      userQuery.data?.data
        ? mapUserDto(userQuery.data.data)
        : FALLBACK_USER,
    [userQuery.data]
  );

  const userId = user.id;
  const workspaceReady = shouldFetchWorkspace && Boolean(userQuery.data?.data);

  const tagsQuery = useGetTagList(undefined, {
    enabled: workspaceReady,
  });

  const notesQuery = useGetNoteList(
    { params: { page: 1, limit: 100 } },
    { enabled: workspaceReady }
  );

  const habitsQuery = useGetHabitList(undefined, {
    enabled: workspaceReady,
  });

  const overviewQuery = useGetDashboardOverview({
    enabled: workspaceReady,
  });

  const heatmapQuery = useGetDashboardHeatmap(
    { params: { days: 365 } },
    { enabled: workspaceReady }
  );

  const habitSummaries = useMemo<HabitSummaryDto[]>(
    () => habitsQuery.data?.data ?? [],
    [habitsQuery.data]
  );

  const habitSummaryMap = useMemo(
    () => new Map(habitSummaries.map((h) => [h.id, h])),
    [habitSummaries]
  );

  const habitLogsQueries = useQueries({
    queries: habitSummaries.map((habit) => ({
      queryKey: habitKeys.logs(habit.id),
      queryFn: () => habitService.getHabitLogs({ path: { id: habit.id } }),
      enabled: workspaceReady,
    })),
  });

  const tags = useMemo<Tag[]>(
    () => (tagsQuery.data?.data ?? []).map((dto) => mapTagDto(dto, userId)),
    [tagsQuery.data, userId]
  );

  const notes = useMemo<Note[]>(
    () => (notesQuery.data?.data ?? []).map((dto) => mapNoteDto(dto, userId)),
    [notesQuery.data, userId]
  );

  const habits = useMemo<Habit[]>(
    () => habitSummaries.map((dto) => mapHabitDto(dto, userId)),
    [habitSummaries, userId]
  );

  const habitLogs = useMemo<HabitLog[]>(() => {
    const map = new Map<string, HabitLog>();

    // Seed from summary todayLog immediately while per-habit log queries load
    for (const summary of habitSummaries) {
      if (summary.todayLog) {
        const mapped = mapHabitLogDto(summary.todayLog, userId);
        map.set(`${mapped.habit_id}:${mapped.log_date}`, mapped);
      }
    }

    for (const q of habitLogsQueries) {
      for (const dto of q.data?.data ?? []) {
        const mapped = mapHabitLogDto(dto, userId);
        map.set(`${mapped.habit_id}:${mapped.log_date}`, mapped);
      }
    }

    return Array.from(map.values());
  }, [habitLogsQueries, habitSummaries, userId]);

  const todayKey = useMemo(() => {
    const serverToday = overviewQuery.data?.data?.todayDate;
    if (serverToday) return serverToday;
    return hydrated ? getTodayKey(user.timezone) : SERVER_TODAY_KEY;
  }, [hydrated, overviewQuery.data?.data?.todayDate, user.timezone]);

  const heatmapDays = useMemo<HeatmapDay[]>(() => {
    const rawDays = heatmapQuery.data?.data?.days ?? [];
    return mapHeatmapDays(rawDays, habitLogs);
  }, [habitLogs, heatmapQuery.data?.data?.days]);

  const overallStreak = useMemo<StreakStats>(() => {
    const overviewStats = overviewQuery.data?.data?.stats;
    const heatmapData = heatmapQuery.data?.data;
    const totalActiveDays = heatmapDays.filter((d) => d.count > 0).length;
    const totalMinutes = habitLogs.reduce(
      (sum, log) => sum + (log.duration_minutes ?? 0),
      0
    );

    return {
      currentStreak:
        overviewStats?.currentStreak ?? heatmapData?.currentStreak ?? 0,
      longestStreak:
        overviewStats?.longestStreak ?? heatmapData?.longestStreak ?? 0,
      totalActiveDays,
      totalMinutes,
    };
  }, [
    habitLogs,
    heatmapDays,
    heatmapQuery.data?.data,
    overviewQuery.data?.data?.stats,
  ]);

  // Mutations
  const updateProfileMutation = useUpdateProfile();
  const createTagMutation = useCreateTag();
  const createNoteMutation = useCreateNote();
  const updateNoteMutation = useUpdateNote();
  const deleteNoteMutation = useDeleteNote();
  const toggleNotePinMutation = useToggleNotePin();
  const createHabitMutation = useCreateHabit();
  const updateHabitMutation = useUpdateHabit();
  const deleteHabitMutation = useDeleteHabit();
  const checkInHabitMutation = useCheckInHabit();
  const uncheckInHabitMutation = useUncheckInHabit();
  const logoutMutation = useLogout();

  const invalidateDashboard = useCallback(
    () => queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
    [queryClient]
  );

  const updateProfile = useCallback(
    async (
      patch: Partial<Pick<User, "full_name" | "timezone">>
    ): Promise<User> => {
      const body: { name?: string; timezone?: string } = {};
      if (patch.full_name !== undefined) body.name = patch.full_name.trim();
      if (patch.timezone !== undefined) body.timezone = patch.timezone;

      const res = await updateProfileMutation.mutateAsync({ body });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: userKeys.me }),
        queryClient.invalidateQueries({ queryKey: authKeys.me }),
        invalidateDashboard(),
      ]);
      return mapUserDto(res.data);
    },
    [invalidateDashboard, queryClient, updateProfileMutation]
  );

  const ensureTag = useCallback(
    async (rawName: string): Promise<Tag> => {
      const cleanName = rawName.trim().toLowerCase();
      const slug = slugify(cleanName);
      const existing = tags.find(
        (t) => t.slug === slug || t.name.toLowerCase() === cleanName
      );
      if (existing) return existing;

      const res = await createTagMutation.mutateAsync({
        body: {
          name: cleanName,
          color: pickTagColor(cleanName),
        },
      });
      await queryClient.invalidateQueries({ queryKey: tagKeys.all });
      return mapTagDto(res.data, userId);
    },
    [createTagMutation, queryClient, tags, userId]
  );

  const resolveTagNames = useCallback(
    (tagIds: string[]): string[] => {
      const tagMap = new Map(tags.map((t) => [t.id, t.name]));
      return Array.from(
        new Set(
          tagIds
            .map((id) => tagMap.get(id))
            .filter((name): name is string => Boolean(name))
        )
      );
    },
    [tags]
  );

  const createNote = useCallback(
    async (input: CreateNoteInput): Promise<Note> => {
      const res = await createNoteMutation.mutateAsync({
        body: {
          title: input.title.trim() || "Untitled Note",
          content: input.content,
          summary: input.summary?.trim() ? input.summary.trim() : null,
          sourceUrl: input.source_url?.trim() ? input.source_url.trim() : null,
          isPinned: Boolean(input.is_pinned),
          status: input.status ?? "PUBLISHED",
          tags: resolveTagNames(input.tag_ids),
        },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: noteKeys.all }),
        queryClient.invalidateQueries({ queryKey: tagKeys.all }),
        invalidateDashboard(),
      ]);
      return mapNoteDto(res.data, userId);
    },
    [
      createNoteMutation,
      invalidateDashboard,
      queryClient,
      resolveTagNames,
      userId,
    ]
  );

  const updateNote = useCallback(
    async (id: string, input: UpdateNoteInput): Promise<void> => {
      const body: Record<string, unknown> = {};
      if (input.title !== undefined) body.title = input.title.trim();
      if (input.content !== undefined) body.content = input.content;
      if (input.summary !== undefined) {
        body.summary = input.summary?.trim() ? input.summary.trim() : null;
      }
      if (input.source_url !== undefined) {
        body.sourceUrl = input.source_url?.trim()
          ? input.source_url.trim()
          : null;
      }
      if (input.is_pinned !== undefined) body.isPinned = input.is_pinned;
      if (input.status !== undefined) body.status = input.status;
      if (input.tag_ids !== undefined) {
        body.tags = resolveTagNames(input.tag_ids);
      }

      await updateNoteMutation.mutateAsync({ path: { id }, body });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: noteKeys.all }),
        queryClient.invalidateQueries({ queryKey: tagKeys.all }),
        invalidateDashboard(),
      ]);
    },
    [invalidateDashboard, queryClient, resolveTagNames, updateNoteMutation]
  );

  const deleteNote = useCallback(
    async (id: string): Promise<void> => {
      await deleteNoteMutation.mutateAsync({ path: { id } });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: noteKeys.all }),
        invalidateDashboard(),
      ]);
    },
    [deleteNoteMutation, invalidateDashboard, queryClient]
  );

  const togglePinNote = useCallback(
    async (id: string): Promise<void> => {
      await toggleNotePinMutation.mutateAsync({ path: { id }, body: {} });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: noteKeys.all }),
        invalidateDashboard(),
      ]);
    },
    [invalidateDashboard, queryClient, toggleNotePinMutation]
  );

  const setNoteStatus = useCallback(
    async (id: string, status: NoteStatus): Promise<void> => {
      await updateNoteMutation.mutateAsync({
        path: { id },
        body: { status },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: noteKeys.all }),
        invalidateDashboard(),
      ]);
    },
    [invalidateDashboard, queryClient, updateNoteMutation]
  );

  const createHabit = useCallback(
    async (input: CreateHabitInput): Promise<Habit> => {
      const res = await createHabitMutation.mutateAsync({
        body: {
          name: input.name.trim(),
          description: input.description?.trim()
            ? input.description.trim()
            : null,
          targetFrequency: mapFrequencyToDto(input.target_frequency),
          color: input.color,
          isActive: input.is_active ?? true,
        },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: habitKeys.all }),
        invalidateDashboard(),
      ]);
      return mapHabitDto(res.data, userId);
    },
    [createHabitMutation, invalidateDashboard, queryClient, userId]
  );

  const updateHabit = useCallback(
    async (id: string, input: UpdateHabitInput): Promise<void> => {
      const body: Record<string, unknown> = {};
      if (input.name !== undefined) body.name = input.name.trim();
      if (input.description !== undefined) {
        body.description = input.description?.trim()
          ? input.description.trim()
          : null;
      }
      if (input.target_frequency !== undefined) {
        body.targetFrequency = mapFrequencyToDto(input.target_frequency);
      }
      if (input.color !== undefined) body.color = input.color;
      if (input.is_active !== undefined) body.isActive = input.is_active;

      await updateHabitMutation.mutateAsync({ path: { id }, body });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: habitKeys.all }),
        invalidateDashboard(),
      ]);
    },
    [invalidateDashboard, queryClient, updateHabitMutation]
  );

  const deleteHabit = useCallback(
    async (id: string): Promise<void> => {
      await deleteHabitMutation.mutateAsync({ path: { id } });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: habitKeys.all }),
        queryClient.invalidateQueries({ queryKey: habitKeys.allLogs }),
        invalidateDashboard(),
      ]);
    },
    [deleteHabitMutation, invalidateDashboard, queryClient]
  );

  const toggleHabitActive = useCallback(
    async (id: string): Promise<void> => {
      const current = habits.find((h) => h.id === id);
      if (!current) return;
      await updateHabitMutation.mutateAsync({
        path: { id },
        body: { isActive: !current.is_active },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: habitKeys.all }),
        invalidateDashboard(),
      ]);
    },
    [habits, invalidateDashboard, queryClient, updateHabitMutation]
  );

  const upsertHabitLog = useCallback(
    async (input: CheckInHabitInput): Promise<HabitLog> => {
      const dateKey = input.log_date ?? todayKey;
      const res = await checkInHabitMutation.mutateAsync({
        path: { id: input.habit_id },
        body: {
          logDate: dateKey,
          durationMinutes: input.duration_minutes ?? null,
          notes: input.notes?.trim() ? input.notes.trim() : null,
        },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: habitKeys.all }),
        queryClient.invalidateQueries({
          queryKey: habitKeys.logs(input.habit_id),
        }),
        invalidateDashboard(),
      ]);
      return mapHabitLogDto(res.data, userId);
    },
    [checkInHabitMutation, invalidateDashboard, queryClient, todayKey, userId]
  );

  const removeHabitLog = useCallback(
    async (habitId: string, logDate: string): Promise<void> => {
      await uncheckInHabitMutation.mutateAsync({
        path: { id: habitId, logDate },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: habitKeys.all }),
        queryClient.invalidateQueries({ queryKey: habitKeys.logs(habitId) }),
        invalidateDashboard(),
      ]);
    },
    [invalidateDashboard, queryClient, uncheckInHabitMutation]
  );

  const toggleHabitCheckIn = useCallback(
    async (habitId: string, logDate?: string): Promise<boolean> => {
      const dateKey = logDate ?? todayKey;
      const exists = habitLogs.some(
        (l) => l.habit_id === habitId && l.log_date === dateKey
      );
      if (exists) {
        await removeHabitLog(habitId, dateKey);
        return false;
      }
      await upsertHabitLog({ habit_id: habitId, log_date: dateKey });
      return true;
    },
    [habitLogs, removeHabitLog, todayKey, upsertHabitLog]
  );

  const getHabitLogForDate = useCallback(
    (habitId: string, logDate: string) =>
      habitLogs.find((l) => l.habit_id === habitId && l.log_date === logDate),
    [habitLogs]
  );

  const getHabitStats = useCallback(
    (habitId: string) => {
      const summary = habitSummaryMap.get(habitId);
      const logs = habitLogs.filter((l) => l.habit_id === habitId);
      const dates = new Set(logs.map((l) => l.log_date));
      const totalMinutes = logs.reduce(
        (acc, l) => acc + (l.duration_minutes ?? 0),
        0
      );

      let hitsLast30 = 0;
      const todayMs = new Date(`${todayKey}T12:00:00Z`).getTime();
      for (const date of dates) {
        const ms = new Date(`${date}T12:00:00Z`).getTime();
        const diffDays = Math.round((todayMs - ms) / 86400000);
        if (diffDays >= 0 && diffDays < 30) hitsLast30 += 1;
      }
      const completionRate30d = Math.min(
        100,
        Math.round((hitsLast30 / 30) * 100)
      );

      return {
        currentStreak: summary?.currentStreak ?? 0,
        longestStreak: summary?.longestStreak ?? 0,
        totalActiveDays: summary?.totalLogs ?? dates.size,
        totalMinutes,
        completionRate30d,
      };
    },
    [habitLogs, habitSummaryMap, todayKey]
  );

  const signOut = useCallback(async () => {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        await logoutMutation.mutateAsync({ body: { refreshToken } });
      } catch {
        // Proceed with client-side cleanup even if remote revoke fails
      }
    }
    clearAuthTokens();
    queryClient.clear();
    router.replace("/login");
  }, [logoutMutation, queryClient, router]);

  const isAuthenticated = hasSession && Boolean(userQuery.data?.data);
  const isAuthLoading =
    !hydrated || (shouldFetchWorkspace && userQuery.isPending);
  const authError =
    shouldFetchWorkspace && userQuery.isError
      ? getErrorMessage(userQuery.error, "Unable to connect to the LearnLog API.")
      : null;
  const retryAuth = useCallback(() => {
    void userQuery.refetch();
  }, [userQuery]);
  const isLoadingData =
    isAuthLoading ||
    (workspaceReady &&
      (tagsQuery.isPending ||
        notesQuery.isPending ||
        habitsQuery.isPending));

  const value = useMemo<LearnLogStoreContextValue>(
    () => ({
      hydrated,
      isAuthenticated,
      isAuthLoading,
      authError,
      retryAuth,
      isLoadingData,
      todayKey,
      user,
      tags,
      notes,
      habits,
      habitLogs,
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
      signOut,
    }),
    [
      authError,
      createHabit,
      createNote,
      deleteHabit,
      deleteNote,
      ensureTag,
      getHabitLogForDate,
      getHabitStats,
      habitLogs,
      habits,
      heatmapDays,
      hydrated,
      isAuthenticated,
      isAuthLoading,
      isLoadingData,
      notes,
      overallStreak,
      removeHabitLog,
      retryAuth,
      setNoteStatus,
      signOut,
      tags,
      todayKey,
      toggleHabitActive,
      toggleHabitCheckIn,
      togglePinNote,
      updateHabit,
      updateNote,
      updateProfile,
      upsertHabitLog,
      user,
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
