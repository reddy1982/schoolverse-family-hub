import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  BookMarked,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  Camera,
  CheckCircle2,
  ClipboardList,
  Download,
  FileCheck2,
  FileText,
  GraduationCap,
  HelpCircle,
  IdCard,
  MessageCircleQuestion,
  Paperclip,
  Pencil,
  QrCode,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  EXAM_SCHEDULE,
  LMS_MODULES,
  ONLINE_CLASSES,
  type LibraryBook,
  type StudyMaterial,
} from "@/lib/erp-services-data";
import { SCHOOL_SUBJECTS } from "@/lib/erp-seed";
import { useErp } from "@/lib/erp-store";
import type { StudentProfile } from "@/lib/erp-types";
import { SchoolCrest } from "./SchoolCrest";
import { StudentAssignmentsView } from "./StudentAssignmentsView";
import { StudentFeedbackView } from "./StudentFeedbackView";
import { StudentQuizView } from "./StudentQuizView";
import { StudentReceiptsView } from "./StudentReceiptsView";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { cn } from "@/lib/utils";

export type StudentServiceId = "idcard" | "assignments" | "lms" | "exams" | "leave" | "library" | "doubts" | "quiz" | "hallticket" | "receipts" | "feedback";

const LEAVE_TYPES = ["Sick Leave", "Family Event", "Personal"] as const;

function readAttachmentFile(
  file: File,
  onReady: (name: string, dataUrl: string) => void,
) {
  if (file.type.startsWith("image/") && file.size <= 800 * 1024) {
    const reader = new FileReader();
    reader.onload = () => {
      onReady(file.name, typeof reader.result === "string" ? reader.result : "");
    };
    reader.readAsDataURL(file);
  } else {
    onReady(file.name, "");
  }
}

