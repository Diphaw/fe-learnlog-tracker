import type { HTMLAttributes } from "react";
import type { NoteStatus } from "@/types/models";
import { cn } from "@/utils/cn";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-surface-subtle text-text-secondary border-border",
  accent: "bg-accent-soft text-accent border-accent/20",
  success: "bg-success-soft text-success border-success/20",
  warning: "bg-warning-soft text-warning border-warning/20",
  danger: "bg-danger-soft text-danger border-danger/20",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    />
  );
}

export function NoteStatusBadge({ status }: { status: NoteStatus }) {
  if (status === "PUBLISHED") {
    return <Badge tone="success">Published</Badge>;
  }
  if (status === "DRAFT") {
    return <Badge tone="warning">Draft</Badge>;
  }
  return <Badge tone="neutral">Archived</Badge>;
}

export function TagPill({
  name,
  color,
  active = false,
  onClick,
  onRemove,
  className,
}: {
  name: string;
  color: string;
  active?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  className?: string;
}) {
  const pillStyle = active
    ? {
        backgroundColor: color,
        borderColor: color,
        color: "#ffffff",
      }
    : undefined;

  const baseClass = active
    ? "border-transparent shadow-xs"
    : "border-border bg-surface-subtle/80 text-text-secondary hover:border-border-strong hover:text-text-primary";

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        style={pillStyle}
        aria-pressed={active}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-150 active:scale-95 whitespace-nowrap",
          baseClass,
          className
        )}
      >
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: active ? "#ffffff" : color }}
        />
        <span>{name}</span>
      </button>
    );
  }

  return (
    <span
      style={pillStyle}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        baseClass,
        className
      )}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: active ? "#ffffff" : color }}
      />
      <span>{name}</span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove tag ${name}`}
          className="ml-0.5 rounded-full px-1 leading-none transition-colors hover:bg-black/10 dark:hover:bg-white/15"
        >
          ×
        </button>
      )}
    </span>
  );
}
