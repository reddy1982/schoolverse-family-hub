import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  History,
  Minus,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { calculateGrade, SCHOOL_SUBJECTS } from "@/lib/erp-seed";
import type { QuizAttempt } from "@/lib/erp-services-data";
import { useErp } from "@/lib/erp-store";
import type { StudentProfile } from "@/lib/erp-types";
import {
  buildStudentQuizAnalytics,
  getPreviousSubjectDelta,
  getQuestionsForSubject,
  gradeQuizSubmission,
} from "@/lib/quiz-utils";
import { cn } from "@/lib/utils";

type QuizScreenTab = "take" | "analytics";
type QuizTakePhase = "select" | "taking" | "report";

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const monthLabel = monthNames[monthIdx] ?? parts[1];
  return `${day} ${monthLabel}`;
}

function DeltaBadge({ delta }: { delta: number | null }) {
  if (delta === null) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
        <Minus className="h-3 w-3" /> 1st Try
      </span>
    );
  }
  if (delta > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
        <TrendingUp className="h-3 w-3" /> +{delta}%
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
        <TrendingDown className="h-3 w-3" /> {delta}%
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
      <Minus className="h-3 w-3" /> 0%
    </span>
  );
}

function ScoreTrendChart({ attempts }: { attempts: QuizAttempt[] }) {
  if (attempts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4 text-center text-xs text-muted-foreground">
        Complete at least one quiz to unlock your score progression graph.
      </div>
    );
  }

  const width = 300;
  const height = 128;
  const padX = 24;
  const padTop = 18;
  const padBottom = 28;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const points = attempts.map((attempt, idx) => {
    const x = attempts.length === 1 ? width / 2 : padX + (idx / (attempts.length - 1)) * plotW;
    const clampedPct = Math.max(0, Math.min(100, attempt.pct));
    const y = padTop + ((100 - clampedPct) / 100) * plotH;
    return { attempt, x, y };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");
  const firstX = points[0]?.x ?? padX;
  const lastX = points[points.length - 1]?.x ?? width - padX;
  const baselineY = padTop + plotH;
  const areaPath = `M ${firstX},${baselineY} L ${points
    .map((p) => `${p.x},${p.y}`)
    .join(" L ")} L ${lastX},${baselineY} Z`;

  return (
    <div className="w-full overflow-hidden rounded-xl border border-border/80 bg-slate-50/70 p-2.5">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Quiz score improvement trend chart"
      >
        <defs>
          <linearGradient id="quizTrendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 50, 100].map((tick) => {
          const y = padTop + ((100 - tick) / 100) * plotH;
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

        {points.length >= 2 && <path d={areaPath} fill="url(#quizTrendFill)" />}

        {points.length >= 2 && (
          <polyline
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}

        {points.map(({ attempt, x, y }) => {
          const shortSub = attempt.subject.slice(0, 3);
          return (
            <g key={attempt.id}>
              <circle
                cx={x}
                cy={y}
                r="4.2"
                fill="#ffffff"
                stroke="var(--primary)"
                strokeWidth="2.4"
              />
              <text
                x={x}
                y={Math.max(10, y - 8)}
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill="#0f172a"
              >
                {attempt.pct}%
              </text>
              <text
                x={x}
                y={height - 13}
                textAnchor="middle"
                fontSize="8"
                fontWeight="600"
                fill="#334155"
              >
                {shortSub}
              </text>
              <text x={x} y={height - 3} textAnchor="middle" fontSize="7" fill="#64748b">
                {formatShortDate(attempt.date)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function StudentQuizView({ student }: { student: StudentProfile }) {
  const { quizQuestions, quizAttempts, addQuizAttempt } = useErp();

  const [tab, setTab] = useState<QuizScreenTab>("take");
  const [phase, setPhase] = useState<QuizTakePhase>("select");
  const [selectedSubject, setSelectedSubject] = useState<string>("Maths");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [activeReport, setActiveReport] = useState<QuizAttempt | null>(null);

  const analytics = useMemo(
    () => buildStudentQuizAnalytics(quizAttempts, quizQuestions, student.id),
    [quizAttempts, quizQuestions, student.id],
  );

  const subjectMasteryMap = useMemo(() => {
    const map = new Map(analytics.subjectMastery.map((row) => [row.subject, row]));
    return map;
  }, [analytics.subjectMastery]);

  const activeQuestions = useMemo(
    () => getQuestionsForSubject(quizQuestions, selectedSubject),
    [quizQuestions, selectedSubject],
  );

  const selectedTopics = useMemo(
    () => Array.from(new Set(activeQuestions.map((q) => q.topic))),
    [activeQuestions],
  );

  const startSubjectQuiz = (subject: string) => {
    setSelectedSubject(subject);
    setQuizAnswers({});
    setActiveReport(null);
    setTab("take");
    setPhase("taking");
  };

  const handleSubmitQuiz = () => {
    if (activeQuestions.length === 0) return;
    const summary = gradeQuizSubmission(activeQuestions, quizAnswers);
    const saved = addQuizAttempt({
      studentId: student.id,
      subject: selectedSubject,
      score: summary.score,
      total: summary.total,
      pct: summary.pct,
      weakTopics: summary.weakTopics,
      answers: summary.answers,
    });
    setActiveReport(saved);
    setPhase("report");
    toast.success(
      `${selectedSubject} Quiz Report generated: ${summary.score}/${summary.total} (${summary.pct}%)`,
    );
  };

  const openSavedAttemptReport = (attempt: QuizAttempt) => {
    setActiveReport(attempt);
    setSelectedSubject(attempt.subject);
    setTab("take");
    setPhase("report");
  };

  const answeredCount = activeQuestions.filter((q) => typeof quizAnswers[q.id] === "number").length;

  const reportDelta = activeReport
    ? getPreviousSubjectDelta(quizAttempts, student.id, activeReport.subject, activeReport.id)
    : null;

  const subjectOptions: string[] = useMemo(() => {
    const extras = Array.from(new Set(quizQuestions.map((q) => q.subject))).filter(
      (s) => !(SCHOOL_SUBJECTS as readonly string[]).includes(s) && s !== "All",
    );
    return [...SCHOOL_SUBJECTS, ...extras, "All"];
  }, [quizQuestions]);

  return (
    <div className="space-y-4">
      {/* Top Mode Switcher: Take Quiz vs Improvement & Analytics */}
      <div
        role="tablist"
        aria-label="Practice quiz sections"
        className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-white p-1.5 shadow-sm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "take"}
          onClick={() => {
            setTab("take");
            if (phase === "report" && !activeReport) setPhase("select");
          }}
          className={cn(
            "flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition",
            tab === "take"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-foreground/75 hover:bg-muted",
          )}
        >
          <ClipboardList className="h-4 w-4 shrink-0" />
          <span>Take Quiz</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "analytics"}
          onClick={() => setTab("analytics")}
          className={cn(
            "flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition",
            tab === "analytics"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-foreground/75 hover:bg-muted",
          )}
        >
          <BarChart3 className="h-4 w-4 shrink-0" />
          <span>Improvement</span>
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
              tab === "analytics" ? "bg-white/20 text-white" : "bg-primary/10 text-primary",
            )}
          >
            {analytics.totalAttempts}
          </span>
        </button>
      </div>

      {/* TAB 1: SUBJECT PICKER / ACTIVE QUIZ / GENERATED REPORT */}
      {tab === "take" && phase === "select" && (
        <div className="space-y-3.5">
          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-foreground">
                  Choose Your Interested Subject
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Class {student.className} &bull; Pick any subject to take a quiz &amp; generate
                  your report
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
                {quizQuestions.length} Qs
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2">
              {subjectOptions.map((subject) => {
                const count = getQuestionsForSubject(quizQuestions, subject).length;
                const mastery = subject === "All" ? undefined : subjectMasteryMap.get(subject);
                const isSelected = selectedSubject === subject;
                return (
                  <button
                    key={subject}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSubject(subject)}
                    className={cn(
                      "flex min-h-[72px] flex-col justify-between rounded-xl border p-3 text-left transition",
                      isSelected
                        ? "border-primary bg-primary/5 ring-2 ring-primary/25"
                        : "border-border bg-slate-50/70 hover:bg-muted/60",
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="truncate text-sm font-extrabold text-foreground">
                        {subject === "All" ? "All Subjects" : subject}
                      </span>
                      {mastery?.deltaPct !== null && mastery?.deltaPct !== undefined && (
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                            mastery.deltaPct >= 0
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-rose-100 text-rose-700",
                          )}
                        >
                          {mastery.deltaPct >= 0 ? `+${mastery.deltaPct}%` : `${mastery.deltaPct}%`}
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 flex w-full items-center justify-between gap-1 text-[11px]">
                      <span className="font-medium text-muted-foreground">
                        {count} {count === 1 ? "Question" : "Questions"}
                      </span>
                      {mastery?.latestPct !== null && mastery?.latestPct !== undefined ? (
                        <span className="font-bold text-primary">Last {mastery.latestPct}%</span>
                      ) : subject !== "All" ? (
                        <span className="font-semibold text-amber-700">New</span>
                      ) : (
                        <span className="font-semibold text-indigo-700">Mixed</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Subject Preview & Start CTA */}
            <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-indigo-950">
                  {selectedSubject === "All"
                    ? "All Subjects Mixed Quiz"
                    : `${selectedSubject} Practice Quiz`}
                </span>
                <span className="text-[11px] font-semibold text-indigo-700">
                  {activeQuestions.length} Questions
                </span>
              </div>
              {selectedTopics.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedTopics.slice(0, 4).map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-indigo-900 shadow-2xs"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              )}
              <Button
                type="button"
                disabled={activeQuestions.length === 0}
                onClick={() => startSubjectQuiz(selectedSubject)}
                className="mt-3 min-h-11 w-full rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-sm"
              >
                <Play className="mr-1.5 h-4 w-4" />
                Start {selectedSubject === "All" ? "Full Mock" : selectedSubject} Quiz
              </Button>
            </div>
          </div>

          {/* Quick Teaser Card to Jump to Improvement Screen */}
          {analytics.totalAttempts > 0 && (
            <button
              type="button"
              onClick={() => setTab("analytics")}
              className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border border-border bg-white p-3.5 text-left shadow-sm transition hover:bg-slate-50"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <TrendingUp className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">
                    Previous Quizzes &amp; Improvement
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {analytics.totalAttempts} quizzes taken &bull; Avg {analytics.overallAveragePct}
                    %
                    {analytics.overallImprovementDelta !== null
                      ? ` • ${
                          analytics.overallImprovementDelta >= 0 ? "+" : ""
                        }${analytics.overallImprovementDelta}% growth`
                      : ""}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-primary" />
            </button>
          )}
        </div>
      )}

      {/* TAB 1 - PHASE 2: ACTIVE QUIZ RUNNER */}
      {tab === "take" && phase === "taking" && (
        <div className="space-y-3.5">
          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPhase("select")}
                className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-xs font-bold text-primary hover:bg-primary/5"
              >
                <ArrowLeft className="h-4 w-4" />
                Subjects
              </button>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-800">
                {selectedSubject === "All" ? "All Subjects" : selectedSubject}
              </span>
              <span className="text-xs font-bold text-muted-foreground">
                {answeredCount}/{activeQuestions.length}
              </span>
            </div>

            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{
                  width: `${
                    activeQuestions.length > 0
                      ? Math.round((answeredCount / activeQuestions.length) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>

            <div className="mt-4 space-y-4">
              {activeQuestions.map((q, idx) => {
                const chosen = quizAnswers[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-border/80 bg-slate-50/50 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-indigo-700 shadow-2xs">
                        {q.subject} &bull; {q.topic}
                      </span>
                      <span className="text-[11px] font-semibold text-muted-foreground">
                        Question {idx + 1} of {activeQuestions.length}
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-bold leading-snug text-foreground">
                      {idx + 1}. {q.question}
                    </p>

                    <div className="mt-3 grid grid-cols-1 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        return (
                          <button
                            key={`${q.id}-${optIdx}`}
                            type="button"
                            aria-pressed={selected}
                            onClick={() =>
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [q.id]: optIdx,
                              }))
                            }
                            className={cn(
                              "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition",
                              selected
                                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                                : "border-border bg-white text-foreground hover:bg-muted/50",
                            )}
                          >
                            <span className="min-w-0 leading-relaxed">
                              <span className="mr-1.5 font-extrabold opacity-75">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              {opt}
                            </span>
                            {selected && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {answeredCount < activeQuestions.length && (
              <p className="mt-3 text-center text-xs font-medium text-muted-foreground">
                Answer all {activeQuestions.length} questions to generate your detailed quiz report.
              </p>
            )}

            <Button
              type="button"
              disabled={answeredCount < activeQuestions.length}
              onClick={handleSubmitQuiz}
              className="mt-3 min-h-11 w-full rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-sm"
            >
              Submit &amp; Generate Report ({answeredCount}/{activeQuestions.length})
            </Button>
          </div>
        </div>
      )}

      {/* TAB 1 - PHASE 3: GENERATED QUIZ REPORT */}
      {tab === "take" && phase === "report" && activeReport && (
        <div className="space-y-3.5">
          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPhase("select")}
                className="inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-xs font-bold text-primary hover:bg-primary/5"
              >
                <ArrowLeft className="h-4 w-4" />
                All Subjects
              </button>
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-800">
                {activeReport.subject} &bull; {formatShortDate(activeReport.date)}
              </span>
            </div>

            {/* Score Hero Card */}
            <div className="mt-2 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 p-4 text-white">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-200">
                    Generated Quiz Report
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-3xl font-black">{activeReport.pct}%</span>
                    <span className="text-sm font-semibold text-indigo-200">
                      ({activeReport.score}/{activeReport.total} correct)
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-1 text-xs font-extrabold text-amber-200">
                    <Award className="h-3.5 w-3.5" /> Grade {calculateGrade(activeReport.pct, 100)}
                  </span>
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-white/10 p-2.5 text-xs">
                {reportDelta ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-indigo-100">
                      Compared to previous {activeReport.subject} quiz ({reportDelta.previousPct}%):
                    </span>
                    <DeltaBadge delta={reportDelta.deltaPct} />
                  </div>
                ) : (
                  <p className="font-medium text-indigo-100">
                    Baseline recorded for {activeReport.subject}. Take another quiz later to measure
                    improvement!
                  </p>
                )}
              </div>
            </div>

            {/* Weak Topics Alert */}
            {activeReport.weakTopics.length > 0 ? (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3">
                <p className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Target className="h-4 w-4 text-amber-700" />
                  Topics to Revise ({activeReport.weakTopics.length})
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeReport.weakTopics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-full border border-amber-300 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-amber-900"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
                <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  100% accuracy! No weak topics detected in this {activeReport.subject} quiz.
                </span>
              </div>
            )}

            {/* Report Action Buttons */}
            <div className="mt-3 grid grid-cols-1 gap-2">
              <Button
                type="button"
                onClick={() => setTab("analytics")}
                className="min-h-11 w-full rounded-xl bg-primary text-xs font-bold text-primary-foreground"
              >
                <BarChart3 className="mr-1.5 h-4 w-4" />
                Open Improvement &amp; Analytics Screen
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => startSubjectQuiz(activeReport.subject)}
                  className="min-h-11 rounded-xl text-xs font-bold"
                >
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  Retake Quiz
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPhase("select")}
                  className="min-h-11 rounded-xl text-xs font-bold"
                >
                  <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                  Other Subject
                </Button>
              </div>
            </div>
          </div>

          {/* Question-by-Question Review */}
          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <h4 className="text-sm font-extrabold text-foreground">
              Answer Key &amp; Explanations
            </h4>
            <div className="mt-3 space-y-3">
              {activeReport.answers.map((ans, idx) => {
                const question = quizQuestions.find((q) => q.id === ans.questionId);
                if (!question) return null;
                const chosenLabel =
                  ans.selectedIndex !== null
                    ? (question.options[ans.selectedIndex] ?? "N/A")
                    : "Not answered";
                const correctLabel = question.options[question.correctIndex] ?? "N/A";
                return (
                  <div
                    key={`${activeReport.id}-${ans.questionId}`}
                    className={cn(
                      "rounded-xl border p-3",
                      ans.isCorrect
                        ? "border-emerald-200 bg-emerald-50/40"
                        : "border-rose-200 bg-rose-50/40",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-muted-foreground">
                        Q{idx + 1} &bull; {question.topic}
                      </span>
                      {ans.isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700">
                          <XCircle className="h-3.5 w-3.5" /> Needs Review
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs font-bold leading-snug text-foreground">
                      {question.question}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-700">
                      <span className="font-semibold">Your answer: </span>
                      <span
                        className={cn(
                          "font-bold",
                          ans.isCorrect ? "text-emerald-700" : "text-rose-700",
                        )}
                      >
                        {chosenLabel}
                      </span>
                    </p>
                    {!ans.isCorrect && (
                      <p className="mt-0.5 text-xs text-slate-700">
                        <span className="font-semibold">Correct answer: </span>
                        <span className="font-bold text-emerald-700">{correctLabel}</span>
                      </p>
                    )}
                    <p className="mt-2 rounded-lg bg-white/90 px-2.5 py-2 text-[11px] leading-relaxed text-slate-700">
                      <span className="font-bold text-indigo-900">Explanation: </span>
                      {question.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PREVIOUS QUIZZES & IMPROVEMENT ANALYTICS SCREEN */}
      {tab === "analytics" && (
        <div className="space-y-3.5">
          {/* KPI Summary Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm">
              <p className="text-[11px] font-semibold text-muted-foreground">Quizzes Completed</p>
              <p className="mt-1 text-2xl font-black text-foreground">{analytics.totalAttempts}</p>
              <p className="mt-0.5 text-[11px] font-medium text-indigo-700">
                {analytics.subjectsPracticed} of 7 subjects practiced
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm">
              <p className="text-[11px] font-semibold text-muted-foreground">Improvement Trend</p>
              <div className="mt-1 flex items-center gap-1.5">
                <p
                  className={cn(
                    "text-2xl font-black",
                    (analytics.overallImprovementDelta ?? 0) >= 0
                      ? "text-emerald-600"
                      : "text-rose-600",
                  )}
                >
                  {analytics.overallImprovementDelta === null
                    ? "--"
                    : `${analytics.overallImprovementDelta >= 0 ? "+" : ""}${
                        analytics.overallImprovementDelta
                      }%`}
                </p>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                {analytics.chronologicalAttempts.length >= 2
                  ? `${analytics.chronologicalAttempts[0]?.pct}% → ${analytics.latestPct}%`
                  : "First attempt baseline"}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm">
              <p className="text-[11px] font-semibold text-muted-foreground">Average Score</p>
              <p className="mt-1 text-2xl font-black text-primary">
                {analytics.overallAveragePct}%
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                Grade {calculateGrade(analytics.overallAveragePct, 100)} overall
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm">
              <p className="text-[11px] font-semibold text-muted-foreground">Strongest Subject</p>
              <p className="mt-1 truncate text-lg font-black text-foreground">
                {analytics.bestSubject?.subject ?? "—"}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-emerald-700">
                {analytics.bestSubject?.latestPct !== null &&
                analytics.bestSubject?.latestPct !== undefined
                  ? `Latest ${analytics.bestSubject.latestPct}%`
                  : "Take a quiz yet"}
              </p>
            </div>
          </div>

          {/* Chronological Score Progression Chart */}
          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-foreground">
                  Score Progression Over Time
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Previous quizzes plotted chronologically
                </p>
              </div>
              {analytics.overallImprovementDelta !== null && (
                <DeltaBadge delta={analytics.overallImprovementDelta} />
              )}
            </div>
            <div className="mt-3">
              <ScoreTrendChart attempts={analytics.chronologicalAttempts} />
            </div>
          </div>

          {/* Subject-wise Mastery & Growth */}
          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <h3 className="text-sm font-extrabold text-foreground">Subject Mastery &amp; Growth</h3>
            <p className="text-[11px] text-muted-foreground">
              First attempt vs latest score across all school subjects
            </p>

            <div className="mt-3 space-y-2.5">
              {analytics.subjectMastery.map((row) => {
                const pct = row.latestPct ?? 0;
                return (
                  <div
                    key={row.subject}
                    className="rounded-xl border border-border/80 bg-slate-50/60 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-foreground">{row.subject}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {row.attemptsCount === 0
                            ? "Not practiced yet"
                            : row.attemptsCount === 1
                              ? `1 quiz taken • Score ${row.latestPct}%`
                              : `${row.attemptsCount} quizzes • ${row.firstPct}% → ${row.latestPct}%`}
                        </p>
                      </div>
                      {row.attemptsCount === 0 ? (
                        <button
                          type="button"
                          onClick={() => startSubjectQuiz(row.subject)}
                          className="min-h-9 shrink-0 rounded-lg bg-primary/10 px-3 text-[11px] font-bold text-primary hover:bg-primary/20"
                        >
                          Practice
                        </button>
                      ) : (
                        <DeltaBadge delta={row.deltaPct} />
                      )}
                    </div>

                    {row.attemptsCount > 0 && (
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            pct >= 80
                              ? "bg-emerald-500"
                              : pct >= 55
                                ? "bg-indigo-600"
                                : "bg-amber-500",
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weak / Focus Topics */}
          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-foreground">
              <Target className="h-4 w-4 text-amber-600" />
              Focus Topics to Improve
            </h3>
            {analytics.focusTopics.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Great job! No weak topics flagged from your quiz history.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {analytics.focusTopics.slice(0, 5).map((item) => (
                  <div
                    key={`${item.subject}-${item.topic}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/60 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-foreground">{item.topic}</p>
                      <p className="text-[11px] text-amber-900">
                        {item.subject} &bull; Missed {item.missCount}{" "}
                        {item.missCount === 1 ? "time" : "times"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startSubjectQuiz(item.subject)}
                      className="min-h-9 shrink-0 rounded-lg bg-amber-600 px-2.5 text-[11px] font-bold text-white hover:bg-amber-700"
                    >
                      Practice
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Past Quiz Attempts History */}
          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-foreground">
              <History className="h-4 w-4 text-primary" />
              Previous Quiz Reports ({analytics.totalAttempts})
            </h3>
            <div className="mt-3 space-y-2.5">
              {analytics.reverseChronologicalAttempts.map((attempt) => {
                const delta = getPreviousSubjectDelta(
                  quizAttempts,
                  student.id,
                  attempt.subject,
                  attempt.id,
                );
                return (
                  <div
                    key={attempt.id}
                    className="rounded-xl border border-border/80 bg-slate-50/70 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-extrabold text-foreground">
                            {attempt.subject} Quiz
                          </span>
                          <DeltaBadge delta={delta?.deltaPct ?? null} />
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {formatShortDate(attempt.date)} &bull; {attempt.score}/{attempt.total}{" "}
                          correct ({attempt.pct}
                          %) &bull; Grade {calculateGrade(attempt.pct, 100)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openSavedAttemptReport(attempt)}
                        className="min-h-9 shrink-0 rounded-lg border border-primary/30 bg-white px-2.5 text-[11px] font-bold text-primary hover:bg-primary/5"
                      >
                        View Report
                      </button>
                    </div>
                    {attempt.weakTopics.length > 0 && (
                      <p className="mt-1.5 text-[11px] text-amber-800">
                        Review: {attempt.weakTopics.join(", ")}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
