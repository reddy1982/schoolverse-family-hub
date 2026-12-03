import { useState, type FormEvent } from "react";
import {
  BookOpenCheck,
  Clock,
  FileUp,
  MessageCircleQuestion,
  Sparkles,
  TrendingUp,
  Video,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import {
  INITIAL_LESSON_PLANS,
  ONLINE_CLASSES,
  type LessonPlan,
  type StudyMaterial,
} from "@/lib/erp-services-data";
import { SCHOOL_SUBJECTS } from "@/lib/erp-seed";
import { useErp } from "@/lib/erp-store";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { cn } from "@/lib/utils";

export type FacultyServiceId = "syllabus" | "materials" | "doubts" | "online" | "quiz" | "insights" | "self";

export function FacultyMoreServices({
  activeService = "syllabus",
  onServiceChange,
}: {
  activeService?: FacultyServiceId;
  onServiceChange?: (id: FacultyServiceId) => void;
}) {
  const {
    addLeaveRequest,
    materials,
    addStudyMaterial,
    doubts,
    replyStudentDoubt,
    quizQuestions,
    addQuizQuestion,
    teacherFeedbacks,
  } = useErp();
  const [localActive, setLocalActive] = useState<FacultyServiceId>(activeService);
  const active = onServiceChange ? activeService : localActive;
  const setActive = (id: FacultyServiceId) => {
    setLocalActive(id);
    onServiceChange?.(id);
  };
  const [plans, setPlans] = useState<LessonPlan[]>(INITIAL_LESSON_PLANS);
  const [matTitle, setMatTitle] = useState("");
  const [matSubject, setMatSubject] = useState<string>("Maths");
  const [matType, setMatType] = useState<StudyMaterial["type"]>("PDF Notes");
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});
  const [punchedIn, setPunchedIn] = useState(true);
  const [quizSubject, setQuizSubject] = useState<string>("Maths");
  const [quizTopic, setQuizTopic] = useState("");
  const [quizPrompt, setQuizPrompt] = useState("");
  const [quizOptA, setQuizOptA] = useState("");
  const [quizOptB, setQuizOptB] = useState("");
  const [quizOptC, setQuizOptC] = useState("");
  const [quizOptD, setQuizOptD] = useState("");
  const [quizCorrectIdx, setQuizCorrectIdx] = useState(0);
  const [quizExplanation, setQuizExplanation] = useState("");
  const [leaveDate, setLeaveDate] = useState("10 Dec 2026");
  const [leaveSub, setLeaveSub] = useState("Aravind Kumar");
  const [leaveReason, setLeaveReason] = useState("");

  const services: { id: FacultyServiceId; label: string; icon: typeof BookOpenCheck }[] = [
    { id: "syllabus", label: "Lesson Planner", icon: BookOpenCheck },
    { id: "materials", label: "Study Materials", icon: FileUp },
    { id: "doubts", label: "Doubt Desk", icon: MessageCircleQuestion },
    { id: "online", label: "Online Class", icon: Video },
    { id: "quiz", label: "Quiz Creator", icon: Sparkles },
    { id: "insights", label: "Class Insights", icon: TrendingUp },
    { id: "self", label: "Self-Service & Pay", icon: Wallet },
  ];

  const handleUploadMat = (e: FormEvent) => {
    e.preventDefault();
    if (!matTitle.trim()) return;
    addStudyMaterial({
      subject: matSubject,
      className: "Class X - A",
      title: matTitle.trim(),
      type: matType,
      uploadedBy: "Dr. Priya Menon",
    });
    setMatTitle("");
    toast.success(`Uploaded under ${matSubject} notes!`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {services.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(s.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors",
                active === s.id ? "bg-primary text-primary-foreground" : "border border-border bg-surface text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5" /> {s.label}
            </button>
          );
        })}
      </div>

      {active === "syllabus" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
          <h3 className="font-display text-base font-bold">Lesson Planner & Syllabus Tracker</h3>
          {plans.map((lp) => (
            <div key={lp.id} className="rounded-xl border border-border p-3.5 space-y-2">
              <div className="flex justify-between text-sm font-semibold">
                <span>{lp.unit} ({lp.className})</span>
                <span className="text-primary">{lp.progress}%</span>
              </div>
              <input
                type="range"
                aria-label={`${lp.unit} completion percentage`}
                min={0}
                max={100}
                value={lp.progress}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setPlans((prev) => prev.map((x) => (x.id === lp.id ? { ...x, progress: val, status: val === 100 ? "Completed" : "In Progress" } : x)));
                }}
                className="w-full accent-primary"
              />
            </div>
          ))}
        </div>
      )}

      {active === "materials" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <form onSubmit={handleUploadMat} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h3 className="font-display text-base font-bold">Upload Subject-wise Notes</h3>
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Subject"
                value={matSubject}
                onChange={(e) => setMatSubject(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {SCHOOL_SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
              <select
                aria-label="Material type"
                value={matType}
                onChange={(e) => setMatType(e.target.value as StudyMaterial["type"])}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="PDF Notes">PDF Notes</option>
                <option value="Worksheet">Worksheet</option>
                <option value="Video Link">Video Link</option>
              </select>
            </div>
            <Input aria-label="Study material title" value={matTitle} onChange={(e) => setMatTitle(e.target.value)} placeholder="e.g. Chapter 5 Revision Notes PDF" required />
            <Button type="submit" className="w-full rounded-xl">Publish Resource</Button>
          </form>
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
            <h3 className="font-display text-base font-bold">Uploaded Resources ({materials.length})</h3>
            {materials.map((m) => (
              <div key={m.id} className="rounded-xl border border-border p-3 text-sm">
                <p className="font-semibold">{m.title}</p>
                <p className="text-xs text-muted-foreground">{m.subject} • {m.className} • {m.type} • {m.date}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "doubts" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
          <h3 className="font-display text-base font-bold">Student Doubt Management Desk</h3>
          {doubts.map((d) => (
            <div key={d.id} className="rounded-xl border border-border p-3.5 space-y-2">
              <div className="flex flex-wrap justify-between gap-2 text-xs font-semibold text-primary">
                <span>
                  {d.studentName} • {d.className} • {d.subject}
                </span>
                <span>{d.status}</span>
              </div>
              <p className="text-xs font-semibold text-muted-foreground">Topic: {d.topic}</p>
              <p className="text-sm font-medium">{d.question}</p>
              {d.photoUrl && (
                <img
                  src={d.photoUrl}
                  alt={`Student photo for ${d.topic}`}
                  className="max-h-36 rounded-lg border border-border object-cover"
                />
              )}
              {!d.photoUrl && d.photoName && (
                <span className="inline-block rounded bg-secondary px-2 py-0.5 text-[11px] font-medium text-primary">
                  Photo: {d.photoName}
                </span>
              )}
              {d.reply ? (
                <p className="rounded-lg bg-kpi-mint/60 p-2 text-xs">Your reply: {d.reply}</p>
              ) : (
                <div className="flex gap-2">
                  <Input
                    aria-label={`Reply to ${d.studentName}`}
                    value={replyDraft[d.id] ?? ""}
                    onChange={(e) => setReplyDraft((p) => ({ ...p, [d.id]: e.target.value }))}
                    placeholder="Write explanation..."
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      const text = replyDraft[d.id]?.trim();
                      if (!text) return;
                      replyStudentDoubt(d.id, text);
                      toast.success("Doubt resolved!");
                    }}
                  >
                    Reply
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {active === "online" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
          <h3 className="font-display text-base font-bold">Online Classroom Sessions</h3>
          {ONLINE_CLASSES.map((oc) => (
            <div key={oc.id} className="flex items-center justify-between rounded-xl border border-border p-3.5">
              <div>
                <p className="text-sm font-semibold">{oc.title}</p>
                <p className="text-xs text-muted-foreground">{oc.time} • {oc.platform}</p>
              </div>
              <Button size="sm" onClick={() => toast.info(`Launching ${oc.platform} room...`)}>Start</Button>
            </div>
          ))}
        </div>
      )}

      {active === "quiz" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const options = [quizOptA, quizOptB, quizOptC, quizOptD].map((s) => s.trim());
            if (!quizTopic.trim() || !quizPrompt.trim() || options.some((o) => !o)) {
              toast.error("Please fill subject topic, question, and all 4 options");
              return;
            }
            addQuizQuestion({
              subject: quizSubject,
              topic: quizTopic.trim(),
              question: quizPrompt.trim(),
              options,
              correctIndex: quizCorrectIdx,
              explanation: quizExplanation.trim() || `Review ${quizTopic.trim()} in ${quizSubject}.`,
            });
            toast.success(`${quizSubject} quiz question published to Student Portal!`);
            setQuizTopic("");
            setQuizPrompt("");
            setQuizOptA("");
            setQuizOptB("");
            setQuizOptC("");
            setQuizOptD("");
            setQuizExplanation("");
          }}
          className="rounded-2xl border border-border bg-surface p-5 space-y-3 max-w-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold">Question Bank &amp; Quiz Creator</h3>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold text-primary">
              {quizQuestions.filter((q) => q.subject === quizSubject).length} {quizSubject} Qs
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SCHOOL_SUBJECTS.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setQuizSubject(sub)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-semibold transition",
                  quizSubject === sub
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground",
                )}
              >
                {sub}
              </button>
            ))}
          </div>
          <Input
            aria-label="Quiz topic"
            value={quizTopic}
            onChange={(e) => setQuizTopic(e.target.value)}
            placeholder="Topic / Chapter (e.g. Quadratic Equations)"
            required
          />
          <Input
            aria-label="Quiz question"
            value={quizPrompt}
            onChange={(e) => setQuizPrompt(e.target.value)}
            placeholder="Enter MCQ question..."
            required
          />
          <div className="grid grid-cols-2 gap-2">
            <Input aria-label="Option A" value={quizOptA} onChange={(e) => setQuizOptA(e.target.value)} placeholder="Option A" required />
            <Input aria-label="Option B" value={quizOptB} onChange={(e) => setQuizOptB(e.target.value)} placeholder="Option B" required />
            <Input aria-label="Option C" value={quizOptC} onChange={(e) => setQuizOptC(e.target.value)} placeholder="Option C" required />
            <Input aria-label="Option D" value={quizOptD} onChange={(e) => setQuizOptD(e.target.value)} placeholder="Option D" required />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-muted-foreground">Correct Option:</span>
            {["A", "B", "C", "D"].map((lbl, idx) => (
              <button
                key={lbl}
                type="button"
                onClick={() => setQuizCorrectIdx(idx)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 font-bold",
                  quizCorrectIdx === idx ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background",
                )}
              >
                {lbl}
              </button>
            ))}
          </div>
          <Input
            aria-label="Answer explanation"
            value={quizExplanation}
            onChange={(e) => setQuizExplanation(e.target.value)}
            placeholder="Brief explanation shown in student quiz report..."
          />
          <Button type="submit" className="rounded-xl">Add Question to {quizSubject} Quiz</Button>
        </form>
      )}

      {active === "insights" && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-kpi-mint p-4"><p className="text-xs text-muted-foreground">Class X-A Average</p><p className="font-display text-2xl font-bold text-status-present">93.4%</p></div>
            <div className="rounded-2xl bg-kpi-sky p-4"><p className="text-xs text-muted-foreground">Highest Score</p><p className="font-display text-2xl font-bold text-primary">98 / 100</p></div>
            <div className="rounded-2xl bg-kpi-peach p-4"><p className="text-xs text-muted-foreground">Remedial Focus</p><p className="font-display text-2xl font-bold text-status-leave">2 Students</p></div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold">
                Subject Teacher Feedback &amp; Ratings ({teacherFeedbacks.length})
              </h3>
              <div className="flex flex-wrap gap-1.5 text-xs font-bold">
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-800">
                  Excellent: {teacherFeedbacks.filter((f) => f.rating === "Excellent").length}
                </span>
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-sky-800">
                  Good: {teacherFeedbacks.filter((f) => f.rating === "Good").length}
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-800">
                  Average: {teacherFeedbacks.filter((f) => f.rating === "Average").length}
                </span>
              </div>
            </div>
            <div className="space-y-2.5">
              {teacherFeedbacks.map((fb) => (
                <div key={fb.id} className="rounded-xl border border-border p-3.5 text-sm space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">
                      {fb.subject} &bull; {fb.teacherName}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-bold",
                        fb.rating === "Excellent"
                          ? "bg-emerald-100 text-emerald-800"
                          : fb.rating === "Good"
                            ? "bg-sky-100 text-sky-800"
                            : "bg-amber-100 text-amber-800",
                      )}
                    >
                      {fb.rating}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{fb.comment}</p>
                  <p className="text-[11px] text-muted-foreground">
                    By {fb.studentName} ({fb.className}) &bull; {fb.date}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {active === "self" && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h3 className="font-display text-base font-bold flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> Biometric / App Punch</h3>
            <p className="text-sm text-muted-foreground">Status: <span className="font-bold text-status-present">{punchedIn ? "Checked In at 08:42 AM" : "Checked Out"}</span></p>
            <Button variant="outline" onClick={() => { setPunchedIn((v) => !v); toast.success(punchedIn ? "Checked out for the day" : "Checked in!"); }}>
              {punchedIn ? "Check Out" : "Check In"}
            </Button>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2">
            <h3 className="font-display text-base font-bold">Monthly Salary Slip (Nov 2026)</h3>
            <p className="font-display text-2xl font-bold text-status-present">₹62,500</p>
            <p className="text-xs text-muted-foreground">Credited on 30 Nov 2026 • PF & TDS deducted</p>
            <Button size="sm" variant="outline" onClick={() => window.print()}>Download Payslip PDF</Button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!leaveReason.trim()) return;
              addLeaveRequest({
                applicant: "Dr. Priya Menon",
                role: "Faculty",
                type: "Casual Leave",
                fromDate: leaveDate,
                toDate: leaveDate,
                returnDate: leaveDate,
                reason: leaveReason.trim(),
                substitute: leaveSub,
              });
              toast.success(`Leave requested for ${leaveDate} (Substitute: ${leaveSub})`);
              setLeaveReason("");
            }}
            className="rounded-2xl border border-border bg-surface p-5 space-y-2.5"
          >
            <h3 className="font-display text-base font-bold">Apply Leave & Substitute</h3>
            <Input aria-label="Faculty leave date" value={leaveDate} onChange={(e) => setLeaveDate(e.target.value)} placeholder="Date" />
            <Input aria-label="Suggested substitute teacher" value={leaveSub} onChange={(e) => setLeaveSub(e.target.value)} placeholder="Suggested substitute teacher" />
            <Input aria-label="Faculty leave reason" value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)} placeholder="Reason..." required />
            <Button type="submit" size="sm" className="w-full">Submit Leave</Button>
          </form>
        </div>
      )}
    </div>
  );
}