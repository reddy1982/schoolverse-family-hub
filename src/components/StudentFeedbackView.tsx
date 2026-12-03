import { CheckCircle2, HelpCircle, MessageSquareHeart, Star, UserCheck } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SCHOOL_SUBJECTS } from "@/lib/erp-seed";
import {
  SUBJECT_TEACHER_MAP,
  type FeedbackRating,
  type GrievanceItem,
} from "@/lib/erp-services-data";
import { useErp } from "@/lib/erp-store";
import type { StaffMember, StudentProfile, TimetableSlot } from "@/lib/erp-types";
import { cn } from "@/lib/utils";

type FeedbackTab = "teacher" | "help";

const RATING_OPTIONS: {
  value: FeedbackRating;
  stars: number;
  hint: string;
  activeClass: string;
  badgeClass: string;
}[] = [
  {
    value: "Average",
    stars: 1,
    hint: "Needs more support",
    activeClass: "border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-400/30",
    badgeClass: "bg-amber-100 text-amber-800",
  },
  {
    value: "Good",
    stars: 2,
    hint: "Clear & helpful",
    activeClass: "border-sky-600 bg-sky-50 text-sky-900 ring-2 ring-sky-500/30",
    badgeClass: "bg-sky-100 text-sky-800",
  },
  {
    value: "Excellent",
    stars: 3,
    hint: "Outstanding teaching",
    activeClass: "border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/30",
    badgeClass: "bg-emerald-100 text-emerald-800",
  },
];

const HELP_CATEGORIES: GrievanceItem["category"][] = [
  "Academics",
  "Transport",
  "Facilities",
  "Fees",
];

function getRatingBadgeClass(rating: FeedbackRating): string {
  const matched = RATING_OPTIONS.find((r) => r.value === rating);
  return matched?.badgeClass ?? "bg-slate-100 text-slate-700";
}

function getRatingStarsCount(rating: FeedbackRating): number {
  const matched = RATING_OPTIONS.find((r) => r.value === rating);
  return matched?.stars ?? 2;
}

function resolveSubjectTeacher(
  sub: string,
  className: string,
  timetable: TimetableSlot[],
  staff: StaffMember[],
): string {
  const slotMatch = timetable.find((slot) => slot.subject === sub && slot.className === className);
  if (slotMatch?.teacher) return slotMatch.teacher;
  const mapped = SUBJECT_TEACHER_MAP[sub];
  if (mapped) return mapped;
  const staffMatch = staff.find(
    (m) => m.category === "Teaching" && m.subject.toLowerCase().includes(sub.toLowerCase()),
  );
  return staffMatch?.name ?? "Dr. Priya Menon";
}

