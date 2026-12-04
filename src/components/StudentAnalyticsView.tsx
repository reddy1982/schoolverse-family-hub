import {
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Flame,
  MessageCircleQuestion,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { buildStudentPerformanceAnalytics, type ExamComparisonPoint } from "@/lib/analytics-utils";
import { summarizeAttendance } from "@/lib/attendance-utils";
import { useErp } from "@/lib/erp-store";
import type { StudentProfile } from "@/lib/erp-types";
import { buildStudentQuizAnalytics } from "@/lib/quiz-utils";
import { cn } from "@/lib/utils";

type CompareMode = "class" | "growth" | "quizzes";

function ExamComparisonChart({ timeline }: { timeline: ExamComparisonPoint[] }) {
  if (timeline.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
        No published exam records available yet.
      </div>
    );
  }

  const width = 300;
  const height = 136;
  const padX = 26;
  const padTop = 18;
  const padBottom = 26;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;
  const minY = 60;
  const maxY = 100;

  const toY = (pct: number) => {
    const clamped = Math.max(minY, Math.min(maxY, pct));
    return padTop + ((maxY - clamped) / (maxY - minY)) * plotH;
  };

  const points = timeline.map((pt, idx) => {
    const x = timeline.length === 1 ? width / 2 : padX + (idx / (timeline.length - 1)) * plotW;
    return {
      pt,
      x,
      studentY: toY(pt.studentPct),
      classY: toY(pt.classAvgPct),
    };
  });

  const studentLine = points.map((p) => `${p.x},${p.studentY}`).join(" ");
  const classLine = points.map((p) => `${p.x},${p.classY}`).join(" ");
  const baseY = padTop + plotH;
  const firstX = points[0]?.x ?? padX;
  const lastX = points[points.length - 1]?.x ?? width - padX;
  const areaPath = `M ${firstX},${baseY} L ${points
    .map((p) => `${p.x},${p.studentY}`)
    .join(" L ")} L ${lastX},${baseY} Z`;

  return (
    <div className="space-y-2 rounded-xl border border-border/80 bg-slate-50/70 p-2.5">
      <div className="flex flex-wrap items-center gap-3 px-1 text-[11px] font-bold">
        <span className="inline-flex items-center gap-1.5 text-primary">
          <span className="h-2 w-4 rounded-full bg-primary" /> You
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-500">
          <span className="h-0.5 w-4 border-t-2 border-dashed border-slate-400" /> Class Avg
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Exam score comparison chart versus class average"
      >
        <defs>
          <linearGradient id="perfStudentFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[60, 80, 100].map((tick) => {
          const y = toY(tick);
          return (
            <g key={tick}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="#cbd5e1"
                strokeDasharray="3 3"
                strokeWidth="0.9"
              />
              <text x={2} y={y + 3} fontSize="8.5" fill="#64748b" fontWeight="600">
                {tick}%
              </text>
            </g>
          );
        })}

        {points.length >= 2 && <path d={areaPath} fill="url(#perfStudentFill)" />}

        {points.length >= 2 && (
          <polyline
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.8"
            strokeDasharray="4 3"
            points={classLine}
          />
        )}

        {points.length >= 2 && (
          <polyline
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={studentLine}
          />
        )}

        {points.map(({ pt, x, studentY, classY }) => (
          <g key={pt.examCode}>
            <circle cx={x} cy={classY} r="2.6" fill="#94a3b8" />
            <circle
              cx={x}
              cy={studentY}
              r="4"
              fill="#ffffff"
              stroke="var(--primary)"
              strokeWidth="2.3"
            />
            <text
              x={x}
              y={Math.max(10, studentY - 7)}
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="700"
              fill="#0f172a"
            >
              {pt.studentPct}%
            </text>
            <text
              x={x}
              y={height - 6}
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="700"
              fill="#334155"
            >
              {pt.examCode}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function StudentAnalyticsView({
  student,
  onOpenQuiz,
  onOpenDoubts,
  onOpenReports,
}: {
  student: StudentProfile;
  onOpenQuiz: () => void;
  onOpenDoubts: () => void;
  onOpenReports: () => void;
}) {
  const { results, attendance, assignments, quizQuestions, quizAttempts } = useErp();
  const [compareMode, setCompareMode] = useState<CompareMode>("class");

  const examAnalytics = useMemo(
    () => buildStudentPerformanceAnalytics(results, student.id),
    [results, student.id],
  );

  const quizAnalytics = useMemo(
    () => buildStudentQuizAnalytics(quizAttempts, quizQuestions, student.id),
    [quizAttempts, quizQuestions, student.id],
  );

  const attSummary = useMemo(
    () => summarizeAttendance(attendance.filter((a) => a.studentId === student.id)),
    [attendance, student.id],
  );

  const classAssignments = assignments.filter((a) => a.className === student.className);
  const completedAssignments = classAssignments.filter((a) => a.status !== "Pending").length;

  return (
    <div className="space-y-4">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-primary p-4 text-primary-foreground shadow-sm space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-gold">
            <BarChart3 className="h-4 w-4" /> Performance Analytics
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
            {student.className}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <p className="font-display text-2xl font-black">
              {examAnalytics.overallExamAvgPct}% Overall
            </p>
            <p className="text-xs text-primary-foreground/85">
              {examAnalytics.overallDeltaVsClass >= 0 ? "+" : ""}
              {examAnalytics.overallDeltaVsClass}% vs Class Avg (
              {examAnalytics.classBenchmarkAvgPct}%)
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-extrabold text-emerald-200">
            <TrendingUp className="h-3.5 w-3.5" />
            {examAnalytics.examGrowthPct >= 0 ? "+" : ""}
            {examAnalytics.examGrowthPct}% FA1→SA2
          </span>
        </div>
      </div>

      {/* 2x2 Comparison KPI Tiles */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-border bg-surface p-3.5 shadow-2xs">
          <p className="text-[11px] font-semibold text-muted-foreground">Term 1 vs Term 2</p>
          <p className="mt-1 font-display text-lg font-black text-foreground">
            {examAnalytics.term1AvgPct}% &rarr; {examAnalytics.term2AvgPct}%
          </p>
          <p className="mt-0.5 text-[11px] font-bold text-emerald-700">
            {examAnalytics.termGrowthPct >= 0 ? "+" : ""}
            {examAnalytics.termGrowthPct}% term gain
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-3.5 shadow-2xs">
          <p className="text-[11px] font-semibold text-muted-foreground">Practice Quiz Growth</p>
          <p className="mt-1 font-display text-lg font-black text-primary">
            {quizAnalytics.overallAveragePct}% Avg
          </p>
          <p className="mt-0.5 text-[11px] font-bold text-emerald-700">
            {quizAnalytics.overallImprovementDelta !== null
              ? `${quizAnalytics.overallImprovementDelta >= 0 ? "+" : ""}${quizAnalytics.overallImprovementDelta}% trend`
              : `${quizAnalytics.totalAttempts} quizzes`}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-3.5 shadow-2xs">
          <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
            <CalendarCheck className="h-3.5 w-3.5 text-status-present" /> Attendance
          </p>
          <p className="mt-1 font-display text-lg font-black text-foreground">
            {attSummary.percentage}%
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {attSummary.present}/{attSummary.totalSessions} sessions
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-3.5 shadow-2xs">
          <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
            <ClipboardList className="h-3.5 w-3.5 text-primary" /> Assignments
          </p>
          <p className="mt-1 font-display text-lg font-black text-foreground">
            {completedAssignments}/{classAssignments.length}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">Submitted / Graded</p>
        </div>
      </div>

      {/* Exam Trajectory vs Class Average Chart */}
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold">Exam Trajectory vs Class</h3>
            <p className="text-[11px] text-muted-foreground">
              FA-1 through SA-2 scores compared with section benchmark
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenReports}
            className="text-xs font-bold text-primary hover:underline"
          >
            Reports &rarr;
          </button>
        </div>

        <ExamComparisonChart timeline={examAnalytics.examTimeline} />
      </div>

      {/* Interactive Subject Comparison Card */}
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-3 shadow-2xs">
        <div>
          <h3 className="font-display text-base font-bold">Subject-by-Subject Comparison</h3>
          <p className="text-[11px] text-muted-foreground">
            Switch views to compare across class, terms, and quizzes
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Comparison view mode"
          className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1"
        >
          {(
            [
              { id: "class", label: "vs Class" },
              { id: "growth", label: "FA1 → SA2" },
              { id: "quizzes", label: "Quizzes" },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              role="tab"
              aria-selected={compareMode === mode.id}
              onClick={() => setCompareMode(mode.id)}
              className={cn(
                "min-h-9 rounded-lg px-2 text-xs font-bold transition",
                compareMode === mode.id
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-foreground/75 hover:bg-white/70",
              )}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {compareMode === "class" && (
          <div className="space-y-2.5">
            {examAnalytics.subjectComparisons.map((row) => (
              <div
                key={row.subject}
                className="rounded-xl border border-border/80 bg-background p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-foreground">{row.subject}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                      row.deltaVsClass >= 0
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800",
                    )}
                  >
                    {row.deltaVsClass >= 0 ? "+" : ""}
                    {row.deltaVsClass}% vs Class
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="w-14 shrink-0 font-bold text-primary">
                      You ({row.studentAvgPct}%)
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${row.studentAvgPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="w-14 shrink-0 font-medium text-muted-foreground">
                      Class ({row.classAvgPct}%)
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-slate-400"
                        style={{ width: `${row.classAvgPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {compareMode === "growth" && (
          <div className="space-y-2.5">
            {examAnalytics.subjectComparisons.map((row) => (
              <div
                key={row.subject}
                className="rounded-xl border border-border/80 bg-background p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-foreground">{row.subject}</span>
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-extrabold text-indigo-800">
                    {row.firstPct}% &rarr; {row.latestPct}% ({row.growthPct >= 0 ? "+" : ""}
                    {row.growthPct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${row.latestPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {compareMode === "quizzes" && (
          <div className="space-y-2.5">
            {quizAnalytics.subjectMastery.map((row) => (
              <div
                key={row.subject}
                className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-background p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-foreground">{row.subject}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {row.attemptsCount === 0
                      ? "Not attempted yet"
                      : `${row.attemptsCount} ${
                          row.attemptsCount === 1 ? "quiz" : "quizzes"
                        } • Latest ${row.latestPct}%`}
                  </p>
                </div>
                {row.deltaPct !== null ? (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    {row.deltaPct >= 0 ? "+" : ""}
                    {row.deltaPct}%
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenQuiz}
                    className="min-h-8 rounded-lg bg-primary/10 px-2.5 text-[11px] font-bold text-primary"
                  >
                    Practice
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Strongest vs Focus Insights + Action Buttons */}
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-3 shadow-2xs">
        <h3 className="flex items-center gap-1.5 font-display text-base font-bold">
          <Award className="h-4 w-4 text-primary" /> Key Takeaways
        </h3>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {examAnalytics.strongestSubject && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-800">
                <Flame className="h-3.5 w-3.5" /> Strongest Subject
              </p>
              <p className="mt-1 font-display text-sm font-black text-foreground">
                {examAnalytics.strongestSubject.subject} ({examAnalytics.strongestSubject.latestPct}
                %)
              </p>
              <p className="text-[11px] text-emerald-800">
                +{examAnalytics.strongestSubject.deltaVsClass}% above class avg
              </p>
            </div>
          )}

          {examAnalytics.focusSubject && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
              <p className="flex items-center gap-1 text-[11px] font-bold text-amber-800">
                <Target className="h-3.5 w-3.5" /> Focus Opportunity
              </p>
              <p className="mt-1 font-display text-sm font-black text-foreground">
                {examAnalytics.focusSubject.subject} ({examAnalytics.focusSubject.latestPct}%)
              </p>
              <p className="text-[11px] text-amber-800">
                Take targeted quizzes &amp; clear doubts to reach 95%+
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onOpenQuiz}
            className="min-h-10 rounded-xl text-xs font-bold"
          >
            <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Practice Quiz{" "}
            <ArrowUpRight className="ml-1 h-3 w-3" />
          </Button>
          <Button
            type="button"
            onClick={onOpenDoubts}
            className="min-h-10 rounded-xl text-xs font-bold"
          >
            <MessageCircleQuestion className="mr-1.5 h-3.5 w-3.5" /> Ask Teacher
          </Button>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-secondary/70 px-3 py-2 text-[11px] text-muted-foreground">
          <BookOpen className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span>Tip: Compare Term 1 vs Term 2 progress regularly before Pre-Boards.</span>
        </div>
      </div>
    </div>
  );
}
