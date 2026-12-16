"use client";

import Link from "next/link";
import { useTheme } from "@/providers/theme-provider";
import { Button } from "@/components/ui/button";
import {
  BrandLogoIcon,
  CheckIcon,
  FlameIcon,
  MoonIcon,
  SunIcon,
} from "@/components/ui/icons";
import type { AuthShellProps } from "../types";

const PREVIEW_HEATMAP = [0, 1, 2, 3, 2, 4, 3, 2, 1, 3, 4, 3, 2, 4] as const;
const PREVIEW_LEVELS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "var(--heatmap-0)",
  1: "var(--heatmap-1)",
  2: "var(--heatmap-2)",
  3: "var(--heatmap-3)",
  4: "var(--heatmap-4)",
};

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-screen flex-col bg-background text-text-primary">
      <header className="flex h-16 items-center justify-between border-b border-border bg-surface/85 px-6 backdrop-blur-sm sm:px-8">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-accent-foreground shadow-xs">
            <BrandLogoIcon className="h-4 w-4" />
          </span>
          <span className="font-serif text-base font-semibold tracking-tight">
            LearnLog
          </span>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
        >
          {resolvedTheme === "dark" ? (
            <SunIcon className="h-4 w-4" />
          ) : (
            <MoonIcon className="h-4 w-4" />
          )}
        </Button>
      </header>

      <div className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-12 px-6 py-12 lg:grid-cols-12">
        {/* Left editorial showcase + tactile workspace preview */}
        <section className="hidden space-y-7 pr-4 lg:col-span-6 lg:block">
          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-text-muted">
              Personal Study Notebook
            </p>
            <h1 className="font-serif text-4xl font-medium leading-[1.15] tracking-tight text-text-primary">
              Write down what clicked. <span className="italic text-accent">Show up again tomorrow.</span>
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-text-secondary">
              A quiet, keyboard-first notebook for Markdown study logs, code snippets, and daily
              habit streaks—without workspace clutter.
            </p>
          </div>

          {/* Tangible product preview card (not generic bullet list) */}
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-[0_4px_20px_rgba(28,25,23,0.04)] dark:shadow-none">
            <div className="flex items-center justify-between border-b border-border pb-3.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-streak/20 bg-streak-soft px-2.5 py-0.5 text-xs font-semibold text-streak">
                  <FlameIcon className="h-3.5 w-3.5" />
                  14 days
                </span>
                <span className="text-xs text-text-muted">Daily learning rhythm</span>
              </div>
              <div className="flex items-center gap-1" aria-hidden="true">
                {PREVIEW_HEATMAP.map((lvl, idx) => (
                  <span
                    key={idx}
                    className="h-2.5 w-2.5 rounded-[2px]"
                    style={{ backgroundColor: PREVIEW_LEVELS[lvl] }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between rounded-xl border border-accent/25 bg-accent-soft/45 px-3 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-accent text-accent-foreground">
                    <CheckIcon className="h-3 w-3 stroke-[2.5]" />
                  </span>
                  <span className="text-xs font-medium text-text-primary line-through opacity-80">
                    Read PostgreSQL Indexing Docs
                  </span>
                </div>
                <span className="font-mono text-[11px] text-accent">30m</span>
              </div>

              <div className="rounded-xl border border-border bg-surface-subtle/50 p-3">
                <div className="flex items-center justify-between text-[11px] text-text-muted">
                  <span className="font-medium text-text-primary">
                    Composite B-Tree vs GIN Notes
                  </span>
                  <span className="font-mono">Markdown</span>
                </div>
                <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-text-secondary">
                  CREATE INDEX idx_notes_gin ON notes USING GIN (search_vector);
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs text-text-muted">
            <span>
              Press{" "}
              <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] text-text-primary">
                C
              </kbd>{" "}
              for new note
            </span>
            <span>
              Press{" "}
              <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] text-text-primary">
                ⌘K
              </kbd>{" "}
              to search
            </span>
          </div>
        </section>

        {/* Right auth card */}
        <section className="mx-auto w-full max-w-md lg:col-span-6">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-[0_4px_24px_rgba(28,25,23,0.05)] dark:shadow-none sm:p-8">
            <div className="mb-6">
              <h2 className="font-serif text-2xl font-medium tracking-tight text-text-primary">
                {title}
              </h2>
              <p className="mt-1 text-sm text-text-secondary">{subtitle}</p>
            </div>
            {children}
          </div>
        </section>
      </div>
    </div>
  );
}