export function StudentMoreServices({
  student,
  activeService = "idcard",
  onServiceChange,
  hideTabs = false,
}: {
  student: StudentProfile;
  activeService?: StudentServiceId;
  onServiceChange?: (id: StudentServiceId) => void;
  hideTabs?: boolean;
}) {
  const {
    school,
    leaves,
    addLeaveRequest,
    materials,
    libraryBooks,
    requestLibraryBookAction,
    cancelLibraryBookRequest,
    doubts,
    addStudentDoubt,
  } = useErp();
  const [localActive, setLocalActive] = useState<StudentServiceId>(activeService);
  const active = onServiceChange ? activeService : localActive;
  const setActive = (id: StudentServiceId) => {
    setLocalActive(id);
    onServiceChange?.(id);
  };
  const proofInputRef = useRef<HTMLInputElement>(null);
  const doubtPhotoRef = useRef<HTMLInputElement>(null);
  const [leaveType, setLeaveType] = useState<(typeof LEAVE_TYPES)[number]>("Sick Leave");
  const [leaveStart, setLeaveStart] = useState("2026-12-08");
  const [leaveReturn, setLeaveReturn] = useState("2026-12-10");
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveProofName, setLeaveProofName] = useState("");
  const [leaveProofUrl, setLeaveProofUrl] = useState("");
  const [leaveError, setLeaveError] = useState("");
  const [noteSubject, setNoteSubject] = useState("All");
  const [libraryFilter, setLibraryFilter] = useState<"All" | "Review" | "Issued" | "Available">("All");
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [editBookAction, setEditBookAction] = useState<"take" | "return">("take");
  const [editBookBorrower, setEditBookBorrower] = useState(student.name);
  const [editBookDueDate, setEditBookDueDate] = useState("18 Dec 2026");
  const [doubtSubject, setDoubtSubject] = useState<string>("Maths");
  const [doubtTopic, setDoubtTopic] = useState("");
  const [doubtQ, setDoubtQ] = useState("");
  const [doubtPhotoName, setDoubtPhotoName] = useState("");
  const [doubtPhotoUrl, setDoubtPhotoUrl] = useState("");
  const [doubtError, setDoubtError] = useState("");

  const studentLeaves = leaves.filter((l) => l.role === "Student" && l.applicant === student.name);
  const subjects = [...SCHOOL_SUBJECTS];
  const visibleMaterials =
    noteSubject === "All" ? materials : materials.filter((m) => m.subject === noteSubject);
  const groupedMaterials = visibleMaterials.reduce<Record<string, StudyMaterial[]>>((acc, item) => {
    const list = acc[item.subject] ?? [];
    list.push(item);
    acc[item.subject] = list;
    return acc;
  }, {});

  const reviewCount = libraryBooks.filter((b) => Boolean(b.pendingAction)).length;
  const takenCount = libraryBooks.filter((b) => b.status === "Issued").length;
  const availableCount = libraryBooks.filter((b) => b.status === "Available").length;
  const visibleBooks =
    libraryFilter === "All"
      ? libraryBooks
      : libraryFilter === "Review"
        ? libraryBooks.filter((b) => Boolean(b.pendingAction))
        : libraryBooks.filter((b) => b.status === libraryFilter);

  const startEditingBook = (book: LibraryBook) => {
    setEditingBookId(book.id);
    setEditBookAction(book.status === "Issued" ? "return" : "take");
    setEditBookBorrower(book.requestedBy ?? book.issuedTo ?? student.name);
    setEditBookDueDate(book.requestedDueDate ?? book.dueDate ?? "18 Dec 2026");
  };

  const submitBookEditForReview = (book: LibraryBook) => {
    requestLibraryBookAction(
      book.id,
      editBookAction,
      editBookBorrower.trim() || student.name,
      editBookDueDate.trim() || "18 Dec 2026",
    );
    toast.success(
      editBookAction === "take"
        ? `Take request for "${book.title}" sent to Librarian for review`
        : `Return submission for "${book.title}" sent to Librarian for review`,
    );
    setEditingBookId(null);
  };

  const services: { id: StudentServiceId; label: string; icon: typeof IdCard }[] = [
    { id: "idcard", label: "Digital ID Card", icon: IdCard },
    { id: "assignments", label: "Assignments", icon: ClipboardList },
    { id: "lms", label: "LMS", icon: GraduationCap },
    { id: "exams", label: "Exam Details", icon: CalendarClock },
    { id: "leave", label: "Leave Request", icon: CalendarCheck },
    { id: "library", label: "Notes & Library", icon: BookMarked },
    { id: "doubts", label: "Doubt Desk", icon: MessageCircleQuestion },
    { id: "quiz", label: "Practice Quiz", icon: Sparkles },
    { id: "hallticket", label: "Hall Ticket", icon: FileCheck2 },
    { id: "receipts", label: "Online Receipts", icon: Download },
    { id: "feedback", label: "Feedback", icon: HelpCircle },
  ];

  const handleProofFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readAttachmentFile(file, (name, url) => {
      setLeaveProofName(name);
      setLeaveProofUrl(url);
    });
  };

  const clearProof = () => {
    setLeaveProofName("");
    setLeaveProofUrl("");
    if (proofInputRef.current) proofInputRef.current.value = "";
  };

  const handleDoubtPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readAttachmentFile(file, (name, url) => {
      setDoubtPhotoName(name);
      setDoubtPhotoUrl(url);
    });
  };

  const clearDoubtPhoto = () => {
    setDoubtPhotoName("");
    setDoubtPhotoUrl("");
    if (doubtPhotoRef.current) doubtPhotoRef.current.value = "";
  };

  const handleLeave = (e: FormEvent) => {
    e.preventDefault();
    setLeaveError("");
    if (!leaveStart || !leaveReturn) {
      setLeaveError("Please select both Start Date and Date of Return to school.");
      return;
    }
    if (leaveReturn < leaveStart) {
      setLeaveError("Date of Return to school cannot be earlier than Start Date.");
      return;
    }
    if (!leaveReason.trim()) {
      setLeaveError("Please enter the reason for leave.");
      return;
    }

    addLeaveRequest({
      applicant: student.name,
      role: "Student",
      type: leaveType,
      fromDate: leaveStart,
      toDate: leaveReturn,
      returnDate: leaveReturn,
      reason: leaveReason.trim(),
      ...(leaveProofName ? { proofName: leaveProofName } : {}),
      ...(leaveProofUrl ? { proofUrl: leaveProofUrl } : {}),
    });

    setLeaveReason("");
    clearProof();
    toast.success("Leave application submitted to class teacher");
  };

  const handleDoubt = (e: FormEvent) => {
    e.preventDefault();
    setDoubtError("");
    if (!doubtTopic.trim()) {
      setDoubtError("Please enter the topic or chapter name.");
      return;
    }
    if (!doubtQ.trim()) {
      setDoubtError("Please write your doubt or question.");
      return;
    }
    addStudentDoubt({
      studentName: student.name,
      className: student.className,
      subject: doubtSubject,
      topic: doubtTopic.trim(),
      question: doubtQ.trim(),
      ...(doubtPhotoName ? { photoName: doubtPhotoName } : {}),
      ...(doubtPhotoUrl ? { photoUrl: doubtPhotoUrl } : {}),
    });
    setDoubtTopic("");
    setDoubtQ("");
    clearDoubtPhoto();
    toast.success(`Doubt sent to ${doubtSubject} teacher!`);
  };

  return (
    <div className="space-y-4">
      {!hideTabs && (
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
        <div className="grid gap-4 lg:grid-cols-2">
          <form onSubmit={handleLeave} noValidate className="rounded-2xl border border-border bg-surface p-5 space-y-4">
            <div>
              <h3 className="font-display text-base font-bold">Apply for Student Leave</h3>
              <p className="text-xs text-muted-foreground">Submit dates, reason, and supporting proof to your class teacher</p>
            </div>

            <div className="space-y-1.5">
              <Label>Leave Type</Label>
              <div className="grid grid-cols-3 gap-1.5">
                {LEAVE_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setLeaveType(t)}
                    className={cn(
                      "min-h-9 rounded-xl border px-2 py-1.5 text-xs font-semibold transition-colors",
                      leaveType === t
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-accent",
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="leave-start">
                  Start Date <span aria-hidden="true">*</span>
                </Label>
                <Input
                  id="leave-start"
                  name="startDate"
                  type="date"
                  value={leaveStart}
                  onChange={(e) => {
                    const next = e.target.value;
                    setLeaveStart(next);
                    if (leaveReturn < next) setLeaveReturn(next);
                    setLeaveError("");
                  }}
                  required
                  className="h-11 text-base sm:text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="leave-return">
                  Date of Return to School <span aria-hidden="true">*</span>
                </Label>
                <Input
                  id="leave-return"
                  name="returnDate"
                  type="date"
                  min={leaveStart}
                  value={leaveReturn}
                  onChange={(e) => {
                    setLeaveReturn(e.target.value);
                    setLeaveError("");
                  }}
                  required
                  className="h-11 text-base sm:text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="leave-reason">
                Reason for Leave <span aria-hidden="true">*</span>
              </Label>
              <Textarea
                id="leave-reason"
                name="reason"
                value={leaveReason}
                onChange={(e) => {
                  setLeaveReason(e.target.value);
                  setLeaveError("");
                }}
                placeholder="Explain the reason for absence..."
                rows={3}
                required
                className="text-base sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="leave-proof">Proof Document (Medical Note / Parent Letter)</Label>
              <input
                ref={proofInputRef}
                id="leave-proof"
                name="proof"
                type="file"
                accept="image/*,.pdf"
                onChange={handleProofFile}
                className="sr-only"
              />
              {leaveProofName ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-primary/30 bg-kpi-sky/50 px-3 py-2.5 text-xs">
                  <span className="flex min-w-0 items-center gap-2 font-semibold text-foreground">
                    <FileText className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate">{leaveProofName}</span>
                  </span>
                  <button
                    type="button"
                    onClick={clearProof}
                    aria-label="Remove attached proof"
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-surface text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="leave-proof"
                  className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background px-3 py-2.5 text-xs font-semibold text-primary transition-colors hover:border-primary/50 hover:bg-accent/50"
                >
                  <Paperclip className="h-4 w-4" />
                  Attach Proof (Photo or PDF)
                </label>
              )}
            </div>

            {leaveError && (
              <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {leaveError}
              </p>
            )}

            <Button type="submit" className="h-11 w-full rounded-xl font-semibold">
              Submit Leave Request
            </Button>
          </form>

          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold">Leave History</h3>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary">
                {studentLeaves.length} Requests
              </span>
            </div>
            {studentLeaves.map((l) => (
              <div key={l.id} className="rounded-xl border border-border p-3.5 space-y-2 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{l.type}</p>
                    <p className="text-xs text-muted-foreground">
                      Start: <span className="font-medium text-foreground">{l.fromDate}</span> • Return:{" "}
                      <span className="font-medium text-foreground">{l.returnDate}</span>
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-xs font-bold",
                      l.status === "Approved"
                        ? "bg-kpi-mint text-status-present"
                        : l.status === "Rejected"
                          ? "bg-destructive/10 text-status-absent"
                          : "bg-kpi-peach text-status-leave",
                    )}
                  >
                    {l.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{l.reason}</p>
                {l.proofName && (
                  <div className="space-y-1.5 pt-0.5">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1 text-[11px] font-semibold text-primary">
                      <Paperclip className="h-3 w-3" /> Proof: {l.proofName}
                    </span>
                    {l.proofUrl && (
                      <img
                        src={l.proofUrl}
                        alt={`Proof for ${l.type}`}
                        className="max-h-28 rounded-lg border border-border object-cover"
                      />
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "library" && (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Subject-wise Notes */}
          <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold">Subject-wise Notes</h3>
                <p className="text-xs text-muted-foreground">PDF notes, worksheets &amp; revision videos</p>
              </div>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary">
                {visibleMaterials.length} Notes
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(["All", ...subjects] as const).map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setNoteSubject(subj)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                    noteSubject === subj
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-foreground hover:bg-accent",
                  )}
                >
                  {subj}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {Object.entries(groupedMaterials).map(([subjectName, items]) => (
                <div key={subjectName} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-kpi-lavender px-2.5 py-0.5 text-xs font-bold text-primary">
                      <BookOpen className="h-3 w-3" />
                      {subjectName}
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {items.length} file{items.length === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {items.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-border p-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{m.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {m.type} • {m.uploadedBy} • {m.date}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          aria-label={`Download ${m.title}`}
                          onClick={() => toast.info(`Opening ${m.title}`)}
                          className="shrink-0"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Editable School Library Books (Under Review -> Librarian Approval) */}
          <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold">School Library Books</h3>
                <p className="text-xs text-muted-foreground">
                  Taken or submitted books go under review for Librarian approval
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                {reviewCount > 0 && (
                  <span className="rounded-full bg-kpi-sky px-2 py-0.5 text-primary">
                    {reviewCount} Under Review
                  </span>
                )}
                <span className="rounded-full bg-kpi-peach px-2 py-0.5 text-status-leave">
                  {takenCount} Taken
                </span>
                <span className="rounded-full bg-kpi-mint px-2 py-0.5 text-status-present">
                  {availableCount} Free
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "All", label: `All (${libraryBooks.length})` },
                  { id: "Review", label: `Under Review (${reviewCount})` },
                  { id: "Issued", label: `Taken (${takenCount})` },
                  { id: "Available", label: `Available (${availableCount})` },
                ] as const
              ).map((tabItem) => (
                <button
                  key={tabItem.id}
                  type="button"
                  onClick={() => setLibraryFilter(tabItem.id)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                    libraryFilter === tabItem.id
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-foreground hover:bg-accent",
                  )}
                >
                  {tabItem.label}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {visibleBooks.map((b) => {
                const isIssued = b.status === "Issued";
                const isUnderReview = Boolean(b.pendingAction);
                const isEditing = editingBookId === b.id;

                return (
                  <div
                    key={b.id}
                    className={cn(
                      "rounded-xl border p-3.5 space-y-2.5",
                      isUnderReview ? "border-primary/40 bg-kpi-sky/25" : "border-border",
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{b.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {b.author} • ISBN {b.isbn}
                        </p>
                        {isIssued && (
                          <p className="mt-0.5 text-xs font-medium text-foreground">
                            Taken by <span className="font-bold">{b.issuedTo}</span> • Due {b.dueDate}
                          </p>
                        )}
                        {isUnderReview && (
                          <p className="mt-1 text-xs font-semibold text-primary">
                            {b.pendingAction === "take"
                              ? `Take requested by ${b.requestedBy} (Due ${b.requestedDueDate}) — awaiting Librarian`
                              : `Book return submitted by ${b.requestedBy} — awaiting Librarian`}
                          </p>
                        )}
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold",
                          isUnderReview
                            ? "bg-kpi-sky text-primary"
                            : !isIssued
                              ? "bg-kpi-mint text-status-present"
                              : b.fine > 0
                                ? "bg-destructive/10 text-destructive"
                                : "bg-kpi-peach text-status-leave",
                        )}
                      >
                        {isUnderReview
                          ? b.pendingAction === "take"
                            ? "Under Review (Take)"
                            : "Under Review (Submitted)"
                          : !isIssued
                            ? "Available"
                            : b.fine > 0
                              ? `Taken • Fine ₹${b.fine}`
                              : "Taken"}
                      </span>
                    </div>

                    {isUnderReview ? (
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="text-[11px] font-medium text-muted-foreground">
                          Pending Librarian approval
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            cancelLibraryBookRequest(b.id);
                            toast.info(`Cancelled review request for "${b.title}"`);
                          }}
                        >
                          Cancel Request
                        </Button>
                      </div>
                    ) : isEditing ? (
                      <div className="space-y-2.5 rounded-xl border border-border bg-secondary/40 p-3">
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditBookAction("take")}
                            className={cn(
                              "min-h-9 rounded-lg border text-xs font-semibold",
                              editBookAction === "take"
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-surface text-foreground",
                            )}
                          >
                            Book Taken
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditBookAction("return")}
                            className={cn(
                              "min-h-9 rounded-lg border text-xs font-semibold",
                              editBookAction === "return"
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-surface text-foreground",
                            )}
                          >
                            Book Submitted
                          </button>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-2">
                          <div className="space-y-1">
                            <Label htmlFor={`borrower-${b.id}`} className="text-xs">
                              Student Name
                            </Label>
                            <Input
                              id={`borrower-${b.id}`}
                              value={editBookBorrower}
                              onChange={(e) => setEditBookBorrower(e.target.value)}
                              className="h-9 text-xs"
                            />
                          </div>
                          {editBookAction === "take" && (
                            <div className="space-y-1">
                              <Label htmlFor={`due-${b.id}`} className="text-xs">
                                Expected Return Date
                              </Label>
                              <Input
                                id={`due-${b.id}`}
                                value={editBookDueDate}
                                onChange={(e) => setEditBookDueDate(e.target.value)}
                                placeholder="e.g. 18 Dec 2026"
                                className="h-9 text-xs"
                              />
                            </div>
                          )}
                        </div>

                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingBookId(null)}
                          >
                            Cancel
                          </Button>
                          <Button type="button" size="sm" onClick={() => submitBookEditForReview(b)}>
                            Send for Librarian Review
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => startEditingBook(b)}
                        >
                          <Pencil className="mr-1.5 h-3 w-3" />
                          Edit
                        </Button>
                        {isIssued ? (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              requestLibraryBookAction(b.id, "return", b.issuedTo ?? student.name);
                              toast.success(`Return submitted for Librarian review`);
                            }}
                          >
                            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                            Book Submitted
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              requestLibraryBookAction(b.id, "take", student.name, "18 Dec 2026");
                              toast.success(`Take request sent for Librarian review`);
                            }}
                          >
                            Take Book
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {active === "doubts" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <form onSubmit={handleDoubt} noValidate className="rounded-2xl border border-border bg-surface p-5 space-y-4">
            <div>
              <h3 className="font-display text-base font-bold">Ask a Subject Teacher</h3>
              <p className="text-xs text-muted-foreground">Select a subject, enter the topic, and attach a photo if needed</p>
            </div>

            <div className="space-y-1.5">
              <Label>
                Select Subject <span aria-hidden="true">*</span>
              </Label>
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Select subject for doubt">
                {SCHOOL_SUBJECTS.map((subj) => {
                  const selected = doubtSubject === subj;
                  return (
                    <button
                      key={subj}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setDoubtSubject(subj)}
                      className={cn(
                        "min-h-9 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                        selected
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-background text-foreground hover:bg-accent",
                      )}
                    >
                      {subj}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doubt-topic">
                Topic / Chapter <span aria-hidden="true">*</span>
              </Label>
              <Input
                id="doubt-topic"
                name="topic"
                value={doubtTopic}
                onChange={(e) => {
                  setDoubtTopic(e.target.value);
                  setDoubtError("");
                }}
                placeholder="e.g. Quadratic Equations — Exercise 4.3"
                required
                className="h-11 text-base sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doubt-question">
                Your Doubt <span aria-hidden="true">*</span>
              </Label>
              <Textarea
                id="doubt-question"
                name="question"
                value={doubtQ}
                onChange={(e) => {
                  setDoubtQ(e.target.value);
                  setDoubtError("");
                }}
                placeholder="Explain your question or which step is confusing..."
                rows={3}
                required
                className="text-base sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doubt-photo">Photo of Notebook / Question (Optional)</Label>
              <input
                ref={doubtPhotoRef}
                id="doubt-photo"
                name="photo"
                type="file"
                accept="image/*"
                onChange={handleDoubtPhoto}
                className="sr-only"
              />
              {doubtPhotoName ? (
                <div className="space-y-2 rounded-xl border border-primary/30 bg-kpi-sky/40 p-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex min-w-0 items-center gap-1.5 font-semibold text-foreground">
                      <Camera className="h-4 w-4 shrink-0 text-primary" />
                      <span className="truncate">{doubtPhotoName}</span>
                    </span>
                    <button
                      type="button"
                      onClick={clearDoubtPhoto}
                      aria-label="Remove doubt photo"
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-surface text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {doubtPhotoUrl && (
                    <img
                      src={doubtPhotoUrl}
                      alt="Attached doubt preview"
                      className="max-h-36 w-full rounded-lg border border-border object-cover"
                    />
                  )}
                </div>
              ) : (
                <label
                  htmlFor="doubt-photo"
                  className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background px-3 py-2.5 text-xs font-semibold text-primary transition-colors hover:border-primary/50 hover:bg-accent/50"
                >
                  <Camera className="h-4 w-4" />
                  Add Photo (Optional)
                </label>
              )}
            </div>

            {doubtError && (
              <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {doubtError}
              </p>
            )}

            <Button type="submit" className="h-11 w-full rounded-xl font-semibold">
              Submit Doubt ({doubtSubject})
            </Button>
          </form>

          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold">My Doubts</h3>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary">
                {doubts.length} Doubts
              </span>
            </div>
            {doubts.map((d) => (
              <div key={d.id} className="rounded-xl border border-border p-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-kpi-lavender px-2.5 py-0.5 text-[11px] font-bold text-primary">
                      {d.subject}
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">{d.time}</span>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-bold",
                      d.status === "Resolved"
                        ? "bg-kpi-mint text-status-present"
                        : "bg-kpi-peach text-status-leave",
                    )}
                  >
                    {d.status}
                  </span>
                </div>
                <p className="text-xs font-semibold text-primary">Topic: {d.topic}</p>
                <p className="text-sm font-medium">{d.question}</p>
                {d.photoUrl && (
                  <img
                    src={d.photoUrl}
                    alt={`Photo for ${d.topic}`}
                    className="max-h-36 rounded-lg border border-border object-cover"
                  />
                )}
                {!d.photoUrl && d.photoName && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2 py-0.5 text-[11px] font-medium text-primary">
                    <Camera className="h-3 w-3" /> {d.photoName}
                  </span>
                )}
                {d.reply && (
                  <p className="rounded-lg bg-kpi-mint/60 p-2.5 text-xs text-foreground">
                    Teacher Reply: {d.reply}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "quiz" && <StudentQuizView student={student} />}

      {active === "lms" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold">Live Online Classes</h3>
                <p className="text-xs text-muted-foreground">Interactive subject sessions for {student.className}</p>
              </div>
              <span className="rounded-full bg-kpi-sky px-2.5 py-0.5 text-xs font-bold text-primary">
                {ONLINE_CLASSES.length} Scheduled
              </span>
            </div>
            <div className="space-y-2">
              {ONLINE_CLASSES.map((oc) => (
                <div key={oc.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{oc.title}</p>
                    <p className="text-xs text-muted-foreground">{oc.time} &bull; {oc.platform}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => toast.info(`Joining ${oc.platform}: ${oc.title}`)}
                    className="min-h-9 shrink-0 rounded-lg"
                  >
                    <Video className="mr-1.5 h-3.5 w-3.5" /> Join
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold">Subject LMS Modules</h3>
                <p className="text-xs text-muted-foreground">Chapter progress &amp; digital resources across all 7 subjects</p>
              </div>
              <button
                type="button"
                onClick={() => setActive("library")}
                className="text-xs font-bold text-primary hover:underline"
              >
                All Notes &rarr;
              </button>
            </div>
            <div className="space-y-2.5">
              {LMS_MODULES.map((mod) => {
                const modPct = Math.round((mod.completedLessons / mod.totalLessons) * 100);
                const subMaterials = materials.filter((m) => m.subject === mod.subject).length;
                return (
                  <div key={mod.id} className="space-y-2 rounded-xl border border-border bg-background p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold text-primary">
                            {mod.subject}
                          </span>
                          <span className="text-[11px] text-muted-foreground">{mod.teacher}</span>
                        </div>
                        <p className="mt-1 text-xs font-bold text-foreground">{mod.currentUnit}</p>
                      </div>
                      <span className="shrink-0 text-xs font-extrabold text-primary">{modPct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${modPct}%` }} />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{mod.completedLessons}/{mod.totalLessons} Lessons &bull; {subMaterials} Files</span>
                      <button
                        type="button"
                        onClick={() => setActive("quiz")}
                        className="font-bold text-primary hover:underline"
                      >
                        Practice Quiz &rarr;
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {active === "exams" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-primary p-4 text-primary-foreground space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-brand-gold">Upcoming Board Assessment</span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
                {EXAM_SCHEDULE.length} Papers
              </span>
            </div>
            <h3 className="font-display text-lg font-bold">Term Exam – II / Pre-Board Schedule</h3>
            <p className="text-xs text-primary-foreground/85">
              {student.name} &bull; {student.className} &bull; Roll No: {student.rollNo} &bull; Seat {EXAM_SCHEDULE[0]?.seatNo}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-base font-bold">Exam Timetable &amp; Syllabus</h4>
              <Button size="sm" variant="outline" onClick={() => setActive("hallticket")}>
                <FileCheck2 className="mr-1.5 h-3.5 w-3.5" /> Hall Ticket
              </Button>
            </div>
            <div className="space-y-2.5">
              {EXAM_SCHEDULE.map((ex, idx) => (
                <div
                  key={ex.id}
                  className={cn(
                    "rounded-xl border border-border p-3 space-y-1 text-sm",
                    idx === 0 ? "border-primary/40 bg-kpi-sky/30" : "bg-background",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-bold text-foreground">{ex.subject}</span>
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-primary">
                      {ex.date} &bull; {ex.time}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {ex.room} &bull; Seat {ex.seatNo} &bull; Max Marks: {ex.maxMarks}
                  </p>
                  <p className="text-xs font-medium text-foreground">
                    Syllabus: <span className="text-muted-foreground">{ex.syllabus}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {active === "hallticket" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold">Term Exam – II Hall Ticket</h3>
              <p className="text-xs text-muted-foreground">{student.name} &bull; {student.className} &bull; Roll No: {student.rollNo}</p>
            </div>
            <Button size="sm" onClick={() => window.print()}><Download className="mr-1.5 h-4 w-4" /> Print</Button>
          </div>
          <div className="divide-y divide-border rounded-xl border border-border text-sm">
            {EXAM_SCHEDULE.map((ex) => (
              <div key={ex.id} className="space-y-0.5 px-3.5 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">{ex.subject}</span>
                  <span className="text-xs font-semibold text-primary">{ex.date} &bull; {ex.time}</span>
                </div>
                <p className="text-xs text-muted-foreground">{ex.room} &bull; Seat {ex.seatNo} &bull; {ex.syllabus}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "assignments" && <StudentAssignmentsView student={student} />}

      {active === "receipts" && <StudentReceiptsView student={student} />}

      {active === "feedback" && <StudentFeedbackView student={student} />}
    </div>
  );
}