import type { Habit, HabitLog, Note, Tag, User } from "@/types/models";
import { shiftDateKey } from "./date";

export interface SeedDataset {
  user: User;
  tags: Tag[];
  notes: Note[];
  habits: Habit[];
  habitLogs: HabitLog[];
}

function deterministicHash(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function createSeedDataset(todayKey: string): SeedDataset {
  const userId = "usr_01";

  const user: User = {
    id: userId,
    email: "alex.pratama@learnlog.dev",
    full_name: "Alex Pratama",
    timezone: "Asia/Jakarta",
    created_at: `${shiftDateKey(todayKey, -180)}T08:00:00.000Z`,
    updated_at: `${todayKey}T08:00:00.000Z`,
  };

  const tags: Tag[] = [
    { id: "tag_nestjs", user_id: userId, name: "nestjs", slug: "nestjs", color: "#e11d48" },
    { id: "tag_postgres", user_id: userId, name: "postgresql", slug: "postgresql", color: "#2563eb" },
    { id: "tag_sysdesign", user_id: userId, name: "system-design", slug: "system-design", color: "#7c3aed" },
    { id: "tag_ts", user_id: userId, name: "typescript", slug: "typescript", color: "#0891b2" },
    { id: "tag_nextjs", user_id: userId, name: "nextjs", slug: "nextjs", color: "#059669" },
    { id: "tag_testing", user_id: userId, name: "testing", slug: "testing", color: "#d97706" },
  ];

  const notes: Note[] = [
    {
      id: "note_01",
      user_id: userId,
      title: "PostgreSQL Indexing Strategies: B-Tree vs GIN for Full-Text Search",
      summary:
        "Notes on choosing composite B-Tree index column ordering and using GIN with tsvector for fast markdown note lookup.",
      source_url: "https://www.postgresql.org/docs/current/indexes-types.html",
      is_pinned: true,
      status: "PUBLISHED",
      tag_ids: ["tag_postgres", "tag_sysdesign"],
      created_at: `${shiftDateKey(todayKey, -1)}T14:20:00.000Z`,
      updated_at: `${shiftDateKey(todayKey, -1)}T16:10:00.000Z`,
      content: `# PostgreSQL Indexing Strategies

When designing the **LearnLog Tracker** search layer, choosing the right index prevents full table scans as the knowledge base grows.

## 1. Composite B-Tree Ordering
Place equality predicates first, followed by range or sort columns:

\`\`\`sql
CREATE INDEX idx_notes_user_status_updated
  ON notes (user_id, status, updated_at DESC);
\`\`\`

> Always verify with \`EXPLAIN (ANALYZE, BUFFERS)\` before assuming an index is used.

## 2. Full-Text Search with GIN
For searching across \`title\` and \`content\`, maintain a generated \`tsvector\` column:

\`\`\`sql
ALTER TABLE notes
  ADD COLUMN search_vector tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(content, '')), 'B')
  ) STORED;

CREATE INDEX idx_notes_search_gin ON notes USING GIN (search_vector);
\`\`\`

### Key Takeaways
- Use **B-Tree** for exact match, prefix \`LIKE 'foo%'\`, and \`ORDER BY\`.
- Use **GIN** for \`tsvector\`, \`JSONB\`, and array containment (\`@>\`).
- Avoid over-indexing write-heavy tables like \`habit_logs\`.`,
    },
    {
      id: "note_02",
      user_id: userId,
      title: "NestJS JWT Access & Refresh Token Rotation Pattern",
      summary:
        "Secure stateless authentication architecture using short-lived access tokens and hashed HttpOnly refresh tokens.",
      source_url: "https://docs.nestjs.com/security/authentication",
      is_pinned: true,
      status: "PUBLISHED",
      tag_ids: ["tag_nestjs", "tag_ts"],
      created_at: `${shiftDateKey(todayKey, -3)}T09:15:00.000Z`,
      updated_at: `${shiftDateKey(todayKey, -2)}T11:40:00.000Z`,
      content: `# NestJS JWT Rotation Pattern

A reliable auth flow separates **short-lived access tokens** (15m) from **rotated refresh tokens** (7d).

## Guard Implementation
\`\`\`ts
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }
}
\`\`\`

## Refresh Token Checklist
- [x] Store refresh tokens hashed (Argon2 / bcrypt) in PostgreSQL
- [x] Send refresh token inside \`HttpOnly\`, \`SameSite=Lax\`, \`Secure\` cookie
- [x] Invalidate token family on reuse detection
- [ ] Add rate-limiting on \`POST /auth/refresh\`

## Token Lifecycle
1. Client logs in with email + password.
2. Backend issues \`accessToken\` + rotates \`refreshToken\`.
3. On \`401 Unauthorized\`, Axios interceptor calls \`/auth/refresh\` once and replays queued requests.`,
    },
    {
      id: "note_03",
      user_id: userId,
      title: "Calculating Timezone-Accurate Streaks Without Off-by-One Bugs",
      summary:
        "Why storing log_date as a DATE string in the user's IANA timezone eliminates midnight UTC drift.",
      source_url: null,
      is_pinned: false,
      status: "PUBLISHED",
      tag_ids: ["tag_sysdesign", "tag_ts"],
      created_at: `${shiftDateKey(todayKey, -5)}T19:00:00.000Z`,
      updated_at: `${shiftDateKey(todayKey, -5)}T19:45:00.000Z`,
      content: `# Timezone-Accurate Streaks

Storing habit completions as UTC timestamps alone causes streaks to break unexpectedly for users in \`Asia/Jakarta\` (UTC+7) who check in before 07:00 AM.

## Rule of Thumb
Store both:
- \`log_date\` as a calendar \`DATE\` (\`YYYY-MM-DD\`) evaluated in the user's configured \`timezone\`.
- \`created_at\` as \`TIMESTAMPTZ\` for auditing.

\`\`\`ts
export function getLocalDateKey(date: Date, timezone = "Asia/Jakarta"): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
\`\`\`

### Edge Case: Current Streak Window
A streak remains alive if the user has logged activity **today** OR **yesterday** (giving them until 23:59 local time today to extend it).`,
    },
    {
      id: "note_04",
      user_id: userId,
      title: "Next.js 16 Cache Components & Streaming Boundaries",
      summary:
        "Working notes on using Suspense around dynamic runtime APIs and pairing use cache with cacheLife.",
      source_url: "https://nextjs.org/docs",
      is_pinned: false,
      status: "DRAFT",
      tag_ids: ["tag_nextjs", "tag_ts"],
      created_at: `${shiftDateKey(todayKey, -7)}T10:30:00.000Z`,
      updated_at: `${shiftDateKey(todayKey, -6)}T13:05:00.000Z`,
      content: `# Next.js 16 Cache Components

With \`cacheComponents: true\`, pages render a static shell immediately and stream uncached dynamic sections inside \`<Suspense>\`.

\`\`\`tsx
import { cacheLife } from "next/cache";

export async function getPublishedNotes(userId: string) {
  "use cache";
  cacheLife("minutes");
  return fetchNotesByUser(userId);
}
\`\`\`

## Draft Notes to Verify
- Test \`cacheTag('notes')\` invalidation with \`updateTag\` after note creation.
- Confirm dynamic \`params\` are awaited inside a Suspense boundary.`,
    },
    {
      id: "note_05",
      user_id: userId,
      title: "Integration Testing NestJS Modules with Testcontainers",
      summary:
        "Spinning up ephemeral PostgreSQL containers in CI to test real migrations and repository queries.",
      source_url: "https://node.testcontainers.org/",
      is_pinned: false,
      status: "ARCHIVED",
      tag_ids: ["tag_nestjs", "tag_testing", "tag_postgres"],
      created_at: `${shiftDateKey(todayKey, -21)}T15:10:00.000Z`,
      updated_at: `${shiftDateKey(todayKey, -19)}T17:00:00.000Z`,
      content: `# Integration Testing with Testcontainers

Mocking ORMs hides SQL constraint and migration bugs. Running ephemeral PostgreSQL containers keeps tests faithful to production.

\`\`\`bash
npm install -D testcontainers @testcontainers/postgresql
\`\`\`

> Tip: Share one container per test suite and wrap each test in a rolled-back transaction or truncate tables between specs.`,
    },
  ];

  const habits: Habit[] = [
    {
      id: "hab_coding",
      user_id: userId,
      name: "Coding 1 Hour",
      description: "Deep-focus hands-on coding on backend, frontend, or algorithmic problems.",
      target_frequency: { type: "DAILY" },
      color: "#2563eb",
      is_active: true,
      created_at: `${shiftDateKey(todayKey, -160)}T08:00:00.000Z`,
      updated_at: `${shiftDateKey(todayKey, -10)}T08:00:00.000Z`,
    },
    {
      id: "hab_docs",
      user_id: userId,
      name: "Read Official Docs",
      description: "Read primary technical documentation (PostgreSQL, Next.js, NestJS) for 30 min.",
      target_frequency: { type: "DAILY" },
      color: "#059669",
      is_active: true,
      created_at: `${shiftDateKey(todayKey, -150)}T08:00:00.000Z`,
      updated_at: `${shiftDateKey(todayKey, -12)}T08:00:00.000Z`,
    },
    {
      id: "hab_sysdesign",
      user_id: userId,
      name: "System Design Study",
      description: "Sketch architecture trade-offs, read engineering postmortems, or write ADRs.",
      target_frequency: { type: "WEEKLY_DAYS", days: [1, 3, 5] },
      color: "#7c3aed",
      is_active: true,
      created_at: `${shiftDateKey(todayKey, -120)}T08:00:00.000Z`,
      updated_at: `${shiftDateKey(todayKey, -15)}T08:00:00.000Z`,
    },
    {
      id: "hab_review",
      user_id: userId,
      name: "Review & Refine Notes",
      description: "Summarize key takeaways from the week and organize tags in Knowledge Base.",
      target_frequency: { type: "WEEKLY_DAYS", days: [0, 3, 6] },
      color: "#d97706",
      is_active: true,
      created_at: `${shiftDateKey(todayKey, -90)}T08:00:00.000Z`,
      updated_at: `${shiftDateKey(todayKey, -5)}T08:00:00.000Z`,
    },
    {
      id: "hab_algo",
      user_id: userId,
      name: "LeetCode Practice",
      description: "Solve 1 medium graph or dynamic programming problem (currently paused).",
      target_frequency: { type: "WEEKLY_DAYS", days: [2, 4, 6] },
      color: "#e11d48",
      is_active: false,
      created_at: `${shiftDateKey(todayKey, -140)}T08:00:00.000Z`,
      updated_at: `${shiftDateKey(todayKey, -30)}T08:00:00.000Z`,
    },
  ];

  // Generate realistic, deterministic 365-day habit logs with an active 14-day streak ending yesterday,
  // plus 1 habit already checked in today so users can immediately see live updates when checking more!
  const habitLogs: HabitLog[] = [];
  let logIndex = 1;

  for (let offset = 364; offset >= 1; offset -= 1) {
    const dateKey = shiftDateKey(todayKey, -offset);
    const inRecentStreak = offset <= 14;
    const inOldStreak = offset >= 45 && offset <= 68; // 24-day longest streak!

    // Coding habit
    const r1 = deterministicHash(offset * 3 + 1);
    if (inRecentStreak || inOldStreak || r1 > 0.36) {
      habitLogs.push({
        id: `log_${logIndex++}`,
        habit_id: "hab_coding",
        user_id: userId,
        log_date: dateKey,
        duration_minutes: 45 + Math.floor(deterministicHash(offset * 7) * 45),
        notes: offset <= 3 ? "Built API endpoints and refined query types." : null,
        created_at: `${dateKey}T13:00:00.000Z`,
      });
    }

    // Docs habit
    const r2 = deterministicHash(offset * 5 + 2);
    if ((inRecentStreak && offset % 2 === 1) || (inOldStreak && r2 > 0.35) || r2 > 0.52) {
      habitLogs.push({
        id: `log_${logIndex++}`,
        habit_id: "hab_docs",
        user_id: userId,
        log_date: dateKey,
        duration_minutes: 25 + Math.floor(deterministicHash(offset * 11) * 25),
        notes: offset <= 3 ? "Reviewed indexing & caching internals." : null,
        created_at: `${dateKey}T14:30:00.000Z`,
      });
    }

    // System design habit (3x/wk)
    const r3 = deterministicHash(offset * 7 + 3);
    if (offset % 3 === 0 && (inRecentStreak || r3 > 0.42)) {
      habitLogs.push({
        id: `log_${logIndex++}`,
        habit_id: "hab_sysdesign",
        user_id: userId,
        log_date: dateKey,
        duration_minutes: 40,
        notes: null,
        created_at: `${dateKey}T15:15:00.000Z`,
      });
    }

    // Review notes habit
    const r4 = deterministicHash(offset * 13 + 4);
    if (offset % 4 === 1 && r4 > 0.48) {
      habitLogs.push({
        id: `log_${logIndex++}`,
        habit_id: "hab_review",
        user_id: userId,
        log_date: dateKey,
        duration_minutes: 20,
        notes: null,
        created_at: `${dateKey}T16:00:00.000Z`,
      });
    }
  }

  // Pre-log 1 habit for today so the dashboard shows active progress (1/4) and encourages checking off the rest
  habitLogs.push({
    id: `log_${logIndex++}`,
    habit_id: "hab_docs",
    user_id: userId,
    log_date: todayKey,
    duration_minutes: 30,
    notes: "Read Next.js 16 Cache Components documentation.",
    created_at: `${todayKey}T02:30:00.000Z`,
  });

  return { user, tags, notes, habits, habitLogs };
}
