import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ServiceIconItem {
  id: string;
  label: string;
  icon: LucideIcon;
  tone: "mint" | "peach" | "lavender" | "sky";
  onClick?: () => void;
}

const TONE_BG: Record<ServiceIconItem["tone"], string> = {
  mint: "bg-kpi-mint text-status-present ring-1 ring-status-present/20",
  peach: "bg-kpi-peach text-status-leave ring-1 ring-status-leave/20",
  lavender: "bg-kpi-lavender text-primary ring-1 ring-primary/15",
  sky: "bg-kpi-sky text-primary ring-1 ring-primary/15",
};

export function ServiceIconGrid({
  title,
  subtitle,
  items,
  compact = false,
}: {
  title: string;
  subtitle?: string;
  items: ServiceIconItem[];
  compact?: boolean;
}) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5 space-y-3.5 animate-fade-up">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-foreground">{title}</h3>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-primary">
          {items.length} Services
        </span>
      </div>
      <div
        className={cn(
          "grid gap-2.5",
          compact ? "grid-cols-3 sm:grid-cols-4" : "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6",
        )}
      >
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              style={{ animationDelay: `${Math.min(idx * 35, 350)}ms` }}
              className="group card-lift animate-fade-up flex flex-col items-center justify-center gap-2 rounded-2xl border border-border/70 bg-background/60 p-3 text-center hover:border-primary/40 hover:bg-surface"
            >
              <div
                className={cn(
                  "grid h-11 w-11 place-items-center rounded-2xl transition-transform duration-200 group-hover:scale-110",
                  TONE_BG[item.tone],
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span className="line-clamp-2 text-[11px] font-semibold leading-tight text-foreground">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}