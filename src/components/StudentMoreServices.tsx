import { useState, type FormEvent } from "react";
import {
  BookMarked,
  CalendarCheck,
  Download,
  FileCheck2,
  HelpCircle,
  IdCard,
  MessageCircleQuestion,
  QrCode,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  INITIAL_DOUBTS,
  INITIAL_GRIEVANCES,
  INITIAL_LEAVES,
  INITIAL_LIBRARY_BOOKS,
  INITIAL_MATERIALS,
  PRACTICE_QUIZ,
  type GrievanceItem,
  type LeaveRequestItem,
  type StudentDoubt,
} from "@/lib/erp-services-data";
import { useErp } from "@/lib/erp-store";
import type { StudentProfile } from "@/lib/erp-types";
import { SchoolCrest } from "./SchoolCrest";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { cn } from "@/lib/utils";

export type StudentServiceId = "idcard" | "leave" | "library" | "doubts" | "quiz" | "hallticket" | "feedback";

export function StudentMoreServices({
  student,
  activeService = "idcard",
  onServiceChange,
}: {
  student: StudentProfile;
  activeService?: StudentServiceId;
  onServiceChange?: (id: StudentServiceId) => void;
}) {
  const { school } = useErp();
  const [localActive, setLocalActive] = useState<StudentServiceId>(activeService);
  const active = onServiceChange ? activeService : localActive;
  const setActive = (id: StudentServiceId) => {
    setLocalActive(id);
    onServiceChange?.(id);
  };
  const [leaves, setLeaves] = useState<LeaveRequestItem[]>(INITIAL_LEAVES.filter((l) => l.role === "Student"));
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveFrom, setLeaveFrom] = useState("08 Dec 2026");
  const [doubts, setDoubts] = useState<StudentDoubt[]>(INITIAL_DOUBTS);
  const [doubtQ, setDoubtQ] = useState("");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [grievances, setGrievances] = useState<GrievanceItem[]>(INITIAL_GRIEVANCES);
  const [grievanceSub, setGrievanceSub] = useState("");

  const services: { id: StudentServiceId; label: string; icon: typeof IdCard }[] = [
    { id: "idcard", label: "Digital ID Card", icon: IdCard },
    { id: "leave", label: "Leave Request", icon: CalendarCheck },
    { id: "library", label: "Notes & Library", icon: BookMarked },
    { id: "doubts", label: "Doubt Desk", icon: MessageCircleQuestion },
    { id: "quiz", label: "Practice Quiz", icon: Sparkles },
    { id: "hallticket", label: "Hall Ticket", icon: FileCheck2 },
    { id: "feedback", label: "Feedback", icon: HelpCircle },
  ];

  const handleLeave = (e: FormEvent) => {
    e.preventDefault();
    if (!leaveReason.trim()) return;
    setLeaves((p) => [{ id: `lv-${Date.now()}`, applicant: student.name, role: "Student", type: "Casual Leave", fromDate: leaveFrom, toDate: leaveFrom, reason: leaveReason.trim(), status: "Pending" }, ...p]);
    setLeaveReason("");
    toast.success("Leave application submitted to class teacher");
  };

  const handleDoubt = (e: FormEvent) => {
    e.preventDefault();
    if (!doubtQ.trim()) return;
    setDoubts((p) => [{ id: `dbt-${Date.now()}`, studentName: student.name, className: student.className, subject: "Mathematics", question: doubtQ.trim(), status: "Open", time: "Just now" }, ...p]);
    setDoubtQ("");
    toast.success("Doubt sent to subject teacher");
  };

  const handleGrievance = (e: FormEvent) => {
    e.preventDefault();
    if (!grievanceSub.trim()) return;
    setGrievances((p) => [{ id: `gr-${Date.now()}`, category: "Academics", subject: grievanceSub.trim(), status: "Open", date: "02 Dec 2026" }, ...p]);
    setGrievanceSub("");
    toast.success("Feedback submitted to Principal's office");
  };

  const quizScore = PRACTICE_QUIZ.reduce((acc, q) => acc + (quizAnswers[q.id] === q.correctIndex ? 1 : 0), 0);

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

      {active === "idcard" && (
        <div className="mx-auto max-w-sm overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="bg-primary p-4 text-center text-primary-foreground">
            <div className="flex justify-center"><SchoolCrest initials={school.shortName} size="md" /></div>
            <h3 className="mt-2 font-display text-base font-bold">{school.name}</h3>
            <p className="text-[11px] text-brand-gold">DIGITAL STUDENT ID • AY {school.academicYear}</p>
          </div>
          <div className="p-5 text-center space-y-3">
            <div>
              <p className="font-display text-xl font-bold">{student.name}</p>
              <p className="text-xs text-muted-foreground">{student.className} • Roll No: {student.rollNo}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-secondary/60 p-3 text-left text-xs">
              <div><span className="text-muted-foreground">Adm No:</span> <span className="font-bold">{student.admissionNo}</span></div>
              <div><span className="text-muted-foreground">Blood:</span> <span className="font-bold text-destructive">{student.bloodGroup}</span></div>
              <div className="col-span-2"><span className="text-muted-foreground">Parent:</span> <span className="font-bold">{student.parentName} ({student.parentPhone})</span></div>
            </div>
            <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-border py-3 text-xs text-muted-foreground">
              <QrCode className="h-8 w-8 text-primary" />
              <span>Verified QR • {school.code}-{student.admissionNo}</span>
            </div>
          </div>
        </div>
      )}

      {active === "leave" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <form onSubmit={handleLeave} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h3 className="font-display text-base font-bold">Apply for Student Leave</h3>
            <Input aria-label="Leave date" value={leaveFrom} onChange={(e) => setLeaveFrom(e.target.value)} placeholder="Leave date" />
            <Input aria-label="Reason for leave" value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)} placeholder="Reason for leave..." required />
            <Button type="submit" className="w-full rounded-xl">Submit Leave Request</Button>
          </form>
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
            <h3 className="font-display text-base font-bold">Leave History</h3>
            {leaves.map((l) => (
              <div key={l.id} className="flex items-center justify-between rounded-xl border border-border p-3 text-sm">
                <div>
                  <p className="font-semibold">{l.type} • {l.fromDate}</p>
                  <p className="text-xs text-muted-foreground">{l.reason}</p>
                </div>
                <span className="rounded-full bg-kpi-peach px-2.5 py-0.5 text-xs font-bold text-status-leave">{l.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "library" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
            <h3 className="font-display text-base font-bold">Study Materials & Notes</h3>
            {INITIAL_MATERIALS.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl border border-border p-3">
                <div>
                  <p className="text-sm font-semibold">{m.title}</p>
                  <p className="text-xs text-muted-foreground">{m.subject} • {m.type} • {m.uploadedBy}</p>
                </div>
                <Button size="sm" variant="outline" aria-label={`Download ${m.title}`} onClick={() => toast.info(`Opening ${m.title}`)}>
                  <Download className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
            <h3 className="font-display text-base font-bold">School Library Books</h3>
            {INITIAL_LIBRARY_BOOKS.map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-xl border border-border p-3">
                <div>
                  <p className="text-sm font-semibold">{b.title}</p>
                  <p className="text-xs text-muted-foreground">{b.author} • ISBN {b.isbn}</p>
                </div>
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", b.status === "Available" ? "bg-kpi-mint text-status-present" : "bg-kpi-peach text-status-leave")}>
                  {b.status === "Issued" ? `Due ${b.dueDate}` : "Available"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "doubts" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <form onSubmit={handleDoubt} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h3 className="font-display text-base font-bold">Ask a Subject Teacher</h3>
            <Input aria-label="Doubt question" value={doubtQ} onChange={(e) => setDoubtQ(e.target.value)} placeholder="Type your question..." required />
            <Button type="submit" className="w-full rounded-xl">Submit Doubt</Button>
          </form>
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
            <h3 className="font-display text-base font-bold">My Doubts</h3>
            {doubts.map((d) => (
              <div key={d.id} className="rounded-xl border border-border p-3 space-y-1">
                <p className="text-sm font-semibold">{d.question}</p>
                {d.reply && <p className="rounded-lg bg-kpi-mint/60 p-2 text-xs text-foreground">Reply: {d.reply}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "quiz" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Online Practice Quiz (Class X)</h3>
            {quizSubmitted && <span className="rounded-full bg-kpi-mint px-3 py-1 text-xs font-bold text-status-present">Score: {quizScore}/{PRACTICE_QUIZ.length}</span>}
          </div>
          {PRACTICE_QUIZ.map((q, idx) => (
            <div key={q.id} className="space-y-2 rounded-xl border border-border p-3.5">
              <p className="text-sm font-semibold">{idx + 1}. {q.question}</p>
              <div className="grid grid-cols-2 gap-2">
                {q.options.map((opt, oi) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: oi }))}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-left text-xs font-medium",
                      quizAnswers[q.id] === oi ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background",
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <Button onClick={() => { setQuizSubmitted(true); toast.success(`Quiz completed! Score: ${quizScore}/${PRACTICE_QUIZ.length}`); }} className="rounded-xl">
            Submit Practice Quiz
          </Button>
        </div>
      )}

      {active === "hallticket" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold">Term Exam – II Hall Ticket</h3>
              <p className="text-xs text-muted-foreground">{student.name} • {student.className} • Roll No: {student.rollNo}</p>
            </div>
            <Button size="sm" onClick={() => window.print()}><Download className="mr-1.5 h-4 w-4" /> Print</Button>
          </div>
          <div className="divide-y divide-border rounded-xl border border-border text-sm">
            {[
              { sub: "Mathematics", date: "15 Dec 2026", time: "10:00 AM – 01:00 PM" },
              { sub: "Science", date: "17 Dec 2026", time: "10:00 AM – 01:00 PM" },
              { sub: "English", date: "19 Dec 2026", time: "10:00 AM – 01:00 PM" },
            ].map((ex) => (
              <div key={ex.sub} className="flex justify-between px-4 py-2.5">
                <span className="font-semibold">{ex.sub}</span>
                <span className="text-muted-foreground">{ex.date} • {ex.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "feedback" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <form onSubmit={handleGrievance} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h3 className="font-display text-base font-bold">Parent Feedback & Complaints</h3>
            <Input aria-label="Feedback or complaint details" value={grievanceSub} onChange={(e) => setGrievanceSub(e.target.value)} placeholder="Describe your feedback or concern..." required />
            <Button type="submit" className="w-full rounded-xl">Submit to Principal</Button>
          </form>
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
            <h3 className="font-display text-base font-bold">Submitted Tickets</h3>
            {grievances.map((g) => (
              <div key={g.id} className="flex items-center justify-between rounded-xl border border-border p-3 text-sm">
                <div>
                  <p className="font-semibold">{g.subject}</p>
                  <p className="text-xs text-muted-foreground">{g.category} • {g.date}</p>
                </div>
                <span className="rounded-full bg-kpi-sky px-2.5 py-0.5 text-xs font-bold text-primary">{g.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}