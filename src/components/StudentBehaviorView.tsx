import { useMemo, useState } from "react";
import { Award, ShieldAlert, Star } from "lucide-react";
import { useErp } from "@/lib/erp-store";
import type { BehaviorRecord, StudentProfile } from "@/lib/erp-types";
import { cn } from "@/lib/utils";

const TYPE_FILTERS: Array<"All" | BehaviorRecord["type"]> = [
  "All",
  "Positive",
  "Remark",
  "Disciplinary",
  "Incident",
];

function getTypeBadgeClass(type: BehaviorRecord["type"]): string {
  switch (type) {
    case "Positive":
      return "bg-kpi-mint text-status-present";
    case "Remark":
      return "bg-kpi-peach text-status-leave";
    case "Disciplinary":
    case "Incident":
      return "bg-destructive/10 text-destructive";
  }
}

/** Student & Parent read-only view of teacher-logged behaviour records and performance ratings. */
export function StudentBehaviorView({ student }: { student: StudentProfile }) {
  const { behavior } = useErp();
  const [typeFilter, setTypeFilter] = useState<"All" | BehaviorRecord["type"]>("All");

  const studentRecords = useMemo(
    () =>
      behavior.filter(
        (b) =>
          b.studentId === student.id ||
          (b.studentName === student.name && b.className === student.className),
      ),
    [behavior, student.className, student.id, student.name],
  );

  const positiveCount = studentRecords.filter((r) => r.type === "Positive").length;
  const avgRating =
    studentRecords.length > 0
      ? (
          studentRecords.reduce((sum, r) => sum + Number(r.rating || 0), 0) / studentRecords.length
        ).toFixed(1)
      : null;

  const visibleRecords =
    typeFilter === "All" ? studentRecords : studentRecords.filter((r) => r.type === typeFilter);

  return (
    <div className="min-w-0 space-y-4">
      {/* Compact KPI Summary */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-kpi-lavender p-3.5 text-center">
          <p className="text-[11px] font-semibold text-muted-foreground">Total Logs</p>
          <p className="mt-0.5 font-display text-xl font-extrabold text-foreground">
            {studentRecords.length}
          </p>
        </div>
        <div className="rounded-2xl bg-kpi-mint p-3.5 text-center">
          <p className="text-[11px] font-semibold text-muted-foreground">Positive</p>
          <p className="mt-0.5 font-display text-xl font-extrabold text-status-present">
            {positiveCount}
          </p>
        </div>
        <div className="rounded-2xl bg-kpi-peach p-3.5 text-center">
          <p className="text-[11px] font-semibold text-muted-foreground">Avg Rating</p>
          <p className="mt-0.5 font-display text-xl font-extrabold text-foreground">
            {avgRating ? `${avgRating}/5` : "—"}
          </p>
        </div>
      </div>

      {/* Type Filter Pills */}
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-kpi-peach text-status-leave">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-display text-base font-bold">
                Behaviour Logs &mdash; {student.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {student.className} &bull; Teacher observations and ratings
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-primary">
            <Award className="h-3 w-3" /> {visibleRecords.length} Shown
          </span>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filter behaviour logs by type"
        >
          {TYPE_FILTERS.map((tier) => {
            const count =
              tier === "All"
                ? studentRecords.length
                : studentRecords.filter((r) => r.type === tier).length;
            const selected = typeFilter === tier;
            return (
              <button
                key={tier}
                type="button"
                aria-pressed={selected}
                onClick={() => setTypeFilter(tier)}
                className={cn(
                  "min-h-8 rounded-full border px-3 text-xs font-semibold transition-colors",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-accent",
                )}
              >
                {tier} ({count})
              </button>
            );
          })}
        </div>

        {visibleRecords.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
            No {typeFilter === "All" ? "" : `${typeFilter.toLowerCase()} `}behaviour records logged
            yet for {student.name}.
          </p>
        ) : (
          <div className="space-y-2.5">
            {visibleRecords.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border border-border bg-background p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                        getTypeBadgeClass(rec.type),
                      )}
                    >
                      {rec.type}
                    </span>
                    <span className="rounded-full bg-kpi-sky px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                      {rec.performanceCategory}
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-0.5 text-amber-500"
                    aria-label={`Rating ${rec.rating} out of 5`}
                  >
                    {([1, 2, 3, 4, 5] as const).map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "h-3.5 w-3.5",
                          star <= rec.rating ? "fill-amber-400 text-amber-500" : "text-muted/50",
                        )}
                      />
                    ))}
                    <span className="ml-1 text-[11px] font-bold text-foreground">
                      {rec.rating}/5
                    </span>
                  </div>
                </div>

                <p className="text-sm leading-snug text-foreground">{rec.description}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <span>
                    Logged by <span className="font-semibold text-foreground">{rec.loggedBy}</span>
                  </span>
                  <span>
                    {rec.date}
                    {rec.updatedAt ? ` • Updated ${rec.updatedAt}` : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
