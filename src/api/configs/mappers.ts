import type { BackendHeatmapDayDto } from "@/api/domains/dashboard/types";
import type {
  HabitDto,
  HabitFrequencyDto,
  HabitLogDto,
} from "@/api/domains/habits/types";
import type { NoteDto } from "@/api/domains/notes/types";
import type { TagDto } from "@/api/domains/tags/types";
import type { UserProfileDto } from "@/api/domains/users/types";
import type {
  DayOfWeek,
  Habit,
  HabitLog,
  HeatmapDay,
  Note,
  Tag,
  TargetFrequency,
  User,
} from "@/types/models";

export function mapUserDto(dto: UserProfileDto): User {
  return {
    id: dto.id,
    email: dto.email,
    full_name: dto.name,
    timezone: dto.timezone,
    created_at: dto.createdAt,
    updated_at: dto.updatedAt,
  };
}

export function mapTagDto(dto: TagDto, userId = ""): Tag {
  return {
    id: dto.id,
    user_id: userId,
    name: dto.name,
    slug: dto.slug,
    color: dto.color,
  };
}

export function mapNoteDto(dto: NoteDto, userId = ""): Note {
  return {
    id: dto.id,
    user_id: userId,
    title: dto.title,
    content: dto.content,
    summary: dto.summary,
    source_url: dto.sourceUrl,
    is_pinned: dto.isPinned,
    status: dto.status,
    tag_ids: dto.tags.map((tag) => tag.id),
    created_at: dto.createdAt,
    updated_at: dto.updatedAt,
  };
}

export function mapFrequencyFromDto(freq: HabitFrequencyDto): TargetFrequency {
  if (freq.type === "WEEKLY") {
    return {
      type: "WEEKLY_DAYS",
      days: freq.daysOfWeek.filter(
        (d): d is DayOfWeek => Number.isInteger(d) && d >= 0 && d <= 6
      ),
    };
  }
  return { type: "DAILY" };
}

export function mapFrequencyToDto(freq: TargetFrequency): HabitFrequencyDto {
  if (freq.type === "WEEKLY_DAYS") {
    return {
      type: "WEEKLY",
      daysOfWeek: [...freq.days],
    };
  }
  return { type: "DAILY" };
}

export function mapHabitDto(dto: HabitDto, userId = ""): Habit {
  return {
    id: dto.id,
    user_id: userId,
    name: dto.name,
    description: dto.description,
    target_frequency: mapFrequencyFromDto(dto.targetFrequency),
    color: dto.color,
    is_active: dto.isActive,
    created_at: dto.createdAt,
    updated_at: dto.updatedAt,
  };
}

export function mapHabitLogDto(dto: HabitLogDto, userId = ""): HabitLog {
  return {
    id: dto.id,
    habit_id: dto.habitId,
    user_id: userId,
    log_date: dto.logDate,
    duration_minutes: dto.durationMinutes,
    notes: dto.notes,
    created_at: dto.createdAt,
  };
}

export function mapHeatmapDays(
  days: BackendHeatmapDayDto[],
  habitLogs: HabitLog[]
): HeatmapDay[] {
  const minutesByDate = new Map<string, number>();
  for (const log of habitLogs) {
    if (log.duration_minutes) {
      minutesByDate.set(
        log.log_date,
        (minutesByDate.get(log.log_date) ?? 0) + log.duration_minutes
      );
    }
  }

  return days.map((day) => ({
    date: day.date,
    count: day.count,
    habitCount: day.habitLogsCount,
    noteCount: day.notesCount,
    minutes: minutesByDate.get(day.date) ?? 0,
    level: day.level,
  }));
}
