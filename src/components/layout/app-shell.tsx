"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLearnLog } from "@/providers/learnlog-store";
import { hasAuthSession } from "@/utils/token";
import { useTheme } from "@/providers/theme-provider";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  BookOpenIcon,
  BrandLogoIcon,
  CheckSquareIcon,
  FileTextIcon,
  FlameIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  SunIcon,
  XIcon,
} from "@/components/ui/icons";
import { cn } from "@/utils/cn";
import { isHabitScheduledForDate } from "@/utils/date";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface CommandPaletteItem {
  id: string;
  group: "Quick Actions" | "Notes" | "Habits";
  label: string;
  subtitle?: string;
  href: string;
  shortcut?: string;
  color?: string;
  kind: "new-note" | "habits" | "note" | "habit";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    isAuthLoading,
    isAuthenticated,
    authError,
    retryAuth,
    user,
    notes,
    habits,
    habitLogs,
    overallStreak,
    todayKey,
    signOut,
  } = useLearnLog();
  const { resolvedTheme, toggleTheme } = useTheme();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [activeCommandIndex, setActiveCommandIndex] = useState(0);

  useEffect(() => {
    if (hydrated && !hasAuthSession()) {
      router.replace("/login");
    }
  }, [hydrated, router]);

  // Core User Flow #1: press 'C' anywhere (outside inputs) to jump to /notes/new
  useKeyboardShortcut({
    key: "c",
    enabled: isAuthenticated && !commandOpen && pathname !== "/notes/new",
    onTrigger: useCallback(() => {
      router.push("/notes/new");
    }, [router]),
  });

  // Cmd/Ctrl + K opens quick command/search palette
  useKeyboardShortcut({
    key: "k",
    metaOrCtrl: true,
    ignoreInputs: false,
    enabled: isAuthenticated,
    onTrigger: useCallback(() => {
      setCommandOpen((prev) => !prev);
    }, []),
  });

  const activeNotesCount = useMemo(
    () => notes.filter((n) => n.status !== "ARCHIVED").length,
    [notes]
  );

  const todayHabitsSummary = useMemo(() => {
    const activeHabits = habits.filter(
      (h) => h.is_active && isHabitScheduledForDate(h.target_frequency, todayKey)
    );
    const completedToday = activeHabits.filter((h) =>
      habitLogs.some((l) => l.habit_id === h.id && l.log_date === todayKey)
    ).length;
    return `${completedToday}/${activeHabits.length}`;
  }, [habitLogs, habits, todayKey]);

  const pinnedNotes = useMemo(
    () => notes.filter((n) => n.is_pinned && n.status !== "ARCHIVED").slice(0, 4),
    [notes]
  );

  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
    {
      href: "/notes",
      label: "Knowledge Base",
      icon: BookOpenIcon,
      badge: String(activeNotesCount),
    },
    {
      href: "/habits",
      label: "Habit Tracker",
      icon: CheckSquareIcon,
      badge: todayHabitsSummary,
    },
    { href: "/settings", label: "Settings", icon: SettingsIcon },
  ];

  const commandItems = useMemo<CommandPaletteItem[]>(() => {
    const q = commandQuery.trim().toLowerCase();
    const actions: CommandPaletteItem[] = [];

    if (!q || "create new markdown note".includes(q)) {
      actions.push({
        id: "action-new-note",
        group: "Quick Actions",
        label: "Create New Markdown Note",
        href: "/notes/new",
        shortcut: "C",
        kind: "new-note",
      });
    }
    if (!q || "open habit learning tracker".includes(q)) {
      actions.push({
        id: "action-habits",
        group: "Quick Actions",
        label: "Open Habit & Learning Tracker",
        href: "/habits",
        kind: "habits",
      });
    }

    const matchedNotes: CommandPaletteItem[] = notes
      .filter(
        (n) =>
          !q ||
          n.title.toLowerCase().includes(q) ||
          (n.summary ?? "").toLowerCase().includes(q)
      )
      .slice(0, 5)
      .map((note) => ({
        id: note.id,
        group: "Notes",
        label: note.title,
        subtitle: note.summary ?? undefined,
        href: `/notes/${note.id}`,
        kind: "note",
      }));

    const matchedHabits: CommandPaletteItem[] = habits
      .filter((h) => !q || h.name.toLowerCase().includes(q))
      .slice(0, 3)
      .map((habit) => ({
        id: habit.id,
        group: "Habits",
        label: habit.name,
        href: "/habits",
        color: habit.color,
        kind: "habit",
      }));

    return [...actions, ...matchedNotes, ...matchedHabits];
  }, [commandQuery, habits, notes]);

  const closeCommand = () => {
    setCommandOpen(false);
    setCommandQuery("");
    setActiveCommandIndex(0);
  };

  const navigateFromCommand = (href: string) => {
    closeCommand();
    router.push(href);
  };

  const handleCommandKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (commandItems.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveCommandIndex((prev) => (prev + 1) % commandItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveCommandIndex((prev) =>
        prev <= 0 ? commandItems.length - 1 : prev - 1
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = commandItems[Math.min(activeCommandIndex, commandItems.length - 1)];
      if (target) navigateFromCommand(target.href);
    }
  };

  const renderSidebarContent = (isMobileDrawer = false) => (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <Link
          href="/dashboard"
          onClick={() => setMobileNavOpen(false)}
          className="flex items-center gap-2.5 tracking-tight text-text-primary"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-accent-foreground shadow-xs">
            <BrandLogoIcon className="h-4 w-4" />
          </span>
          <span className="font-serif text-base font-semibold">LearnLog</span>
        </Link>

        <div className="flex items-center gap-2">
          <span
            title="Current Learning Streak"
            className="inline-flex items-center gap-1 rounded-full border border-streak/20 bg-streak-soft px-2 py-0.5 text-xs font-semibold text-streak"
          >
            <FlameIcon className="h-3.5 w-3.5" />
            <span>{overallStreak.currentStreak}d</span>
          </span>

          {isMobileDrawer && (
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close menu"
              className="rounded-md p-1.5 text-text-muted hover:bg-surface-hover hover:text-text-primary transition-colors"
            >
              <XIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Primary action + search */}
      <div className="space-y-2 p-3">
        <Link
          href="/notes/new"
          onClick={() => setMobileNavOpen(false)}
          className="flex h-9 w-full items-center justify-between rounded-lg bg-accent px-3 text-sm font-medium text-accent-foreground shadow-xs transition-all duration-150 hover:bg-accent-hover active:scale-[0.98]"
        >
          <span className="inline-flex items-center gap-2">
            <PlusIcon className="h-4 w-4" />
            <span>New Note</span>
          </span>
          <kbd className="rounded bg-black/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold">
            C
          </kbd>
        </Link>

        <button
          type="button"
          onClick={() => {
            setMobileNavOpen(false);
            setCommandOpen(true);
          }}
          className="flex h-8 w-full items-center justify-between rounded-lg border border-border bg-surface-subtle/60 px-2.5 text-xs text-text-muted transition-colors hover:border-border-strong hover:text-text-primary"
        >
          <span className="inline-flex items-center gap-2">
            <SearchIcon className="h-3.5 w-3.5" />
            <span>Quick search...</span>
          </span>
          <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-text-muted">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-1">
        <p className="px-2 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-text-muted">
          Workspace
        </p>
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-150",
                    isActive
                      ? "bg-accent-soft text-accent"
                      : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                  )}
                >
                  <span className="inline-flex items-center gap-2.5 truncate">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 font-mono text-[11px]",
                        isActive
                          ? "bg-accent/15 text-accent"
                          : "bg-surface-subtle text-text-muted"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Pinned Notes quick links */}
        {pinnedNotes.length > 0 && (
          <div className="mt-6">
            <p className="flex items-center gap-1.5 px-2 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-text-muted">
              <PinIcon className="h-3 w-3" />
              <span>Pinned Notes</span>
            </p>
            <ul className="space-y-0.5">
              {pinnedNotes.map((note) => {
                const active = pathname === `/notes/${note.id}`;
                return (
                  <li key={note.id}>
                    <Link
                      href={`/notes/${note.id}`}
                      onClick={() => setMobileNavOpen(false)}
                      className={cn(
                        "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                        active
                          ? "bg-surface-subtle font-medium text-text-primary"
                          : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                      )}
                    >
                      <FileTextIcon className="h-3.5 w-3.5 shrink-0 text-text-muted" />
                      <span className="truncate">{note.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </nav>

      {/* Footer: user & theme */}
      <div className="border-t border-border p-3">
        <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5">
          <Link
            href="/settings"
            onClick={() => setMobileNavOpen(false)}
            className="flex min-w-0 items-center gap-2.5 hover:opacity-85 transition-opacity"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent border border-accent/20">
              {getInitials(user.full_name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-text-primary">
                {user.full_name}
              </p>
              <p className="truncate text-[11px] text-text-muted">{user.timezone}</p>
            </div>
          </Link>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`}
              title="Toggle theme"
            >
              {resolvedTheme === "dark" ? (
                <SunIcon className="h-4 w-4" />
              ) : (
                <MoonIcon className="h-4 w-4" />
              )}
            </Button>
            <button
              type="button"
              onClick={() => void signOut()}
              aria-label="Sign out"
              title="Sign out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors"
            >
              <LogOutIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const showAuthOverlay = Boolean(authError) || isAuthLoading || !isAuthenticated;

  return (
    <div className="flex min-h-screen bg-background text-text-primary">
      {showAuthOverlay && (
        <div className="fixed inset-0 z-50 flex min-h-screen items-center justify-center bg-background p-4 text-text-primary">
          {authError ? (
            <div className="w-full max-w-sm space-y-4 rounded-2xl border border-border bg-surface p-6 text-center">
              <h2 className="font-serif text-lg font-medium text-text-primary">
                Unable to connect to LearnLog API
              </h2>
              <p className="text-xs leading-relaxed text-text-secondary">
                {authError}
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <Button size="sm" onClick={retryAuth}>
                  Retry
                </Button>
                <Button variant="outline" size="sm" onClick={() => void signOut()}>
                  Back to Sign In
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-accent" />
              <p className="text-xs text-text-muted">Loading workspace...</p>
            </div>
          )}
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col border-r border-border bg-surface">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main workspace column */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Mobile topbar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2.5">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <MenuIcon className="h-5 w-5" />
            </Button>
            <Link href="/dashboard" className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-accent-foreground">
                <BrandLogoIcon className="h-3.5 w-3.5" />
              </span>
              <span className="font-serif text-base font-semibold">LearnLog</span>
            </Link>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCommandOpen(true)}
              aria-label="Quick search"
            >
              <SearchIcon className="h-4 w-4" />
            </Button>
            <Link
              href="/notes/new"
              className="inline-flex h-8 items-center gap-1 rounded-md bg-accent px-2.5 text-xs font-medium text-accent-foreground hover:bg-accent-hover"
            >
              <PlusIcon className="h-3.5 w-3.5" />
              <span>Note</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {/* Quick Search / Command Palette */}
      <Modal
        open={commandOpen}
        onClose={closeCommand}
        title="Quick Navigation & Search"
        description="Use arrow keys to navigate and Enter to open."
        maxWidthClassName="max-w-xl"
      >
        <div className="space-y-4">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-text-muted" />
            <input
              type="text"
              autoFocus
              value={commandQuery}
              onChange={(e) => {
                setCommandQuery(e.target.value);
                setActiveCommandIndex(0);
              }}
              onKeyDown={handleCommandKeyDown}
              placeholder="Search notes, habits, or type a command..."
              className="h-10 w-full rounded-lg border border-border bg-surface-subtle/50 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div className="max-h-80 space-y-4 overflow-y-auto pr-1">
            {commandItems.length === 0 ? (
              <p className="py-8 text-center text-sm text-text-muted">
                No matching notes, habits, or actions found for &ldquo;{commandQuery}&rdquo;.
              </p>
            ) : (
              (["Quick Actions", "Notes", "Habits"] as const).map((group) => {
                const groupItems = commandItems
                  .map((item, globalIndex) => ({ item, globalIndex }))
                  .filter(({ item }) => item.group === group);

                if (groupItems.length === 0) return null;

                return (
                  <div key={group}>
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                      {group}
                    </p>
                    <div className="space-y-1">
                      {groupItems.map(({ item, globalIndex }) => {
                        const isSelected =
                          globalIndex ===
                          Math.min(activeCommandIndex, commandItems.length - 1);

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setActiveCommandIndex(globalIndex)}
                            onClick={() => navigateFromCommand(item.href)}
                            className={cn(
                              "flex w-full items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                              isSelected
                                ? "bg-surface-hover text-text-primary"
                                : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                            )}
                          >
                            <span className="flex min-w-0 flex-1 items-start gap-2.5">
                              {item.kind === "new-note" && (
                                <PlusIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                              )}
                              {item.kind === "habits" && (
                                <CheckSquareIcon className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                              )}
                              {item.kind === "note" && (
                                <FileTextIcon className="mt-0.5 h-4 w-4 shrink-0 text-text-muted" />
                              )}
                              {item.kind === "habit" && (
                                <span
                                  className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: item.color }}
                                />
                              )}
                              <span className="min-w-0 flex-1">
                                <span className="block truncate font-medium text-text-primary">
                                  {item.label}
                                </span>
                                {item.subtitle && (
                                  <span className="block truncate text-xs text-text-muted">
                                    {item.subtitle}
                                  </span>
                                )}
                              </span>
                            </span>
                            {item.shortcut && (
                              <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-text-muted">
                                {item.shortcut}
                              </kbd>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
