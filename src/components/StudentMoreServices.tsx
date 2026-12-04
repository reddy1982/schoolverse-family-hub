import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  BookMarked,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  Camera,
  CheckCircle2,
  ClipboardList,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileCheck2,
  FileText,
  GraduationCap,
  HelpCircle,
  IdCard,
  MessageCircleQuestion,
  MessageSquare,
  Paperclip,
  Pencil,
  QrCode,
  ShieldAlert,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  EXAM_SCHEDULE,
  LMS_MODULES,
  ONLINE_CLASSES,
  type LeaveRequestItem,
  type LibraryBook,
  type StudyMaterial,
} from "@/lib/erp-services-data";
import { SCHOOL_SUBJECTS } from "@/lib/erp-seed";
import { useErp } from "@/lib/erp-store";
import { readFileAsDataOrBlobUrl } from "@/lib/file-utils";
import { createDocumentPdfUrl } from "@/lib/pdf-preview";
import type { StudentProfile } from "@/lib/erp-types";
import { SchoolCrest } from "./SchoolCrest";
import { StudentAssignmentsView } from "./StudentAssignmentsView";
import { StudentBehaviorView } from "./StudentBehaviorView";
import { StudentFeedbackView } from "./StudentFeedbackView";
import { StudentParentChatView } from "./StudentParentChatView";
import { StudentQuizView } from "./StudentQuizView";
import { StudentReceiptsView } from "./StudentReceiptsView";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { cn } from "@/lib/utils";

export type StudentServiceId =
  | "idcard"
  | "assignments"
  | "lms"
  | "exams"
  | "leave"
  | "library"
  | "doubts"
  | "chat"
  | "behavior"
  | "quiz"
  | "hallticket"
  | "receipts"
  | "feedback";

const LEAVE_TYPES = ["Sick Leave", "Family Event", "Personal"] as const;

const SUBJECT_CANONICAL_MAP: Record<string, string> = {
  mathematics: "Maths",
  maths: "Maths",
  "social studies": "Social",
  social: "Social",
  telugu: "Telugu",
  hindi: "Hindi",
  english: "English",
  science: "Science",
  evs: "EVS",
};

function normalizeMaterialSubject(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "General";
  return SUBJECT_CANONICAL_MAP[trimmed.toLowerCase()] ?? trimmed;
}

function getMaterialDownloadFilename(material: StudyMaterial): string {
  if (material.pdfName?.trim()) return material.pdfName.trim();
  const slug = material.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `${slug || material.id}.pdf`;
}

function buildMaterialPdfLines(material: StudyMaterial): string[] {
  return [
    "MERLINFLOW SCHOOL ERP - STUDY MATERIAL & NOTES",
    "------------------------------------------------------------------",
    `Title: ${material.title}`,
    `Class: ${material.className} | Subject: ${material.subject}`,
    `Type: ${material.type}`,
    `File: ${getMaterialDownloadFilename(material)}`,
    `Uploaded By: ${material.uploadedBy} (${material.date})`,
    ...(material.youtubeUrl ? [`Video Lesson Link: ${material.youtubeUrl}`] : []),
    "------------------------------------------------------------------",
    ...(material.description
      ? [material.description]
      : ["Study material notes prepared for student practice and exam revision."]),
  ];
}

