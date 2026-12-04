import {
  ArrowRight,
  Award,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  Send,
  Sparkles,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EXAM_SCHEDULE, LMS_MODULES, ONLINE_CLASSES } from "@/lib/erp-services-data";
import { useErp } from "@/lib/erp-store";
import type { StudentProfile } from "@/lib/erp-types";
import { cn } from "@/lib/utils";

interface StudentDashboardCardsProps {
  student: StudentProfile;
  latestPct: string;
  latestGrade: string;
  onOpenAssignments: () => void;
  onOpenLms: () => void;
  onOpenQuiz: () => void;
  onOpenResults: () => void;
  onOpenHallTicket: () => void;
}

export function StudentDashboardCards({
  student,
  latestPct,
  latestGrade,
  onOpenAssignments,
  onOpenLms,
  onOpenQuiz,
  onOpenResults,
  onOpenHallTicket,
}: StudentDashboardCardsProps) {
  const { assignments, materials, onlineClasses, quizAttempts, quizzes } = useErp();

  const classAssignments = assignments.filter((a) => a.className === student.className);
  const classQuizzes = (Array.isArray(quizzes) ? quizzes : []).filter(
    (q) => q.className.trim().toLowerCase() === student.className.trim().toLowerCase(),
  );
  const latestAssignedQuiz = classQuizzes[0];
  const pendingCount = classAssignments.filter((a) => a.status === "Pending").length;
  const submittedCount = classAssignments.filter((a) => a.status === "Submitted").length;
  const gradedCount = classAssignments.filter((a) => a.status === "Graded").length;
  const sortedAssignments = [...classAssignments].sort((a, b) => {
    const rank = { Pending: 0, Submitted: 1, Graded: 2 } as const;
    return rank[a.status] - rank[b.status];
  });

  const totalCompletedLessons = LMS_MODULES.reduce((sum, m) => sum + m.completedLessons, 0);
  const totalLessons = LMS_MODULES.reduce((sum, m) => sum + m.totalLessons, 0);
  const lmsCompletionPct =
    totalLessons > 0 ? Math.round((totalCompletedLessons / totalLessons) * 100) : 0;
  const studentQuizzesCount = quizAttempts.filter((a) => a.studentId === student.id).length;

  const nextExam = EXAM_SCHEDULE[0]!;
  const allLiveClasses =
    Array.isArray(onlineClasses) && onlineClasses.length > 0 ? onlineClasses : ONLINE_CLASSES;
  const upcomingLive =
    allLiveClasses.find((o) => o.className === student.className && o.status !== "Completed") ??
    allLiveClasses.find((o) => o.status !== "Completed") ??
    allLiveClasses[0];

  return (
    <div className="min-w-0 space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 1. ASSIGNMENTS DASHBOARD CARD */}
        <section
          aria-label="Assignments overview"
          className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-4 space-y-3 shadow-2xs"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-kpi-lavender text-primary">
                <ClipboardList className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-display text-base font-bold">Assignments</h3>
                <p className="truncate text-[11px] text-muted-foreground">
                  {pendingCount} Pending &bull; {submittedCount} Submitted &bull; {gradedCount}{" "}
                  Graded
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenAssignments}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {sortedAssignments.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-border/80 bg-background p-2.5"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-primary">
                      {item.subject}
                    </span>
                    <span className="text-[10px] font-medium text-muted-foreground">
                      {item.maxMarks} Marks &bull; Due {item.dueDate}
                    </span>
                  </div>
                  <p className="truncate text-xs font-bold text-foreground">{item.title}</p>
                </div>

                {item.status === "Graded" ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-kpi-mint px-2.5 py-1.5 text-[11px] font-bold text-status-present">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {item.obtainedMarks ?? item.maxMarks}/
                    {item.maxMarks}
                  </span>
                ) : item.status === "Submitted" ? (
                  <button
                    type="button"
                    onClick={onOpenAssignments}
                    className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg bg-sky-100 px-2.5 text-[11px] font-bold text-sky-800"
                  >
                    <Clock className="h-3 w-3" /> Submitted
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenAssignments}
                    className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg bg-primary px-2.5 text-[11px] font-bold text-primary-foreground"
                  >
                    <Send className="h-3 w-3" /> Submit
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 2. LMS LEARNING HUB DASHBOARD CARD */}
        <section
          aria-label="LMS learning hub"
          className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-4 space-y-3 shadow-2xs"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-kpi-mint text-status-present">
                <GraduationCap className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-display text-base font-bold">LMS &amp; E-Learning</h3>
                <p className="truncate text-[11px] text-muted-foreground">
                  {lmsCompletionPct}% Syllabus &bull; {materials.length} Resources &bull;{" "}
                  {classQuizzes.length > 0
                    ? `${classQuizzes.length} Assigned Quizzes`
                    : `${studentQuizzesCount} Quizzes`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenLms}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary hover:underline"
            >
              Open LMS <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {upcomingLive && (
            <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 p-2.5">
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide text-indigo-700">
                  <Video className="h-3 w-3" />{" "}
                  {upcomingLive.status === "Live" ? "Live Now" : "Live Class"} &bull;{" "}
                  {upcomingLive.platform}
                </span>
                <p className="truncate text-xs font-bold text-indigo-950">{upcomingLive.title}</p>
                <p className="truncate text-[11px] text-indigo-700">
                  {upcomingLive.subject} &bull; {upcomingLive.time}
                </p>
              </div>
              <a
                href={upcomingLive.link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  toast.info(`Opening ${upcomingLive.platform}: ${upcomingLive.title}`)
                }
                className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg bg-primary px-3 text-xs font-bold text-primary-foreground hover:bg-primary/90"
              >
                Join {upcomingLive.platform === "Google Meet" ? "Meet" : "Zoom"}
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}

          <div className="space-y-2">
            {LMS_MODULES.slice(0, 3).map((mod) => {
              const modPct = Math.round((mod.completedLessons / mod.totalLessons) * 100);
              return (
                <div key={mod.id} className="space-y-1 rounded-xl bg-secondary/50 p-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-bold text-foreground">
                      {mod.subject}: {mod.currentUnit}
                    </span>
                    <span className="shrink-0 font-bold text-primary">{modPct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${modPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {latestAssignedQuiz && (
            <button
              type="button"
              onClick={onOpenQuiz}
              className="flex w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-violet-200 bg-violet-50/70 px-3 py-2 text-left transition-colors hover:border-violet-300"
            >
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide text-violet-700">
                  <Sparkles className="h-3 w-3" /> Latest Quiz &bull; {latestAssignedQuiz.subject}
                </span>
                <p className="truncate text-xs font-bold text-violet-950">
                  {latestAssignedQuiz.title}
                </p>
              </div>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-violet-700" />
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onOpenLms}
              className="min-h-10 rounded-xl text-xs font-bold"
            >
              <BookOpenCheck className="mr-1.5 h-3.5 w-3.5" /> Study Modules
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onOpenQuiz}
              className="min-h-10 rounded-xl text-xs font-bold"
            >
              <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Practice Quiz
            </Button>
          </div>
        </section>
      </div>

      {/* 3. EXAM DETAILS & SCHEDULE DASHBOARD CARD */}
      <section
        aria-label="Exam details and schedule"
        className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-4 space-y-3 shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-kpi-sky text-primary">
              <CalendarClock className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-display text-base font-bold">
                Exam Details &amp; Schedule
              </h3>
              <p className="text-[11px] text-muted-foreground">
                {nextExam.examTitle} &bull; Seat {nextExam.seatNo} &bull; Cumulative {latestPct}%
                (Grade {latestGrade})
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
            Hall Ticket Ready
          </span>
        </div>

        {/* Highlight Next Upcoming Exam */}
        <div className="rounded-xl bg-primary p-3 text-primary-foreground">
          <div className="flex items-center justify-between gap-2 text-[11px] text-brand-gold font-bold">
            <span>Next Scheduled Exam</span>
            <span>{nextExam.date}</span>
          </div>
          <p className="mt-0.5 font-display text-sm font-bold">
            {nextExam.subject} &bull; {nextExam.time}
          </p>
          <p className="mt-0.5 text-[11px] text-primary-foreground/80">
            {nextExam.room} &bull; {nextExam.syllabus}
          </p>
        </div>

        {/* Upcoming Papers Grid */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {EXAM_SCHEDULE.slice(0, 3).map((ex, idx) => (
            <div
              key={ex.id}
              className={cn(
                "rounded-xl border border-border p-2.5 text-xs",
                idx === 0 ? "bg-kpi-sky/35" : "bg-background",
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-extrabold text-foreground">{ex.subject}</span>
                <span className="font-semibold text-primary">{ex.date}</span>
              </div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {ex.time} &bull; {ex.room}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onOpenHallTicket}
            className="min-h-10 rounded-xl text-xs font-bold"
          >
            <FileCheck2 className="mr-1.5 h-3.5 w-3.5" /> Hall Ticket ({EXAM_SCHEDULE.length})
          </Button>
          <Button
            type="button"
            onClick={onOpenResults}
            className="min-h-10 rounded-xl text-xs font-bold"
          >
            <Award className="mr-1.5 h-3.5 w-3.5" /> 4 FAs &amp; 2 SAs
          </Button>
        </div>
      </section>
    </div>
  );
}