export function StudentFeedbackView({ student }: { student: StudentProfile }) {
  const { staff, timetable, teacherFeedbacks, addTeacherFeedback, grievances, addGrievance } =
    useErp();

  const [tab, setTab] = useState<FeedbackTab>("teacher");
  const [subject, setSubject] = useState<string>("Maths");
  const [customTeacher, setCustomTeacher] = useState<string>("");
  const [rating, setRating] = useState<FeedbackRating>("Excellent");
  const [comment, setComment] = useState("");
  const [feedbackError, setFeedbackError] = useState("");

  const [helpCategory, setHelpCategory] = useState<GrievanceItem["category"]>("Academics");
  const [helpSubject, setHelpSubject] = useState("");

  const defaultTeacher = resolveSubjectTeacher(subject, student.className, timetable, staff);

  const teacherOptions = useMemo(() => {
    const names = new Set<string>([
      defaultTeacher,
      ...Object.values(SUBJECT_TEACHER_MAP),
      ...staff.filter((s) => s.category === "Teaching").map((s) => s.name),
    ]);
    return Array.from(names);
  }, [defaultTeacher, staff]);

  const activeTeacher =
    customTeacher && teacherOptions.includes(customTeacher) ? customTeacher : defaultTeacher;

  const handleSelectSubject = (sub: string) => {
    setSubject(sub);
    setCustomTeacher(resolveSubjectTeacher(sub, student.className, timetable, staff));
    setFeedbackError("");
  };

  const handleTeacherFeedbackSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFeedbackError("");
    if (!comment.trim()) {
      setFeedbackError("Please write a short feedback note for the teacher.");
      return;
    }
    addTeacherFeedback({
      studentName: student.name,
      className: student.className,
      subject,
      teacherName: activeTeacher,
      rating,
      comment: comment.trim(),
    });
    toast.success(`Feedback submitted for ${activeTeacher} (${subject} • ${rating})`);
    setComment("");
  };

  const handleGrievanceSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!helpSubject.trim()) return;
    addGrievance({
      category: helpCategory,
      subject: helpSubject.trim(),
    });
    setHelpSubject("");
    toast.success("Ticket submitted to Principal's office");
  };

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Feedback categories"
        className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-white p-1.5 shadow-sm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "teacher"}
          onClick={() => setTab("teacher")}
          className={cn(
            "flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition",
            tab === "teacher"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-foreground/75 hover:bg-muted",
          )}
        >
          <MessageSquareHeart className="h-4 w-4 shrink-0" />
          <span>Subject Teacher</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "help"}
          onClick={() => setTab("help")}
          className={cn(
            "flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold transition",
            tab === "help"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-foreground/75 hover:bg-muted",
          )}
        >
          <HelpCircle className="h-4 w-4 shrink-0" />
          <span>Campus Help</span>
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
              tab === "help" ? "bg-white/20 text-white" : "bg-primary/10 text-primary",
            )}
          >
            {grievances.length}
          </span>
        </button>
      </div>

      {tab === "teacher" ? (
        <>
          <form
            onSubmit={handleTeacherFeedbackSubmit}
            className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-sm"
          >
            <div>
              <h3 className="font-display text-base font-bold text-foreground">
                Subject Teacher Feedback &amp; Rating
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Select subject &amp; teacher, then rate teaching quality
              </p>
            </div>

            {/* 1. Subject Selection */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-foreground">1. Select Subject</Label>
              <div className="flex flex-wrap gap-1.5">
                {SCHOOL_SUBJECTS.map((sub) => {
                  const selected = subject === sub;
                  return (
                    <button
                      key={sub}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelectSubject(sub)}
                      className={cn(
                        "min-h-10 rounded-full border px-3 text-xs font-bold transition",
                        selected
                          ? "border-primary bg-primary text-primary-foreground shadow-xs"
                          : "border-border bg-background text-foreground hover:bg-muted",
                      )}
                    >
                      {sub}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Subject Teacher */}
            <div className="space-y-1.5">
              <Label htmlFor="feedback-teacher" className="text-xs font-bold text-foreground">
                2. Subject Teacher ({subject})
              </Label>
              <div className="flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2">
                <UserCheck className="h-4 w-4 shrink-0 text-primary" />
                <select
                  id="feedback-teacher"
                  aria-label="Subject teacher"
                  value={activeTeacher}
                  onChange={(e) => setCustomTeacher(e.target.value)}
                  className="min-h-8 w-full bg-transparent text-sm font-bold text-indigo-950 focus:outline-none"
                >
                  {teacherOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 3. Rating: Average | Good | Excellent */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-foreground">3. Teaching Rating</Label>
              <div role="radiogroup" aria-label="Teacher rating" className="grid grid-cols-3 gap-2">
                {RATING_OPTIONS.map((opt) => {
                  const selected = rating === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setRating(opt.value)}
                      className={cn(
                        "flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border px-1.5 py-2 text-center transition",
                        selected
                          ? opt.activeClass
                          : "border-border bg-background text-foreground hover:bg-muted/60",
                      )}
                    >
                      <span className="flex items-center gap-0.5" aria-hidden="true">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={cn(
                              "h-3.5 w-3.5",
                              n <= opt.stars
                                ? selected
                                  ? "fill-current"
                                  : "fill-amber-400 text-amber-400"
                                : "text-slate-300",
                            )}
                          />
                        ))}
                      </span>
                      <span className="text-xs font-extrabold">{opt.value}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] font-medium text-muted-foreground">
                Selected: <span className="font-bold text-foreground">{rating}</span> —{" "}
                {RATING_OPTIONS.find((r) => r.value === rating)?.hint}
              </p>
            </div>

            {/* 4. Comments */}
            <div className="space-y-1.5">
              <Label htmlFor="feedback-comment" className="text-xs font-bold text-foreground">
                4. Feedback Notes
              </Label>
              <Textarea
                id="feedback-comment"
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  if (feedbackError) setFeedbackError("");
                }}
                placeholder={`Write feedback for ${activeTeacher} (${subject})...`}
                className="min-h-20 resize-none rounded-xl bg-background text-sm"
              />
              {feedbackError && (
                <p className="text-xs font-semibold text-destructive">{feedbackError}</p>
              )}
            </div>

            <Button
              type="submit"
              className="min-h-11 w-full rounded-xl bg-primary text-sm font-bold text-primary-foreground"
            >
              Submit {subject} Teacher Feedback
            </Button>
          </form>

          {/* Submitted Subject Teacher Feedback List */}
          <div className="space-y-2.5 rounded-2xl border border-border bg-surface p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold">Submitted Teacher Feedback</h3>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold text-primary">
                {teacherFeedbacks.length}
              </span>
            </div>
            {teacherFeedbacks.map((fb) => {
              const starCount = getRatingStarsCount(fb.rating);
              return (
                <div
                  key={fb.id}
                  className="space-y-2 rounded-xl border border-border bg-background/80 p-3.5 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                          {fb.subject}
                        </span>
                        <span className="text-xs font-extrabold text-foreground">
                          {fb.teacherName}
                        </span>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold",
                        getRatingBadgeClass(fb.rating),
                      )}
                    >
                      <Star className="h-3 w-3 fill-current" />
                      {fb.rating} ({starCount}/3)
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700">{fb.comment}</p>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span>{fb.date}</span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 font-bold",
                        fb.status === "Acknowledged" ? "text-emerald-700" : "text-primary",
                      )}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {fb.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <form
            onSubmit={handleGrievanceSubmit}
            className="space-y-3 rounded-2xl border border-border bg-surface p-4 shadow-sm"
          >
            <h3 className="font-display text-base font-bold">General Help &amp; Campus Tickets</h3>
            <div className="flex flex-wrap gap-1.5">
              {HELP_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setHelpCategory(cat)}
                  className={cn(
                    "min-h-9 rounded-full border px-3 text-xs font-bold transition",
                    helpCategory === cat
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
            <Input
              aria-label="Help or complaint details"
              value={helpSubject}
              onChange={(e) => setHelpSubject(e.target.value)}
              placeholder="Describe transport, fee, or campus concern..."
              required
            />
            <Button type="submit" className="min-h-11 w-full rounded-xl">
              Submit to Principal
            </Button>
          </form>

          <div className="space-y-2.5 rounded-2xl border border-border bg-surface p-4 shadow-sm">
            <h3 className="font-display text-base font-bold">Submitted Tickets</h3>
            {grievances.map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border p-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold">{g.subject}</p>
                  <p className="text-xs text-muted-foreground">
                    {g.category} &bull; {g.date}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-kpi-sky px-2.5 py-0.5 text-xs font-bold text-primary">
                  {g.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