function readAttachmentFile(file: File, onReady: (name: string, dataUrl: string) => void) {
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
  hideNav = false,
  hideTabs = false,
}: {
  student: StudentProfile;
  activeService?: StudentServiceId;
  onServiceChange?: (id: StudentServiceId) => void;
  hideNav?: boolean;
  hideTabs?: boolean;
}) {
  const {
    school,
    quizzes,
    facultyQuizAttempts,
    submitFacultyQuizAttempt,
    leaves: rawLeaves,
    submitStudentLeave,
    materials,
    onlineClasses,
    libraryBooks: rawLibraryBooks,
    requestLibraryBookAction,
    cancelLibraryBookRequest,
    doubts,
    addStudentDoubt,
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
  const scheduledOnlineClasses = useMemo(
    () =>
      Array.isArray(onlineClasses) && onlineClasses.length > 0 ? onlineClasses : ONLINE_CLASSES,
    [onlineClasses],
  );
  const [localActive, setLocalActive] = useState<StudentServiceId>(activeService);
  useEffect(() => {
    setLocalActive(activeService);
  }, [activeService]);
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
  const [leaveDetails, setLeaveDetails] = useState("");
  const [leaveProofName, setLeaveProofName] = useState("");
  const [leaveProofUrl, setLeaveProofUrl] = useState("");
  const [proofPreview, setProofPreview] = useState<LeaveRequestItem | null>(null);
  const [leaveError, setLeaveError] = useState("");
  const [noteSubject, setNoteSubject] = useState("All");
  const [previewMaterial, setPreviewMaterial] = useState<StudyMaterial | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{ url: string; isRevocable: boolean } | null>(null);
  const [classScope, setClassScope] = useState<"my" | "all">("my");
  const [libraryFilter, setLibraryFilter] = useState<"All" | "Review" | "Issued" | "Available">(
    "All",
  );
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
  const [selectedQuizId, setSelectedQuizId] = useState<string>("");
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!previewMaterial) {
      setPreviewDoc(null);
      return;
    }
    const doc = createDocumentPdfUrl(
      buildMaterialPdfLines(previewMaterial),
      previewMaterial.pdfUrl,
    );
    setPreviewDoc(doc);
    return () => {
      if (doc.isRevocable) URL.revokeObjectURL(doc.url);
    };
  }, [previewMaterial]);

  const handleDownloadMaterial = (material: StudyMaterial) => {
    const doc = createDocumentPdfUrl(buildMaterialPdfLines(material), material.pdfUrl);
    const fileName = getMaterialDownloadFilename(material);
    const anchor = document.createElement("a");
    anchor.href = doc.url;
    anchor.download = fileName;
    anchor.rel = "noopener noreferrer";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    if (doc.isRevocable) {
      window.setTimeout(() => URL.revokeObjectURL(doc.url), 1000);
    }
    toast.success(`Downloading ${fileName}`);
  };

  const myOnlineClasses = useMemo(
    () => scheduledOnlineClasses.filter((oc) => oc.className === student.className),
    [scheduledOnlineClasses, student.className],
  );
  const visibleOnlineClasses =
    classScope === "my" && myOnlineClasses.length > 0 ? myOnlineClasses : scheduledOnlineClasses;

  const studentLeaves = useMemo(
    () =>
      leaves.filter(
        (l) =>
          l.role === "Student" && (l.applicantId === student.id || l.applicant === student.name),
      ),
    [leaves, student.id, student.name],
  );
  const subjects = useMemo(() => {
    const list: string[] = [...SCHOOL_SUBJECTS];
    for (const mat of materials) {
      const canonical = normalizeMaterialSubject(mat.subject);
      if (!list.includes(canonical)) {
        list.push(canonical);
      }
    }
    return list;
  }, [materials]);
  const visibleMaterials =
    noteSubject === "All"
      ? materials
      : materials.filter((m) => normalizeMaterialSubject(m.subject) === noteSubject);
  const groupedMaterials = visibleMaterials.reduce<Record<string, StudyMaterial[]>>((acc, item) => {
    const groupKey = normalizeMaterialSubject(item.subject);
    const list = acc[groupKey] ?? [];
    list.push(item);
    acc[groupKey] = list;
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
    { id: "chat", label: "Parent Chat", icon: MessageSquare },
    { id: "behavior", label: "Behaviour Logs", icon: ShieldAlert },
    { id: "quiz", label: "Practice Quiz", icon: Sparkles },
    { id: "hallticket", label: "Hall Ticket", icon: FileCheck2 },
    { id: "receipts", label: "Online Receipts", icon: Download },
    { id: "feedback", label: "Feedback", icon: HelpCircle },
  ];

  const handleProofFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readFileAsDataOrBlobUrl(file, (info) => {
      setLeaveProofName(info.name);
      setLeaveProofUrl(info.url);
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

    submitStudentLeave({
      studentId: student.id,
      type: leaveType,
      fromDate: leaveStart,
      toDate: leaveReturn,
      reason: leaveReason.trim(),
      ...(leaveDetails.trim() ? { details: leaveDetails.trim() } : {}),
      ...(leaveProofName ? { proofName: leaveProofName } : {}),
      ...(leaveProofUrl ? { proofUrl: leaveProofUrl } : {}),
    });

    setLeaveReason("");
    setLeaveDetails("");
    clearProof();
    toast.success(`Leave application submitted to Class Teacher (${student.className})`);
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

  const safeQuizzes = Array.isArray(quizzes) ? quizzes : [];
  const safeQuizAttempts = Array.isArray(facultyQuizAttempts) ? facultyQuizAttempts : [];
  const normalizedStudentClass = student.className.trim().toLowerCase();
  const classQuizzes = safeQuizzes.filter(
    (q) => q.className.trim().toLowerCase() === normalizedStudentClass,
  );
  const latestClassQuizId = classQuizzes[0]?.id ?? "";
  const latestClassQuizIdRef = useRef(latestClassQuizId);

  useEffect(() => {
    if (latestClassQuizId !== latestClassQuizIdRef.current) {
      latestClassQuizIdRef.current = latestClassQuizId;
      setSelectedQuizId(latestClassQuizId);
      setQuizAnswers({});
    }
  }, [latestClassQuizId]);

  const activeQuiz = classQuizzes.find((q) => q.id === selectedQuizId) ?? classQuizzes[0] ?? null;
  const activeAttempt = activeQuiz
    ? safeQuizAttempts.find((a) => a.quizId === activeQuiz.id && a.studentId === student.id)
    : undefined;

  return (
    <div className="space-y-4">
      {!(hideNav || hideTabs) && (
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
                  active === s.id
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-surface text-foreground",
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
            <div className="flex justify-center">
              <SchoolCrest initials={school.shortName} size="md" />
            </div>
            <h3 className="mt-2 font-display text-base font-bold">{school.name}</h3>
            <p className="text-[11px] text-brand-gold">
              DIGITAL STUDENT ID • AY {school.academicYear}
            </p>
          </div>
          <div className="p-5 text-center space-y-3">
            <div>
              <p className="font-display text-xl font-bold">{student.name}</p>
              <p className="text-xs text-muted-foreground">
                {student.className} • Roll No: {student.rollNo}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-secondary/60 p-3 text-left text-xs">
              <div>
                <span className="text-muted-foreground">Adm No:</span>{" "}
                <span className="font-bold">{student.admissionNo}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Blood:</span>{" "}
                <span className="font-bold text-destructive">{student.bloodGroup}</span>
              </div>
              <div className="col-span-2">
                <span className="text-muted-foreground">Parent:</span>{" "}
                <span className="font-bold">
                  {student.parentName} ({student.parentPhone})
                </span>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-border py-3 text-xs text-muted-foreground">
              <QrCode className="h-8 w-8 text-primary" />
              <span>
                Verified QR • {school.code}-{student.admissionNo}
              </span>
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
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setProofPreview(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex-1 overflow-auto p-4">
                  {proofPreview.proofUrl?.startsWith("data:image/") ? (
                    <img
                      src={proofPreview.proofUrl}
                      alt={proofPreview.proofName ?? "Proof"}
                      className="max-h-[55vh] w-full rounded-xl object-contain"
                    />
                  ) : proofPreview.proofUrl ? (
                    <iframe
                      title={proofPreview.proofName ?? "Proof"}
                      src={proofPreview.proofUrl}
                      className="h-[50vh] w-full rounded-xl border border-border bg-white"
                    />
                  ) : null}
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            <form
              onSubmit={handleLeave}
              noValidate
              className="rounded-2xl border border-border bg-surface p-5 space-y-4"
            >
              <div>
                <h3 className="font-display text-base font-bold">Apply for Student Leave</h3>
                <p className="text-xs text-muted-foreground">
                  {student.name} • {student.className} — sent to Class Teacher for approval
                </p>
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
                <Input
                  id="leave-reason"
                  aria-label="Reason for leave"
                  name="reason"
                  value={leaveReason}
                  onChange={(e) => {
                    setLeaveReason(e.target.value);
                    setLeaveError("");
                  }}
                  placeholder="Explain the reason for absence..."
                  required
                  className="h-11 text-base sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="leave-details">Additional Details (Optional)</Label>
                <Input
                  id="leave-details"
                  value={leaveDetails}
                  onChange={(e) => setLeaveDetails(e.target.value)}
                  placeholder="Any extra context for your class teacher..."
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="stu-leave-proof">
                  Proof Document (Medical Note / Parent Letter)
                </Label>
                <input
                  ref={proofInputRef}
                  id="stu-leave-proof"
                  name="proof"
                  type="file"
                  accept="image/*,.pdf,.doc,.docx"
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
                    htmlFor="stu-leave-proof"
                    className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background px-3 py-2.5 text-xs font-semibold text-primary transition-colors hover:border-primary/50 hover:bg-accent/50"
                  >
                    <Paperclip className="h-4 w-4" />
                    Attach Proof (Photo or PDF)
                  </label>
                )}
              </div>

              {leaveError && (
                <p
                  role="alert"
                  className="rounded-xl bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
                >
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
              {studentLeaves.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  No leave applications submitted for {student.name} yet.
                </p>
              ) : (
                studentLeaves.map((l) => (
                  <div
                    key={l.id}
                    className="rounded-xl border border-border p-3.5 space-y-2 text-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{l.type}</p>
                        <p className="text-xs text-muted-foreground">
                          Start: <span className="font-medium text-foreground">{l.fromDate}</span> •
                          Return:{" "}
                          <span className="font-medium text-foreground">
                            {l.returnDate ?? l.toDate}
                          </span>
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
                    {l.details && <p className="text-[11px] text-muted-foreground">{l.details}</p>}
                    {l.proofName && (
                      <div className="space-y-1.5 pt-0.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 rounded-lg px-2 text-[11px]"
                          onClick={() => setProofPreview(l)}
                        >
                          <Eye className="mr-1 h-3 w-3" /> Proof: {l.proofName}
                        </Button>
                        {l.proofUrl?.startsWith("data:image/") && (
                          <img
                            src={l.proofUrl}
                            alt={`Proof for ${l.type}`}
                            className="max-h-28 rounded-lg border border-border object-cover"
                          />
                        )}
                      </div>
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
        <div className="space-y-4">
          {previewMaterial && previewDoc && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Study Material Preview - ${previewMaterial.title}`}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3"
            >
              <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xl">
                <div className="flex items-start justify-between gap-2 border-b border-border px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold">
                      {previewMaterial.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {previewMaterial.className} &bull; {previewMaterial.subject} &bull;{" "}
                      {previewMaterial.uploadedBy} &bull; {previewMaterial.date}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <a
                      href={previewDoc.url}
                      download={getMaterialDownloadFilename(previewMaterial)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-primary px-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </a>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label="Close material preview"
                      onClick={() => setPreviewMaterial(null)}
                      className="h-8 px-2"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex-1 space-y-3 overflow-auto p-4">
                  {previewMaterial.description && (
                    <p className="rounded-xl bg-secondary/50 p-3 text-xs text-foreground">
                      {previewMaterial.description}
                    </p>
                  )}
                  {previewMaterial.youtubeUrl && (
                    <a
                      href={previewMaterial.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-kpi-peach px-3 py-2 text-xs font-bold text-foreground hover:opacity-90"
                    >
                      <Video className="h-3.5 w-3.5 text-destructive" />
                      Watch Video Lesson
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <iframe
                    src={previewDoc.url}
                    title={previewMaterial.title}
                    className="h-[52vh] w-full rounded-xl border border-border bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Subject-wise Notes */}
            <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-bold">Study Materials &amp; Notes</h3>
                  <p className="text-xs text-muted-foreground">
                    PDF notes, worksheets &amp; revision videos
                  </p>
                </div>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {visibleMaterials.length} Notes
                </span>
              </div>

              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filter study materials by subject"
              >
                {(["All", ...subjects] as const).map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    aria-pressed={noteSubject === subj}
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

              {visibleMaterials.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  No study materials uploaded for {noteSubject} yet.
                </p>
              ) : (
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
                          <div key={m.id} className="rounded-xl border border-border p-3 space-y-2">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold">{m.title}</p>
                                <p className="text-xs text-muted-foreground">
                                  {m.className} &bull; {m.type} &bull; {m.uploadedBy} &bull;{" "}
                                  {m.date}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-1.5">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  aria-label={`View ${m.title}`}
                                  onClick={() => setPreviewMaterial(m)}
                                  className="h-8 px-2.5 text-xs"
                                >
                                  <Eye className="mr-1 h-3.5 w-3.5" />
                                  View
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  aria-label={`Download ${m.title}`}
                                  onClick={() => handleDownloadMaterial(m)}
                                  className="h-8 px-2.5 text-xs"
                                >
                                  <Download className="mr-1 h-3.5 w-3.5" />
                                  Download
                                </Button>
                              </div>
                            </div>
                            {m.description && (
                              <p className="text-xs text-muted-foreground">{m.description}</p>
                            )}
                            {m.youtubeUrl && (
                              <a
                                href={m.youtubeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-kpi-peach px-2.5 py-1 text-[11px] font-semibold text-foreground hover:opacity-90"
                              >
                                <Video className="h-3 w-3 text-destructive" />
                                Watch Video
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
                  const issuedToMe =
                    isIssued && (b.issuedToStudentId === student.id || b.issuedTo === student.name);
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
                              {issuedToMe ? "Issued to you" : `Taken by ${b.issuedTo ?? "Student"}`}{" "}
                              • Due {b.dueDate}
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
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => submitBookEditForReview(b)}
                            >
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
                                requestLibraryBookAction(
                                  b.id,
                                  "return",
                                  b.issuedTo ?? student.name,
                                );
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
        </div>
      )}

      {active === "doubts" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <form
            onSubmit={handleDoubt}
            noValidate
            className="rounded-2xl border border-border bg-surface p-5 space-y-4"
          >
            <div>
              <h3 className="font-display text-base font-bold">Ask a Subject Teacher</h3>
              <p className="text-xs text-muted-foreground">
                Select a subject, enter the topic, and attach a photo if needed
              </p>
            </div>

            <div className="space-y-1.5">
              <Label>
                Select Subject <span aria-hidden="true">*</span>
              </Label>
              <div
                className="flex flex-wrap gap-1.5"
                role="radiogroup"
                aria-label="Select subject for doubt"
              >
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
              <p
                role="alert"
                className="rounded-xl bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
              >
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
                {(d.reply || d.replyPhotoUrl || d.replyPhotoName) && (
                  <div className="rounded-lg bg-kpi-mint/60 p-2.5 text-xs text-foreground space-y-1.5">
                    {d.reply && <p>Teacher Reply: {d.reply}</p>}
                    {d.replyPhotoUrl && (
                      <img
                        src={d.replyPhotoUrl}
                        alt={d.replyPhotoName ?? "Teacher reply attachment"}
                        className="max-h-36 rounded-lg border border-border object-cover"
                      />
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "quiz" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-bold">
                    Practice Quizzes ({student.className})
                  </h3>
                  {activeQuiz && activeQuiz.id === latestClassQuizId && (
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                      Latest
                    </span>
                  )}
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                    {classQuizzes.length} Assigned
                  </span>
                </div>
                {activeQuiz && (
                  <p className="text-xs text-muted-foreground">
                    {activeQuiz.subject} • {activeQuiz.unit}
                    {activeQuiz.topic ? ` • ${activeQuiz.topic}` : ""}
                    {activeQuiz.createdAtLabel
                      ? ` • Uploaded ${activeQuiz.createdAtLabel} by ${activeQuiz.createdBy}`
                      : ""}
                  </p>
                )}
              </div>
              {activeAttempt && (
                <span className="rounded-full bg-kpi-mint px-3 py-1 text-xs font-bold text-status-present">
                  Completed: {activeAttempt.score}/{activeAttempt.totalQuestions} (
                  {activeAttempt.percentage}%)
                </span>
              )}
            </div>

            {classQuizzes.length === 0 ? (
              <p className="rounded-xl bg-secondary/50 px-3.5 py-3 text-xs text-muted-foreground">
                No faculty-uploaded quizzes for {student.className} yet. You can still practice
                daily subject quizzes below.
              </p>
            ) : (
              <>
                <select
                  aria-label="Select assigned quiz"
                  value={activeQuiz?.id ?? ""}
                  onChange={(e) => {
                    setSelectedQuizId(e.target.value);
                    setQuizAnswers({});
                  }}
                  className="h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs font-semibold"
                >
                  {classQuizzes.map((q, idx) => (
                    <option key={q.id} value={q.id}>
                      {idx === 0 ? "Latest • " : ""}
                      {q.subject}: {q.title} ({q.questions.length} MCQs)
                    </option>
                  ))}
                </select>

                {activeQuiz && (
                  <>
                    {activeQuiz.questions.map((q, idx) => (
                      <div key={q.id} className="space-y-2 rounded-xl border border-border p-3.5">
                        <p className="text-sm font-semibold">
                          {idx + 1}. {q.question}
                        </p>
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
                        const res = submitFacultyQuizAttempt({
                          quizId: activeQuiz.id,
                          studentId: student.id,
                          answers: ans,
                        });
                        if (res) {
                          toast.success(
                            `Quiz completed! Score: ${res.score}/${res.totalQuestions} (${res.percentage}%)`,
                          );
                        }
                      }}
                      className="rounded-xl"
                    >
                      {activeAttempt ? "Resubmit Practice Quiz" : "Submit Practice Quiz"}
                    </Button>
                  </>
                )}
              </>
            )}
          </div>

          <StudentQuizView student={student} />
        </div>
      )}

      {active === "lms" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold">
                  Live Online Classes (Meet / Zoom)
                </h3>
                <p className="text-xs text-muted-foreground">
                  Interactive subject sessions &bull; {student.className}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-pressed={classScope === "my"}
                  onClick={() => setClassScope("my")}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                    classScope === "my"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground",
                  )}
                >
                  My Class ({myOnlineClasses.length})
                </button>
                <button
                  type="button"
                  aria-pressed={classScope === "all"}
                  onClick={() => setClassScope("all")}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                    classScope === "all"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground",
                  )}
                >
                  All ({scheduledOnlineClasses.length})
                </button>
              </div>
            </div>
            <div className="space-y-2.5">
              {visibleOnlineClasses.map((oc) => (
                <div
                  key={oc.id}
                  className="rounded-xl border border-border bg-background p-3 space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-bold",
                            oc.status === "Live"
                              ? "bg-kpi-mint text-status-present"
                              : oc.status === "Completed"
                                ? "bg-muted text-muted-foreground"
                                : "bg-kpi-sky text-primary",
                          )}
                        >
                          {oc.status}
                        </span>
                        <span className="text-[11px] font-semibold text-primary">
                          {oc.className} &bull; {oc.subject}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-bold">{oc.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {oc.date} &bull; {oc.time} &bull; {oc.platform} &bull; {oc.createdBy}
                      </p>
                      <p className="mt-1 truncate text-[11px] font-mono text-primary">{oc.link}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        aria-label={`Copy ${oc.title} link`}
                        onClick={() => {
                          void navigator.clipboard?.writeText(oc.link);
                          toast.success(`Copied ${oc.platform} link`);
                        }}
                        className="h-9 px-2.5 text-xs"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      {oc.status === "Completed" ? (
                        <span className="rounded-lg bg-muted px-2.5 py-2 text-xs font-semibold text-muted-foreground">
                          Ended
                        </span>
                      ) : (
                        <a
                          href={oc.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => toast.info(`Opening ${oc.platform}: ${oc.title}`)}
                          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                        >
                          <Video className="h-3.5 w-3.5" />
                          Join {oc.platform === "Google Meet" ? "Meet" : "Zoom"}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold">Subject LMS Modules</h3>
                <p className="text-xs text-muted-foreground">
                  Chapter progress &amp; digital resources across all 7 subjects
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNoteSubject("All");
                  setActive("library");
                }}
                className="text-xs font-bold text-primary hover:underline"
              >
                All Notes &rarr;
              </button>
            </div>
            <div className="space-y-2.5">
              {LMS_MODULES.map((mod) => {
                const modPct = Math.round((mod.completedLessons / mod.totalLessons) * 100);
                const subMaterials = materials.filter(
                  (m) =>
                    normalizeMaterialSubject(m.subject) === normalizeMaterialSubject(mod.subject),
                ).length;
                return (
                  <div
                    key={mod.id}
                    className="space-y-2 rounded-xl border border-border bg-background p-3"
                  >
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
                      <span className="shrink-0 text-xs font-extrabold text-primary">
                        {modPct}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${modPct}%` }}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                      <button
                        type="button"
                        onClick={() => {
                          setNoteSubject(normalizeMaterialSubject(mod.subject));
                          setActive("library");
                        }}
                        className="font-semibold text-primary hover:underline"
                      >
                        {mod.completedLessons}/{mod.totalLessons} Lessons &bull; View &amp; Download{" "}
                        {subMaterials} {subMaterials === 1 ? "Note" : "Notes"} &rarr;
                      </button>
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
              {student.name} &bull; {student.className} &bull; Roll No: {student.rollNo} &bull; Seat{" "}
              {EXAM_SCHEDULE[0]?.seatNo}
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
          {studentHallTicket?.status === "Released" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold">
                    {studentHallTicket.examTitle} Hall Ticket ({studentHallTicket.hallTicketNo})
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {student.name} &bull; {student.className} &bull; Roll No: {student.rollNo}{" "}
                    &bull; {studentHallTicket.examCenter}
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
                      {ex.date} &bull; {ex.time}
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
                <strong>{studentHallTicket?.status ?? "Pending Generation"}</strong>. It will be
                visible here once your Class Teacher releases the class hall tickets.
              </p>
            </div>
          )}
        </div>
      )}

      {active === "assignments" && <StudentAssignmentsView student={student} />}

      {active === "chat" && <StudentParentChatView student={student} />}

      {active === "behavior" && <StudentBehaviorView student={student} />}

      {active === "receipts" && <StudentReceiptsView student={student} />}

      {active === "feedback" && <StudentFeedbackView student={student} />}
    </div>
  );
}
