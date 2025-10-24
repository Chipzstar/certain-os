"use client";

import { cn } from "~/lib/utils";

interface ActionCardProps {
  title: string;
  icon: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

export function ActionCard({
  title,
  icon,
  onClick,
  disabled = false,
}: ActionCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "group relative flex h-[160px] w-full flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card p-6 transition-all duration-200 hover:border-primary/50 hover:bg-accent/50 hover:shadow-lg hover:-translate-y-1",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-muted/50 transition-all duration-200 group-hover:bg-primary/10 group-hover:scale-110">
        {icon}
      </div>
      <span className="text-center text-sm font-medium text-card-foreground transition-colors">
        {title}
      </span>
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/5 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
    </button>
  );
}

