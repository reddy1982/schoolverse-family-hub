import {
  ArrowLeft,
  ArrowUpRight,
  BellRing,
  BookMarked,
  Bus,
  CalendarCheck,
  CheckCheck,
  CreditCard,
  GraduationCap,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type {
  AppNotification,
  NotificationCategory,
  NotificationTargetTab,
} from "@/lib/erp-services-data";
import { useErp } from "@/lib/erp-store";
import { cn } from "@/lib/utils";

type FilterType = "All" | "Unread" | NotificationCategory;

function getCategoryMeta(cat: NotificationCategory) {
  switch (cat) {
    case "Transport":
      return {
        icon: Bus,
        badge: "bg-sky-100 text-sky-800",
        iconBg: "bg-kpi-sky text-primary",
      };
    case "Academics":
      return {
        icon: GraduationCap,
        badge: "bg-indigo-100 text-indigo-800",
        iconBg: "bg-kpi-lavender text-primary",
      };
    case "Fees":
      return {
        icon: CreditCard,
        badge: "bg-amber-100 text-amber-800",
        iconBg: "bg-kpi-peach text-status-leave",
      };
    case "Library":
      return {
        icon: BookMarked,
        badge: "bg-emerald-100 text-emerald-800",
        iconBg: "bg-kpi-mint text-status-present",
      };
    case "Attendance":
      return {
        icon: CalendarCheck,
        badge: "bg-rose-100 text-rose-800",
        iconBg: "bg-rose-100 text-rose-700",
      };
  }
}

export function StudentNotificationsView({
  onBackHome,
  onNavigateTarget,
}: {
  onBackHome: () => void;
  onNavigateTarget: (target: NotificationTargetTab) => void;
}) {
  const { notifications, busRoutes, markNotificationRead, markAllNotificationsRead } = useErp();
  const [filter, setFilter] = useState<FilterType>("All");

  const unreadCount = notifications.filter((n) => !n.read).length;
  const visible = notifications.filter((n) => {
    if (filter === "All") return true;
    if (filter === "Unread") return !n.read;
    return n.category === filter;
  });

  const busRoute = busRoutes[0];

  const handleOpen = (n: AppNotification) => {
    if (!n.read) markNotificationRead(n.id);
    if (n.target) onNavigateTarget(n.target);
  };

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </button>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => {
              markAllNotificationsRead();
              toast.success("All notifications marked as read");
            }}
            className="inline-flex min-h-9 items-center gap-1 rounded-full bg-secondary px-3 text-xs font-bold text-primary hover:bg-primary/10"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </button>
        )}
      </div>

      {/* Summary Hero */}
      <div className="rounded-2xl bg-primary p-4 text-primary-foreground shadow-sm space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-gold">
            <BellRing className="h-4 w-4" /> Real-Time Notifications &amp; Updates
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
            {unreadCount} Unread
          </span>
        </div>
        <h2 className="font-display text-lg font-bold">Activity &amp; Live Alerts</h2>
        <p className="text-xs text-primary-foreground/80">
          Live bus updates, teacher replies, graded assignments &amp; attendance alerts (separate
          from School Notices)
        </p>
      </div>

      {/* Live Bus ETA Update Banner */}
      {busRoute && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-kpi-sky/50 p-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-primary shadow-2xs">
              <Bus className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-foreground">
                Live Bus Update &bull; {busRoute.routeNo}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {busRoute.currentStop} &bull; {busRoute.etaMinutes} mins away
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
            Live
          </span>
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter notifications">
        {(
          ["All", "Unread", "Transport", "Academics", "Attendance", "Fees", "Library"] as const
        ).map((item) => {
          const active = filter === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(item)}
              className={cn(
                "min-h-9 rounded-full border px-3 text-xs font-bold transition",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface text-foreground hover:bg-muted",
              )}
            >
              {item}
            </button>
          );
        })}
      </div>

      {/* Notifications Feed */}
      <div className="space-y-2.5">
        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface p-6 text-center text-xs text-muted-foreground">
            You&apos;re all caught up! No {filter.toLowerCase()} notifications.
          </div>
        ) : (
          visible.map((n) => {
            const meta = getCategoryMeta(n.category);
            const Icon = meta.icon;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => handleOpen(n)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition",
                  n.read ? "border-border bg-surface" : "border-primary/35 bg-sky-50/70 shadow-2xs",
                )}
              >
                <span
                  className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", meta.iconBg)}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                          meta.badge,
                        )}
                      >
                        {n.category}
                      </span>
                      {!n.read && (
                        <span className="h-2 w-2 rounded-full bg-primary" aria-label="Unread" />
                      )}
                    </div>
                    <span className="text-[11px] text-muted-foreground">{n.time}</span>
                  </div>
                  <p className="text-xs font-extrabold leading-snug text-foreground">{n.title}</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">{n.body}</p>
                  {n.target && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-primary">
                      Open <ArrowUpRight className="h-3 w-3" />
                    </span>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
