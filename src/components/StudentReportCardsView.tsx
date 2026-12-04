import { useState } from "react";
import { Award, ChevronDown, ChevronUp, Download } from "lucide-react";
import { calculateGrade } from "@/lib/erp-seed";
import { useErp } from "@/lib/erp-store";
import type { ExamCategory, StudentProfile } from "@/lib/erp-types";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

type ReportFilter = "All" | ExamCategory;

export function StudentReportCardsView({ student }: { student: StudentProfile }) {
  const { results } = useErp();
  const [filter, setFilter] = useState<ReportFilter>("All");
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

  const studentResults = results.filter((r) => r.studentId === student.id);
  const formativeCount = studentResults.filter((r) => r.category === "Formative").length;
  const summativeCount = studentResults.filter((r) => r.category === "Summative").length;

  const avgPctValue =
    studentResults.length > 0
      ? studentResults.reduce((acc, r) => {
          const total = r.subjects.reduce((s, sub) => s + sub.marks, 0);
          const max = r.subjects.reduce((s, sub) => s + sub.maxMarks, 0);
          return acc + (max > 0 ? (total / max) * 100 : 0);
        }, 0) / studentResults.length
      : 0;
  const avgPct = avgPctValue.toFixed(1);
  const avgGrade = studentResults.length > 0 ? calculateGrade(avgPctValue, 100) : "—";

  const visibleResults =
    filter === "All" ? studentResults : studentResults.filter((r) => r.category === filter);

  const allExpanded = visibleResults.every((r) => !collapsedIds[r.id]);

  const toggleAll = () => {
    if (allExpanded) {
      setCollapsedIds(Object.fromEntries(visibleResults.map((r) => [r.id, true])));
    } else {
      setCollapsedIds({});
    }
  };

  const toggleCard = (id: string) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {/* Overall Academic History Summary */}
      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">Report Cards &amp; Exam History</h2>
            <p className="text-xs text-muted-foreground">
              {student.name} • {student.className}
            </p>
          </div>
          <Button size="sm" onClick={() => window.print()}>
            <Download className="mr-1.5 h-3.5 w-3.5" /> Print All
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-kpi-lavender p-3 text-center">
            <p className="text-[11px] font-medium text-muted-foreground">Reports</p>
            <p className="font-display text-lg font-bold text-primary">{studentResults.length}</p>
            <p className="text-[10px] text-muted-foreground">
              {formativeCount} FA • {summativeCount} SA
            </p>
          </div>
          <div className="rounded-xl bg-kpi-sky p-3 text-center">
            <p className="text-[11px] font-medium text-muted-foreground">Average</p>
            <p className="font-display text-lg font-bold text-primary">{avgPct}%</p>
            <p className="text-[10px] text-muted-foreground">Across all exams</p>
          </div>
          <div className="rounded-xl bg-kpi-mint p-3 text-center">
            <p className="text-[11px] font-medium text-muted-foreground">Overall</p>
            <p className="flex items-center justify-center gap-1 font-display text-lg font-bold text-status-present">
              <Award className="h-4 w-4" /> {avgGrade}
            </p>
            <p className="text-[10px] text-muted-foreground">Cumulative grade</p>
          </div>
        </div>
      </div>

      {/* Filter Tabs + Expand/Collapse Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "All", label: `All (${studentResults.length})` },
              { id: "Formative", label: `Formative (${formativeCount})` },
              { id: "Summative", label: `Summative (${summativeCount})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                filter === item.id
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-surface text-foreground",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={toggleAll}
          className="text-xs font-semibold text-primary hover:underline"
        >
          {allExpanded ? "Collapse All" : "Expand All"}
        </button>
      </div>

      {/* Assessment Report Cards List */}
      <div className="space-y-3">
        {visibleResults.map((report) => {
          const total = report.subjects.reduce((sum, s) => sum + s.marks, 0);
          const max = report.subjects.reduce((sum, s) => sum + s.maxMarks, 0);
          const pct = max > 0 ? ((total / max) * 100).toFixed(1) : "0.0";
          const grade = max > 0 ? calculateGrade(total, max) : "—";
          const isCollapsed = Boolean(collapsedIds[report.id]);

          return (
            <div
              key={report.id}
              className="rounded-2xl border border-border bg-surface p-4 space-y-3"
            >
              <button
                type="button"
                onClick={() => toggleCard(report.id)}
                aria-expanded={!isCollapsed}
                className="flex w-full items-start justify-between gap-2 text-left"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold",
                        report.category === "Summative"
                          ? "bg-brand-gold text-brand-gold-foreground"
                          : "bg-kpi-sky text-primary",
                      )}
                    >
                      {report.category}
                    </span>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                      {report.termGroup} • {report.examDate}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-foreground">
                    {report.term}
                  </h3>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <div className="text-right">
                    <p className="font-display text-sm font-extrabold text-primary">{pct}%</p>
                    <p className="text-[11px] font-semibold text-status-present">
                      {total}/{max} • {grade}
                    </p>
                  </div>
                  {isCollapsed ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              </button>

              {!isCollapsed && (
                <div className="divide-y divide-border rounded-xl border border-border">
                  {report.subjects.map((sub) => (
                    <div
                      key={sub.subject}
                      className="flex items-center justify-between px-3.5 py-2 text-sm"
                    >
                      <span className="font-medium text-foreground">{sub.subject}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold sm:text-sm">
                          {sub.marks} / {sub.maxMarks}
                        </span>
                        <span className="w-8 rounded-md bg-kpi-mint py-0.5 text-center text-xs font-bold text-status-present">
                          {sub.grade}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
