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
  INITIAL_DOUBTS,
  INITIAL_LESSON_PLANS,
  INITIAL_MATERIALS,
  ONLINE_CLASSES,
  type LessonPlan,
  type StudentDoubt,
  type StudyMaterial,
} from "@/lib/erp-services-data";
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
  const [localActive, setLocalActive] = useState<FacultyServiceId>(activeService);
  const active = onServiceChange ? activeService : localActive;
  const setActive = (id: FacultyServiceId) => {
    setLocalActive(id);
    onServiceChange?.(id);
  };
  const [plans, setPlans] = useState<LessonPlan[]>(INITIAL_LESSON_PLANS);
  const [materials, setMaterials] = useState<StudyMaterial[]>(INITIAL_MATERIALS);
  const [matTitle, setMatTitle] = useState("");
  const [doubts, setDoubts] = useState<StudentDoubt[]>(INITIAL_DOUBTS);
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});
  const [punchedIn, setPunchedIn] = useState(true);
  const [quizTitle, setQuizTitle] = useState("");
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
    setMaterials((p) => [{ id: `mat-${Date.now()}`, subject: "Mathematics", className: "Class X - A", title: matTitle.trim(), type: "PDF Notes", uploadedBy: "Dr. Priya Menon", date: "02 Dec 2026" }, ...p]);
    setMatTitle("");
    toast.success("Study material uploaded for students");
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
            <h3 className="font-display text-base font-bold">Upload Notes / Worksheet</h3>
            <Input aria-label="Study material title" value={matTitle} onChange={(e) => setMatTitle(e.target.value)} placeholder="e.g. Chapter 5 Revision Notes PDF" required />
            <Button type="submit" className="w-full rounded-xl">Publish Resource</Button>
          </form>
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
            <h3 className="font-display text-base font-bold">Uploaded Resources ({materials.length})</h3>
            {materials.map((m) => (
              <div key={m.id} className="rounded-xl border border-border p-3 text-sm">
                <p className="font-semibold">{m.title}</p>
                <p className="text-xs text-muted-foreground">{m.className} • {m.type} • {m.date}</p>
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
              <div className="flex justify-between text-xs font-semibold text-primary">
                <span>{d.studentName} • {d.className}</span>
                <span>{d.status}</span>
              </div>
              <p className="text-sm font-medium">{d.question}</p>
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
                      setDoubts((p) => p.map((x) => (x.id === d.id ? { ...x, reply: text, status: "Resolved" } : x)));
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
            if (!quizTitle.trim()) return;
            toast.success(`Quiz "${quizTitle}" published to Class X - A!`);
            setQuizTitle("");
          }}
          className="rounded-2xl border border-border bg-surface p-5 space-y-3 max-w-lg"
        >
          <h3 className="font-display text-base font-bold">Question Bank & Quiz Creator</h3>
          <Input aria-label="Quiz title" value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} placeholder="Quiz title (e.g. Unit 4 MCQ Test)" required />
          <Button type="submit" className="rounded-xl">Create & Publish Quiz</Button>
        </form>
      )}

      {active === "insights" && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-kpi-mint p-4"><p className="text-xs text-muted-foreground">Class X-A Average</p><p className="font-display text-2xl font-bold text-status-present">93.4%</p></div>
          <div className="rounded-2xl bg-kpi-sky p-4"><p className="text-xs text-muted-foreground">Highest Score</p><p className="font-display text-2xl font-bold text-primary">98 / 100</p></div>
          <div className="rounded-2xl bg-kpi-peach p-4"><p className="text-xs text-muted-foreground">Remedial Focus</p><p className="font-display text-2xl font-bold text-status-leave">2 Students</p></div>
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