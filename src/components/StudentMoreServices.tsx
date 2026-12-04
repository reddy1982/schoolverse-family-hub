import { useMemo, useState, type FormEvent } from "react";
import {
  BookMarked,
  CalendarCheck,
  Download,
  Eye,
  FileCheck2,
  HelpCircle,
  IdCard,
  MessageCircleQuestion,
  Paperclip,
  QrCode,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  INITIAL_DOUBTS,
  INITIAL_GRIEVANCES,
  INITIAL_MATERIALS,
  type GrievanceItem,
  type LeaveRequestItem,
  type StudentDoubt,
} from "@/lib/erp-services-data";
import { useErp } from "@/lib/erp-store";
import { readFileAsDataOrBlobUrl } from "@/lib/file-utils";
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
  hideNav = false,
}: {
  student: StudentProfile;
  activeService?: StudentServiceId;
  onServiceChange?: (id: StudentServiceId) => void;
  hideNav?: boolean;
}) {
  const {
    school,
    quizzes,
    quizAttempts,
    submitQuizAttempt,
    leaves: rawLeaves,
    submitStudentLeave,
    libraryBooks: rawLibraryBooks,
    hallTickets: rawHallTickets,
  } = useErp();
  const leaves = useMemo(() => (Array.isArray(rawLeaves) ? rawLeaves : []), [rawLeaves]);
  const libraryBooks = useMemo(
    () => (Array.isArray(rawLibraryBooks) ? rawLibraryBooks : []),
    [rawLibraryBooks],
  );
  const studentHallTicket = useMemo(
    () =>
      (Array.isArray(rawHallTickets) ? rawHallTickets : []).find(
        (t) => t.studentId === student.id,
      ) ?? null,
    [rawHallTickets, student.id],
  );
  const [localActive, setLocalActive] = useState<StudentServiceId>(activeService);
  const active = onServiceChange ? activeService : localActive;
  const setActive = (id: StudentServiceId) => {
    setLocalActive(id);
    onServiceChange?.(id);
  };
  const [leaveType, setLeaveType] = useState("Casual Leave");
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveDetails, setLeaveDetails] = useState("");
  const [leaveFrom, setLeaveFrom] = useState("2026-12-08");
  const [leaveTo, setLeaveTo] = useState("2026-12-09");
  const [leaveProofName, setLeaveProofName] = useState("");
  const [leaveProofUrl, setLeaveProofUrl] = useState("");
  const [proofPreview, setProofPreview] = useState<LeaveRequestItem | null>(null);
  const [doubts, setDoubts] = useState<StudentDoubt[]>(INITIAL_DOUBTS);
  const [doubtQ, setDoubtQ] = useState("");
  const [selectedQuizId, setSelectedQuizId] = useState<string>("");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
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

  const studentLeaves = useMemo(
    () =>
      leaves.filter(
        (l) =>
          l.role === "Student" &&
          (l.applicantId === student.id || l.applicant === student.name),
      ),
    [leaves, student.id, student.name],
  );

  const handleLeave = (e: FormEvent) => {
    e.preventDefault();
    if (!leaveFrom || !leaveTo) {
      toast.error("Please select start and end dates");
      return;
    }
    if (leaveTo < leaveFrom) {
      toast.error("End date cannot be before start date");
      return;
    }
    if (!leaveReason.trim()) return;
    submitStudentLeave({
      studentId: student.id,
      type: leaveType,
      fromDate: leaveFrom,
      toDate: leaveTo,
      reason: leaveReason.trim(),
      ...(leaveDetails.trim() ? { details: leaveDetails.trim() } : {}),
      ...(leaveProofName ? { proofName: leaveProofName } : {}),
      ...(leaveProofUrl ? { proofUrl: leaveProofUrl } : {}),
    });
    setLeaveReason("");
    setLeaveDetails("");
    setLeaveProofName("");
    setLeaveProofUrl("");
    toast.success(`Leave application submitted to Class Teacher (${student.className})`);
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

  const safeQuizzes = Array.isArray(quizzes) ? quizzes : [];
  const safeQuizAttempts = Array.isArray(quizAttempts) ? quizAttempts : [];
  const classQuizzes = safeQuizzes.filter((q) => q.className === student.className);
  const activeQuiz =
    classQuizzes.find((q) => q.id === selectedQuizId) ?? classQuizzes[0] ?? null;
  const activeAttempt = activeQuiz
    ? safeQuizAttempts.find(
        (a) => a.quizId === activeQuiz.id && a.studentId === student.id,
      )
    : undefined;

  return (
    <div className="space-y-4">
      {!hideNav && (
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
      )}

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
        <div className="space-y-4">
          {proofPreview && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Proof Preview - ${proofPreview.proofName ?? "Document"}`}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3"
            >
              <div className="flex max-h-[86vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xl">
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <p className="truncate text-sm font-bold">{proofPreview.proofName}</p>
                  <Button type="button" variant="outline" size="sm" onClick={() => setProofPreview(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex-1 overflow-auto p-4">
                  {proofPreview.proofUrl?.startsWith("data:image/") ? (
                    <img src={proofPreview.proofUrl} alt={proofPreview.proofName ?? "Proof"} className="max-h-[55vh] w-full rounded-xl object-contain" />
                  ) : proofPreview.proofUrl ? (
                    <iframe title={proofPreview.proofName ?? "Proof"} src={proofPreview.proofUrl} className="h-[50vh] w-full rounded-xl border border-border bg-white" />
                  ) : null}
                </div>
              </div>
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            <form onSubmit={handleLeave} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
              <div>
                <h3 className="font-display text-base font-bold">Apply for Student Leave</h3>
                <p className="text-xs text-muted-foreground">
                  {student.name} • {student.className} — sent to Class Teacher for approval
                </p>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="stu-leave-from" className="mb-1 block text-xs font-semibold">Start Date</label>
                  <Input id="stu-leave-from" aria-label="Leave start date" type="date" value={leaveFrom} onChange={(e) => setLeaveFrom(e.target.value)} required />
                </div>
                <div>
                  <label htmlFor="stu-leave-to" className="mb-1 block text-xs font-semibold">End Date</label>
                  <Input id="stu-leave-to" aria-label="Leave end date" type="date" value={leaveTo} min={leaveFrom} onChange={(e) => setLeaveTo(e.target.value)} required />
                </div>
              </div>
              <div>
                <label htmlFor="stu-leave-type" className="mb-1 block text-xs font-semibold">Leave Category</label>
                <select
                  id="stu-leave-type"
                  aria-label="Leave category"
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-xs font-semibold"
                >
                  <option value="Casual Leave">Casual Leave</option>
                  <option value="Medical Leave">Medical Leave</option>
                  <option value="Family Event / Travel">Family Event / Travel</option>
                </select>
              </div>
              <Input aria-label="Reason for leave" value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)} placeholder="Reason for leave..." required />
              <textarea
                aria-label="Additional leave details"
                rows={2}
                value={leaveDetails}
                onChange={(e) => setLeaveDetails(e.target.value)}
                placeholder="Additional details for class teacher (optional)..."
                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs"
              />
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="stu-leave-proof"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-secondary/60 px-3 py-1.5 text-xs font-semibold hover:bg-secondary"
                >
                  <Upload className="h-3.5 w-3.5 text-primary" />
                  {leaveProofName ? "Change Proof" : "Upload Supporting Proof"}
                  <input
                    id="stu-leave-proof"
                    type="file"
                    accept="image/*,.pdf,.doc,.docx"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      readFileAsDataOrBlobUrl(file, (info) => {
                        setLeaveProofName(info.name);
                        setLeaveProofUrl(info.url);
                        toast.success(`Attached: ${info.name}`);
                      });
                    }}
                  />
                </label>
                {leaveProofName && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-kpi-mint px-2.5 py-0.5 text-[11px] font-semibold text-status-present">
                    <Paperclip className="h-3 w-3" /> {leaveProofName}
                  </span>
                )}
              </div>
              <Button type="submit" className="w-full rounded-xl">Submit Leave Request</Button>
            </form>
            <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
              <h3 className="font-display text-base font-bold">Leave History ({studentLeaves.length})</h3>
              {studentLeaves.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  No leave applications submitted for {student.name} yet.
                </p>
              ) : (
                studentLeaves.map((l) => (
                  <div key={l.id} className="rounded-xl border border-border p-3 text-sm space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{l.type} • {l.fromDate} → {l.toDate}</p>
                        <p className="text-xs text-muted-foreground">{l.reason}</p>
                        {l.details && <p className="text-[11px] text-muted-foreground">{l.details}</p>}
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold",
                          l.status === "Approved"
                            ? "bg-kpi-mint text-status-present"
                            : l.status === "Rejected"
                              ? "bg-destructive/10 text-destructive"
                              : "bg-kpi-peach text-status-leave",
                        )}
                      >
                        {l.status}
                      </span>
                    </div>
                    {l.proofName && (
                      <Button type="button" variant="outline" size="sm" className="h-7 rounded-lg px-2 text-[11px]" onClick={() => setProofPreview(l)}>
                        <Eye className="mr-1 h-3 w-3" /> Proof: {l.proofName}
                      </Button>
                    )}
                    {(l.reviewedAt || l.reviewRemark) && (
                      <p className="rounded-lg bg-secondary/50 px-2.5 py-1 text-[11px] text-muted-foreground">
                        {l.status} {l.reviewedAt ? `on ${l.reviewedAt}` : ""}
                        {l.reviewedBy ? ` by ${l.reviewedBy}` : ""}
                        {l.reviewRemark ? ` — ${l.reviewRemark}` : ""}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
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
            {libraryBooks.map((b) => {
              const issuedToMe =
                b.status === "Issued" &&
                (b.issuedToStudentId === student.id || b.issuedTo === student.name);
              return (
                <div key={b.id} className="flex items-center justify-between rounded-xl border border-border p-3">
                  <div>
                    <p className="text-sm font-semibold">{b.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {b.author} • ISBN {b.isbn}
                      {issuedToMe ? " • Issued to you" : b.issuedTo ? ` • Issued (${b.issuedClassName ?? ""})` : ""}
                    </p>
                  </div>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", b.status === "Available" ? "bg-kpi-mint text-status-present" : b.fine > 0 ? "bg-destructive/10 text-destructive" : "bg-kpi-peach text-status-leave")}>
                    {b.status === "Issued"
                      ? `${issuedToMe ? "Your Due" : "Due"} ${b.dueDate ?? ""}${b.fine > 0 ? ` • Fine ₹${b.fine}` : ""}`
                      : "Available"}
                  </span>
                </div>
              );
            })}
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
        <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold">
                Practice Quizzes ({student.className})
              </h3>
              {activeQuiz && (
                <p className="text-xs text-muted-foreground">
                  {activeQuiz.subject} • {activeQuiz.unit} • {activeQuiz.topic}
                </p>
              )}
            </div>
            {activeAttempt && (
              <span className="rounded-full bg-kpi-mint px-3 py-1 text-xs font-bold text-status-present">
                Completed: {activeAttempt.score}/{activeAttempt.totalQuestions} ({activeAttempt.percentage}%)
              </span>
            )}
          </div>

          {classQuizzes.length > 0 && (
            <select
              aria-label="Select practice quiz"
              value={activeQuiz?.id ?? ""}
              onChange={(e) => {
                setSelectedQuizId(e.target.value);
                setQuizAnswers({});
              }}
              className="h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs font-semibold"
            >
              {classQuizzes.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.subject}: {q.title} ({q.questions.length} MCQs)
                </option>
              ))}
            </select>
          )}

          {!activeQuiz ? (
            <p className="text-xs text-muted-foreground">
              No quizzes assigned for {student.className} yet.
            </p>
          ) : (
            <>
              {activeQuiz.questions.map((q, idx) => (
                <div key={q.id} className="space-y-2 rounded-xl border border-border p-3.5">
                  <p className="text-sm font-semibold">{idx + 1}. {q.question}</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oi) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: oi }))}
                        className={cn(
                          "rounded-lg border px-3 py-2 text-left text-xs font-medium",
                          quizAnswers[q.id] === oi
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background",
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <Button
                type="button"
                onClick={() => {
                  const ans = activeQuiz.questions.map((q) => quizAnswers[q.id] ?? -1);
                  const res = submitQuizAttempt({
                    quizId: activeQuiz.id,
                    studentId: student.id,
                    answers: ans,
                  });
                  if (res) {
                    toast.success(`Quiz completed! Score: ${res.score}/${res.totalQuestions} (${res.percentage}%)`);
                  }
                }}
                className="rounded-xl"
              >
                {activeAttempt ? "Resubmit Quiz" : "Submit Practice Quiz"}
              </Button>
            </>
          )}
        </div>
      )}

      {active === "hallticket" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          {studentHallTicket?.status === "Released" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold">
                    {studentHallTicket.examTitle} Hall Ticket ({studentHallTicket.hallTicketNo})
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {student.name} • {student.className} • Roll No: {student.rollNo} • {studentHallTicket.examCenter}
                  </p>
                  {studentHallTicket.releasedBy && (
                    <p className="text-[11px] text-status-present font-semibold">
                      Released on {studentHallTicket.releasedAt} by {studentHallTicket.releasedBy}
                    </p>
                  )}
                </div>
                <Button size="sm" onClick={() => window.print()}>
                  <Download className="mr-1.5 h-4 w-4" /> Print
                </Button>
              </div>
              <div className="divide-y divide-border rounded-xl border border-border text-sm">
                {studentHallTicket.examSchedule.map((ex) => (
                  <div key={ex.subject} className="flex justify-between px-4 py-2.5">
                    <span className="font-semibold">{ex.subject}</span>
                    <span className="text-muted-foreground">
                      {ex.date} • {ex.time}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-2 py-4 text-center">
              <FileCheck2 className="mx-auto h-8 w-8 text-muted-foreground" />
              <h3 className="font-display text-base font-bold">Hall Ticket Not Released Yet</h3>
              <p className="text-xs text-muted-foreground">
                Status for {student.name} ({student.className}):{" "}
                <strong>{studentHallTicket?.status ?? "Pending Generation"}</strong>. It will be visible here once your Class Teacher releases the class hall tickets.
              </p>
            </div>
          )}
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