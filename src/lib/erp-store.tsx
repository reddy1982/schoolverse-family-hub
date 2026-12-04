import { createContext, useContext, useEffect, useState, type Context, type ReactNode } from "react";
import {
  buildInitialAttendanceBatches,
  buildInitialFaMarks,
  calculateGrade,
  formatAttendanceDateLabel,
  getAttendanceBatchKey,
  getCurrentMonthKey,
  getDaysBeforeToday,
  getLocalTodayIso,
  INITIAL_ADMISSIONS,
  INITIAL_ATTENDANCE,
  INITIAL_BEHAVIOR,
  INITIAL_BUS_ROUTES,
  INITIAL_HOMEWORK,
  INITIAL_MESSAGES,
  INITIAL_NOTICES,
  INITIAL_PERMISSIONS,
  INITIAL_RECEIPTS,
  INITIAL_RESULTS,
  INITIAL_STAFF,
  INITIAL_STUDENTS,
  INITIAL_SUBMISSIONS,
  INITIAL_TIMETABLE,
  MAX_ATTENDANCE_EDIT_DAYS,
  resolveTermFromDate,
  SCHOOL_TENANTS,
} from "./erp-seed";
import { verifyCampusGeofence } from "./biometric-geo";
import {
  DEFAULT_HALL_TICKET_SCHEDULE,
  INITIAL_ACADEMIC_CALENDAR,
  INITIAL_BIOMETRIC_RECORDS,
  INITIAL_DOUBTS,
  INITIAL_FACULTY_PROFILE,
  INITIAL_FACULTY_SETTINGS,
  INITIAL_HALL_TICKETS,
  INITIAL_LEAVES,
  INITIAL_LESSON_PLANS,
  INITIAL_LIBRARY_BOOKS,
  INITIAL_MATERIALS,
  INITIAL_QUIZ_ATTEMPTS,
  INITIAL_QUIZZES,
  INITIAL_SALARY_RECORDS,
  INITIAL_SUBSTITUTIONS,
  INITIAL_SUPPORT_TICKETS,
  ONLINE_CLASSES,
  type AcademicCalendarEvent,
  type BiometricAttendanceRecord,
  type BiometricPunchDetail,
  type FacultyProfile,
  type FacultyQuiz,
  type FacultySettings,
  type HallTicketRecord,
  type LeaveRequestItem,
  type LessonPlan,
  type LibraryBook,
  type OnlineClassSession,
  type QuizAttempt,
  type QuizMcqQuestion,
  type SalaryRecord,
  type StudentDoubt,
  type StudyMaterial,
  type SubstitutionRecord,
  type SupportTicket,
} from "./erp-services-data";
import { resolveFacultyAccess, type ResolvedFacultyAccess } from "./faculty-access";
import type {
  AdmissionEnquiry,
  AssignmentSubmission,
  AttendanceBatchMeta,
  AttendanceEditLog,
  AttendanceEditRequest,
  AttendanceSession,
  AttendanceStatus,
  AttendanceTerm,
  BehaviorRating,
  BehaviorRecord,
  BusRoute,
  DailyAttendanceEntry,
  ErpSession,
  ExamResult,
  FaAssessment,
  FaMarkEntry,
  FeeReceipt,
  HomeworkItem,
  NoticeItem,
  ParentMessage,
  RolePermission,
  SchoolTenant,
  StaffMember,
  StudentProfile,
  TimetableSlot,
  UserRole,
} from "./erp-types";

const STORAGE_KEY = "merlinflow_erp_v1";
const VIEWPORT_KEY = "merlinflow_viewport_v1";

export const MONTHLY_ATTENDANCE_EDIT_LIMIT = 3;

export type ViewportPreset = "android" | "phone" | "desktop";
export type ViewMode = "mobile" | "desktop";

export interface SaveAttendanceResult {
  ok: boolean;
  mode: "uploaded" | "reuploaded" | "blocked";
  term: AttendanceTerm;
  editsUsed: number;
  usedAdminApproval?: boolean;
  reason?: string;
}

interface ErpDataState {
  session: ErpSession | null;
  students: StudentProfile[];
  attendance: DailyAttendanceEntry[];
  attendanceBatches: AttendanceBatchMeta[];
  attendanceEditLogs: AttendanceEditLog[];
  attendanceEditRequests: AttendanceEditRequest[];
  busRoutes: BusRoute[];
  receipts: FeeReceipt[];
  homework: HomeworkItem[];
  assignmentSubmissions: AssignmentSubmission[];
  results: ExamResult[];
  faMarks: FaMarkEntry[];
  timetable: TimetableSlot[];
  notices: NoticeItem[];
  behavior: BehaviorRecord[];
  messages: ParentMessage[];
  staff: StaffMember[];
  admissions: AdmissionEnquiry[];
  permissions: RolePermission[];
  lessonPlans: LessonPlan[];
  studyMaterials: StudyMaterial[];
  doubts: StudentDoubt[];
  onlineClasses: OnlineClassSession[];
  facultyProfile: FacultyProfile;
  quizzes: FacultyQuiz[];
  quizAttempts: QuizAttempt[];
  biometricRecords: BiometricAttendanceRecord[];
  salaryRecords: SalaryRecord[];
  leaves: LeaveRequestItem[];
  libraryBooks: LibraryBook[];
  hallTickets: HallTicketRecord[];
  academicCalendar: AcademicCalendarEvent[];
  substitutions: SubstitutionRecord[];
  supportTickets: SupportTicket[];
  facultySettings: FacultySettings;
}

const DEFAULT_STATE: ErpDataState = {
  session: null,
  students: INITIAL_STUDENTS,
  attendance: INITIAL_ATTENDANCE,
  attendanceBatches: buildInitialAttendanceBatches(INITIAL_STUDENTS, INITIAL_ATTENDANCE),
  attendanceEditLogs: [],
  attendanceEditRequests: [],
  busRoutes: INITIAL_BUS_ROUTES,
  receipts: INITIAL_RECEIPTS,
  homework: INITIAL_HOMEWORK,
  assignmentSubmissions: INITIAL_SUBMISSIONS,
  results: INITIAL_RESULTS,
  faMarks: buildInitialFaMarks(INITIAL_STUDENTS, INITIAL_RESULTS),
  timetable: INITIAL_TIMETABLE,
  notices: INITIAL_NOTICES,
  behavior: INITIAL_BEHAVIOR,
  messages: INITIAL_MESSAGES,
  staff: INITIAL_STAFF,
  admissions: INITIAL_ADMISSIONS,
  permissions: INITIAL_PERMISSIONS,
  lessonPlans: INITIAL_LESSON_PLANS,
  studyMaterials: INITIAL_MATERIALS,
  doubts: INITIAL_DOUBTS,
  onlineClasses: ONLINE_CLASSES,
  facultyProfile: INITIAL_FACULTY_PROFILE,
  quizzes: INITIAL_QUIZZES,
  quizAttempts: INITIAL_QUIZ_ATTEMPTS,
  biometricRecords: INITIAL_BIOMETRIC_RECORDS,
  salaryRecords: INITIAL_SALARY_RECORDS,
  leaves: INITIAL_LEAVES,
  libraryBooks: INITIAL_LIBRARY_BOOKS,
  hallTickets: INITIAL_HALL_TICKETS,
  academicCalendar: INITIAL_ACADEMIC_CALENDAR,
  substitutions: INITIAL_SUBSTITUTIONS,
  supportTickets: INITIAL_SUPPORT_TICKETS,
  facultySettings: INITIAL_FACULTY_SETTINGS,
};

interface ErpContextValue extends ErpDataState {
  hydrated: boolean;
  viewport: ViewportPreset;
  setViewport: (preset: ViewportPreset) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  school: SchoolTenant;
  login: (schoolCode: string, role: UserRole) => void;
  logout: () => void;
  setActiveChild: (childId: string) => void;
  payFee: (studentId: string, amount: number, mode: FeeReceipt["mode"]) => FeeReceipt;
  toggleHomework: (id: string) => void;
  addHomework: (item: Omit<HomeworkItem, "id" | "completed">) => void;
  submitAssignmentWork: (input: {
    assignmentId: string;
    studentId: string;
    workNote: string;
    attachmentName: string;
    attachmentUrl?: string;
    attachmentType?: string;
  }) => void;
  reviewAssignmentSubmission: (
    submissionId: string,
    decision: "approved" | "rejected",
    remark?: string,
  ) => void;
  saveAttendanceBatch: (
    date: string,
    session: AttendanceSession,
    updates: Record<string, AttendanceStatus>,
    className?: string,
  ) => SaveAttendanceResult;
  requestAttendanceEdit: (input: {
    className: string;
    date: string;
    session: AttendanceSession;
    reason: string;
    studentId?: string;
    studentName?: string;
    requestedStatus?: AttendanceStatus;
  }) => AttendanceEditRequest | null;
  resolveAttendanceEditRequest: (requestId: string, decision: "approved" | "rejected") => void;
  saveMarks: (studentId: string, subject: string, marks: number) => void;
  saveFaMarksBatch: (input: {
    className: string;
    subject: string;
    term: AttendanceTerm;
    fa: FaAssessment;
    maxMarks: number;
    scores: Record<string, number>;
  }) => void;
  addBehavior: (item: Omit<BehaviorRecord, "id" | "date" | "updatedAt">) => void;
  updateBehavior: (
    id: string,
    updates: {
      type: BehaviorRecord["type"];
      performanceCategory: string;
      rating: BehaviorRating;
      description: string;
    },
  ) => void;
  replyParentMessage: (threadId: string, text: string) => void;
  sendStudentParentMessage: (studentId: string, text: string) => string;
  editFacultyMessage: (threadId: string, messageId: string, text: string) => void;
  deleteFacultyMessage: (threadId: string, messageId: string) => void;
  addStudent: (student: Omit<StudentProfile, "id" | "attendancePct" | "feePaid" | "status">) => void;
  addStaff: (member: Omit<StaffMember, "id" | "status">) => void;
  addAdmission: (enquiry: Omit<AdmissionEnquiry, "id" | "date" | "stage">) => void;
  advanceAdmissionStage: (id: string) => void;
  addNotice: (notice: Omit<NoticeItem, "id" | "date">) => void;
  togglePermission: (role: RolePermission["role"], key: keyof Omit<RolePermission, "role">) => void;
  addLessonPlan: (input: Omit<LessonPlan, "id" | "progress" | "status">) => void;
  updateLessonPlanProgress: (id: string, progress: number) => void;
  addStudyMaterial: (input: {
    className: string;
    subject: string;
    title: string;
    type: StudyMaterial["type"];
    youtubeUrl?: string;
    pdfName?: string;
    pdfUrl?: string;
    description?: string;
  }) => void;
  updateStudyMaterial: (
    id: string,
    updates: {
      className: string;
      subject: string;
      title: string;
      type: StudyMaterial["type"];
      youtubeUrl?: string;
      pdfName?: string;
      pdfUrl?: string;
      description?: string;
    },
  ) => void;
  replyStudentDoubt: (
    id: string,
    reply: { text?: string; photoName?: string; photoUrl?: string },
  ) => void;
  addOnlineClass: (
    input: Omit<OnlineClassSession, "id" | "status" | "createdBy">,
  ) => void;
  updateOnlineClassLink: (
    id: string,
    updates: {
      platform: OnlineClassSession["platform"];
      link: string;
      date?: string;
      time?: string;
    },
  ) => void;
  startOnlineClass: (id: string) => void;
  updateFacultyProfile: (updates: Partial<FacultyProfile>) => void;
  facultyAccess: ResolvedFacultyAccess;
  updateStaffRoleAccess: (
    staffId: string,
    updates: {
      isClassTeacher: boolean;
      classTeacherOf?: string;
      teachingSubjects: string[];
    },
  ) => void;
  createQuiz: (input: {
    className: string;
    subject: string;
    unit: string;
    topic: string;
    title: string;
    questions: Omit<QuizMcqQuestion, "id">[];
  }) => string;
  submitQuizAttempt: (input: {
    quizId: string;
    studentId: string;
    answers: number[];
  }) => QuizAttempt | null;
  punchBiometric: (input: {
    punchType: "checkIn" | "checkOut";
    latitude: number;
    longitude: number;
    photoUrl: string;
    timeLabel?: string;
    dateIso?: string;
  }) => { ok: boolean; distanceMeters: number; reason?: string };
  submitFacultyLeave: (input: {
    type: string;
    fromDate: string;
    toDate: string;
    reason: string;
    details?: string;
    proofName?: string;
    proofUrl?: string;
    substitute?: string;
  }) => void;
  submitStudentLeave: (input: {
    studentId: string;
    type: string;
    fromDate: string;
    toDate: string;
    reason: string;
    details?: string;
    proofName?: string;
    proofUrl?: string;
  }) => void;
  resolveLeaveRequest: (
    leaveId: string,
    decision: "Approved" | "Rejected",
    remark?: string,
    reviewerName?: string,
  ) => void;
  deleteNotice: (noticeId: string) => void;
  generateHallTicket: (input: {
    studentId: string;
    examTitle?: string;
    examCenter?: string;
    remarks?: string;
  }) => void;
  releaseHallTickets: (studentIds: string[]) => void;
  revokeHallTicket: (ticketId: string) => void;
  issueLibraryBook: (bookId: string, studentId: string, dueDate: string) => void;
  returnLibraryBook: (bookId: string) => void;
  updateBookFine: (bookId: string, fine: number) => void;
  addLibraryBook: (input: {
    title: string;
    author: string;
    isbn: string;
    category?: string;
  }) => void;
  createSubstitution: (input: {
    date: string;
    slotId: string;
    substituteTeacher: string;
    mode: SubstitutionRecord["mode"];
    exchangeSlotId?: string;
    reason: string;
  }) => void;
  updateSubstitution: (
    id: string,
    updates: {
      substituteTeacher?: string;
      status?: SubstitutionRecord["status"];
      reason?: string;
    },
  ) => void;
  submitSupportTicket: (input: {
    category: SupportTicket["category"];
    priority: SupportTicket["priority"];
    subject: string;
    description: string;
    attachmentName?: string;
    attachmentUrl?: string;
  }) => void;
  updateSupportTicketStatus: (
    ticketId: string,
    status: SupportTicket["status"],
    adminResponse?: string,
  ) => void;
  updateFacultySettings: (updates: Partial<FacultySettings>) => void;
}

const globalForErp = globalThis as { __MERLIN_ERP_CONTEXT__?: Context<ErpContextValue | null> };
const ErpContext = (globalForErp.__MERLIN_ERP_CONTEXT__ ??= createContext<ErpContextValue | null>(
  null,
));

export function findSchoolByCode(code: string): SchoolTenant | undefined {
  const normalized = code.trim().toUpperCase();
  return SCHOOL_TENANTS.find((s) => s.code === normalized);
}

export function ErpProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ErpDataState>(DEFAULT_STATE);
  const [viewport, setViewportState] = useState<ViewportPreset>("phone");
  const [hydrated, setHydrated] = useState(false);

  const viewMode: ViewMode = viewport === "desktop" ? "desktop" : "mobile";

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ErpDataState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          attendanceBatches: parsed.attendanceBatches ?? prev.attendanceBatches,
          attendanceEditLogs: parsed.attendanceEditLogs ?? prev.attendanceEditLogs,
          attendanceEditRequests: parsed.attendanceEditRequests ?? prev.attendanceEditRequests,
          faMarks: parsed.faMarks ?? prev.faMarks,
          behavior: (parsed.behavior ?? prev.behavior).map((b) => ({
            ...b,
            performanceCategory: b.performanceCategory ?? "Classroom Conduct",
            rating: b.rating ?? (b.type === "Positive" ? 5 : 3),
          })),
          lessonPlans: parsed.lessonPlans ?? prev.lessonPlans,
          studyMaterials: parsed.studyMaterials ?? prev.studyMaterials,
          doubts: parsed.doubts ?? prev.doubts,
          onlineClasses: parsed.onlineClasses ?? prev.onlineClasses,
          facultyProfile: parsed.facultyProfile ?? prev.facultyProfile,
          quizzes: parsed.quizzes ?? prev.quizzes,
          quizAttempts: parsed.quizAttempts ?? prev.quizAttempts,
          biometricRecords: parsed.biometricRecords ?? prev.biometricRecords,
          salaryRecords: parsed.salaryRecords ?? prev.salaryRecords,
          leaves: parsed.leaves ?? prev.leaves,
          libraryBooks: parsed.libraryBooks ?? prev.libraryBooks,
          hallTickets: parsed.hallTickets ?? prev.hallTickets,
          academicCalendar: parsed.academicCalendar ?? prev.academicCalendar,
          substitutions: parsed.substitutions ?? prev.substitutions,
          supportTickets: parsed.supportTickets ?? prev.supportTickets,
          facultySettings: parsed.facultySettings
            ? { ...prev.facultySettings, ...parsed.facultySettings }
            : prev.facultySettings,
          staff: (parsed.staff ?? prev.staff).map((s) => {
            const seedMatch = INITIAL_STAFF.find((x) => x.id === s.id || x.empId === s.empId);
            const resolvedClassTeacher = s.isClassTeacher ?? seedMatch?.isClassTeacher ?? false;
            const resolvedClassOf = s.classTeacherOf ?? seedMatch?.classTeacherOf;
            return {
              ...s,
              isClassTeacher: resolvedClassTeacher,
              ...(resolvedClassOf ? { classTeacherOf: resolvedClassOf } : {}),
              teachingSubjects:
                s.teachingSubjects ?? seedMatch?.teachingSubjects ?? (s.subject ? [s.subject] : []),
            };
          }),
          assignmentSubmissions: (parsed.assignmentSubmissions ?? prev.assignmentSubmissions).map(
            (sub) => ({
              ...sub,
              submittedDate: sub.submittedDate ?? getLocalTodayIso(),
            }),
          ),
          messages: (parsed.messages ?? prev.messages).map((thread) => ({
            ...thread,
            messages: thread.messages.map((msg, idx) => ({
              ...msg,
              id: msg.id ?? `${thread.id}-msg-${idx}`,
            })),
          })),
        }));
      }
      const savedViewport = window.localStorage.getItem(VIEWPORT_KEY);
      if (savedViewport === "android" || savedViewport === "phone" || savedViewport === "desktop") {
        setViewportState(savedViewport);
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-view-mode", viewMode);
  }, [viewMode]);

  const setViewport = (preset: ViewportPreset) => {
    setViewportState(preset);
    try {
      window.localStorage.setItem(VIEWPORT_KEY, preset);
    } catch {
      // ignore storage errors
    }
  };

  const setViewMode = (mode: ViewMode) => {
    setViewport(mode === "desktop" ? "desktop" : "phone");
  };

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated]);

  const school = findSchoolByCode(state.session?.schoolCode ?? "MERLIN01") ?? SCHOOL_TENANTS[0]!;

  useEffect(() => {
    document.documentElement.setAttribute("data-school-theme", school.theme);
  }, [school.theme]);

  const login = (schoolCode: string, role: UserRole) => {
    const matched = findSchoolByCode(schoolCode) ?? SCHOOL_TENANTS[0]!;
    const userName =
      role === "admin" ? "School Admin" : role === "faculty" ? "Dr. Priya Menon" : "Rao K. (Parent)";
    setState((prev) => ({
      ...prev,
      session: {
        schoolCode: matched.code,
        role,
        userId: role === "admin" ? "ADM01" : role === "faculty" ? "F1027" : "PAR01",
        userName,
        activeChildId: "stu-1",
      },
    }));
  };

  const logout = () => setState((prev) => ({ ...prev, session: null }));

  const setActiveChild = (childId: string) =>
    setState((prev) => ({
      ...prev,
      session: prev.session
        ? { ...prev.session, activeChildId: childId }
        : {
            schoolCode: "MERLIN01",
            role: "student",
            userId: "PAR01",
            userName: "Rao K. (Parent)",
            activeChildId: childId,
          },
    }));

  const payFee = (studentId: string, amount: number, mode: FeeReceipt["mode"]): FeeReceipt => {
    const receipt: FeeReceipt = {
      id: `rec-${Date.now()}`,
      receiptNo: `MF26${Math.floor(1000 + Math.random() * 9000)}`,
      studentId,
      title: "Online Fee Payment",
      amount,
      date: "02 Dec 2026",
      mode,
      status: "Paid",
    };
    setState((prev) => ({
      ...prev,
      receipts: [receipt, ...prev.receipts],
      students: prev.students.map((s) =>
        s.id === studentId
          ? { ...s, feePaid: s.feePaid + amount, feePending: Math.max(0, s.feePending - amount) }
          : s,
      ),
    }));
    return receipt;
  };

  const toggleHomework = (id: string) =>
    setState((prev) => ({
      ...prev,
      homework: prev.homework.map((h) => (h.id === id ? { ...h, completed: !h.completed } : h)),
    }));

  const addHomework = (item: Omit<HomeworkItem, "id" | "completed">) =>
    setState((prev) => ({
      ...prev,
      homework: [{ ...item, id: `hw-${Date.now()}`, completed: false }, ...prev.homework],
    }));

  const currentSubmissions = state.assignmentSubmissions ?? DEFAULT_STATE.assignmentSubmissions;

  const submitAssignmentWork = (input: {
    assignmentId: string;
    studentId: string;
    workNote: string;
    attachmentName: string;
    attachmentUrl?: string;
    attachmentType?: string;
  }) => {
    const todayIso = getLocalTodayIso();
    const nowLabel = `${formatAttendanceDateLabel(todayIso)} • ${new Date().toLocaleTimeString(
      "en-IN",
      { hour: "2-digit", minute: "2-digit" },
    )}`;

    setState((prev) => {
      const assignment = prev.homework.find((h) => h.id === input.assignmentId);
      const student = prev.students.find((s) => s.id === input.studentId);
      if (!assignment || !student) return prev;

      const prevSubs = prev.assignmentSubmissions ?? DEFAULT_STATE.assignmentSubmissions;
      const existing = prevSubs.find(
        (s) => s.assignmentId === input.assignmentId && s.studentId === input.studentId,
      );

      const nextSub: AssignmentSubmission = {
        id: existing?.id ?? `sub-${Date.now()}`,
        assignmentId: assignment.id,
        studentId: student.id,
        studentName: student.name,
        className: student.className,
        subject: assignment.subject,
        unit: assignment.unit ?? "General Unit",
        topic: assignment.topic ?? assignment.title,
        assignmentTitle: assignment.title,
        workNote: input.workNote.trim() || "Submitted completed assignment work.",
        attachmentName: input.attachmentName.trim() || "student_work.pdf",
        ...(input.attachmentUrl ? { attachmentUrl: input.attachmentUrl } : {}),
        ...(input.attachmentType ? { attachmentType: input.attachmentType } : {}),
        submittedDate: todayIso,
        submittedAt: nowLabel,
        status: "pending",
      };

      const nextSubs = existing
        ? prevSubs.map((s) => (s.id === existing.id ? nextSub : s))
        : [nextSub, ...prevSubs];

      return {
        ...prev,
        assignmentSubmissions: nextSubs,
        homework: prev.homework.map((h) =>
          h.id === assignment.id ? { ...h, completed: true } : h,
        ),
      };
    });
  };

  const reviewAssignmentSubmission = (
    submissionId: string,
    decision: "approved" | "rejected",
    remark?: string,
  ) => {
    const reviewedAt = formatAttendanceDateLabel(getLocalTodayIso());
    setState((prev) => ({
      ...prev,
      assignmentSubmissions: (
        prev.assignmentSubmissions ?? DEFAULT_STATE.assignmentSubmissions
      ).map((sub) =>
        sub.id === submissionId
          ? {
              ...sub,
              status: decision,
              reviewedAt,
              ...(remark && remark.trim() ? { facultyRemark: remark.trim() } : {}),
            }
          : sub,
      ),
    }));
  };

  const currentBatches = state.attendanceBatches ?? DEFAULT_STATE.attendanceBatches;
  const currentEditLogs = state.attendanceEditLogs ?? DEFAULT_STATE.attendanceEditLogs;
  const currentEditRequests = state.attendanceEditRequests ?? DEFAULT_STATE.attendanceEditRequests;
  const currentFaMarks = state.faMarks ?? DEFAULT_STATE.faMarks;

  const saveAttendanceBatch = (
    date: string,
    session: AttendanceSession,
    updates: Record<string, AttendanceStatus>,
    className?: string,
  ): SaveAttendanceResult => {
    const term = resolveTermFromDate(date);
    const firstStuId = Object.keys(updates)[0];
    const resolvedClass =
      className ?? state.students.find((s) => s.id === firstStuId)?.className ?? "Class X - A";
    const batchKey = getAttendanceBatchKey(resolvedClass, date, session);
    const monthKey = getCurrentMonthKey();
    const facultyId = state.session?.userId ?? "F1027";
    const facultyName = state.session?.userName ?? "Dr. Priya Menon";
    const nowLabel = `${formatAttendanceDateLabel(date)} • ${new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    })}`;

    const existingBatch = currentBatches.find((b) => b.key === batchKey);
    const editsUsed = currentEditLogs.filter(
      (l) => l.facultyId === facultyId && l.monthKey === monthKey,
    ).length;
    const approvedReq = currentEditRequests.find(
      (r) => r.batchKey === batchKey && r.facultyId === facultyId && r.status === "approved",
    );
    const todayIso = getLocalTodayIso();
    const daysBefore = getDaysBeforeToday(date, todayIso);

    if (daysBefore < 0) {
      return {
        ok: false,
        mode: "blocked",
        term,
        editsUsed,
        reason: "Future dates cannot be selected or uploaded.",
      };
    }

    if (existingBatch && daysBefore > MAX_ATTENDANCE_EDIT_DAYS && !approvedReq) {
      return {
        ok: false,
        mode: "blocked",
        term,
        editsUsed,
        reason: `Attendance can only be edited up to ${MAX_ATTENDANCE_EDIT_DAYS} days before today.`,
      };
    }

    if (existingBatch && editsUsed >= MONTHLY_ATTENDANCE_EDIT_LIMIT && !approvedReq) {
      return {
        ok: false,
        mode: "blocked",
        term,
        editsUsed,
        reason: `Monthly edit limit (${MONTHLY_ATTENDANCE_EDIT_LIMIT}/month) reached. Request Admin approval to reupload.`,
      };
    }

    setState((prev) => {
      const prevBatches = prev.attendanceBatches ?? DEFAULT_STATE.attendanceBatches;
      const prevLogs = prev.attendanceEditLogs ?? DEFAULT_STATE.attendanceEditLogs;
      const prevRequests = prev.attendanceEditRequests ?? DEFAULT_STATE.attendanceEditRequests;

      const nextAttendance = [...prev.attendance];
      for (const [studentId, status] of Object.entries(updates)) {
        const idx = nextAttendance.findIndex((e) => e.studentId === studentId && e.date === date);
        if (idx >= 0) {
          const existing = nextAttendance[idx]!;
          nextAttendance[idx] =
            session === "AM"
              ? { ...existing, term, am: status }
              : { ...existing, term, pm: status };
        } else {
          nextAttendance.unshift({
            id: `att-${studentId}-${date}`,
            studentId,
            date,
            term,
            am: session === "AM" ? status : "present",
            pm: session === "PM" ? status : "present",
          });
        }
      }

      const prevBatch = prevBatches.find((b) => b.key === batchKey);
      const nextBatches = prevBatch
        ? prevBatches.map((b) =>
            b.key === batchKey
              ? { ...b, term, editCount: b.editCount + 1, lastEditedAt: nowLabel }
              : b,
          )
        : [
            {
              key: batchKey,
              className: resolvedClass,
              date,
              session,
              term,
              uploadedAt: nowLabel,
              editCount: 0,
            },
            ...prevBatches,
          ];

      const prevApproved = prevRequests.find(
        (r) => r.batchKey === batchKey && r.facultyId === facultyId && r.status === "approved",
      );

      let nextLogs = prevLogs;
      let nextRequests = prevRequests;

      if (prevBatch) {
        if (prevApproved) {
          nextRequests = prevRequests.map((r) =>
            r.id === prevApproved.id ? { ...r, status: "used" as const } : r,
          );
        } else {
          nextLogs = [
            {
              id: `edit-${Date.now()}`,
              facultyId,
              facultyName,
              monthKey,
              batchKey,
              className: resolvedClass,
              date,
              session,
              term,
              editedAt: nowLabel,
            },
            ...prevLogs,
          ];
        }
      }

      return {
        ...prev,
        attendance: nextAttendance,
        attendanceBatches: nextBatches,
        attendanceEditLogs: nextLogs,
        attendanceEditRequests: nextRequests,
      };
    });

    const isReupload = Boolean(existingBatch);
    return {
      ok: true,
      mode: isReupload ? "reuploaded" : "uploaded",
      term,
      editsUsed: isReupload && !approvedReq ? editsUsed + 1 : editsUsed,
      ...(isReupload && approvedReq ? { usedAdminApproval: true } : {}),
    };
  };

  const requestAttendanceEdit = (input: {
    className: string;
    date: string;
    session: AttendanceSession;
    reason: string;
    studentId?: string;
    studentName?: string;
    requestedStatus?: AttendanceStatus;
  }): AttendanceEditRequest | null => {
    const facultyId = state.session?.userId ?? "F1027";
    const facultyName = state.session?.userName ?? "Dr. Priya Menon";
    const batchKey = getAttendanceBatchKey(input.className, input.date, input.session);
    const existingPending = currentEditRequests.find(
      (r) => r.batchKey === batchKey && r.facultyId === facultyId && r.status === "pending",
    );
    if (existingPending) return null;

    const req: AttendanceEditRequest = {
      id: `req-${Date.now()}`,
      facultyId,
      facultyName,
      ...(input.studentId ? { studentId: input.studentId } : {}),
      ...(input.studentName ? { studentName: input.studentName } : {}),
      ...(input.requestedStatus ? { requestedStatus: input.requestedStatus } : {}),
      monthKey: getCurrentMonthKey(),
      batchKey,
      className: input.className,
      date: input.date,
      session: input.session,
      term: resolveTermFromDate(input.date),
      reason: input.reason.trim() || "Need to update uploaded attendance record",
      status: "pending",
      requestedAt: new Date().toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setState((prev) => ({
      ...prev,
      attendanceEditRequests: [
        req,
        ...(prev.attendanceEditRequests ?? DEFAULT_STATE.attendanceEditRequests),
      ],
    }));
    return req;
  };

  const resolveAttendanceEditRequest = (requestId: string, decision: "approved" | "rejected") => {
    const resolvedAt = new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
    setState((prev) => ({
      ...prev,
      attendanceEditRequests: (
        prev.attendanceEditRequests ?? DEFAULT_STATE.attendanceEditRequests
      ).map((r) => (r.id === requestId ? { ...r, status: decision, resolvedAt } : r)),
    }));
  };

  const saveMarks = (studentId: string, subject: string, marks: number) =>
    setState((prev) => ({
      ...prev,
      results: prev.results.map((r) => {
        if (r.studentId !== studentId) return r;
        return {
          ...r,
          subjects: r.subjects.map((sub) =>
            sub.subject === subject ? { ...sub, marks, grade: calculateGrade(marks, sub.maxMarks) } : sub,
          ),
        };
      }),
    }));

  const saveFaMarksBatch = (input: {
    className: string;
    subject: string;
    term: AttendanceTerm;
    fa: FaAssessment;
    maxMarks: number;
    scores: Record<string, number>;
  }) => {
    const updatedAt = formatAttendanceDateLabel(getLocalTodayIso());
    setState((prev) => {
      const prevFa = prev.faMarks ?? DEFAULT_STATE.faMarks;
      const nextMap = new Map(prevFa.map((entry) => [entry.id, entry]));

      for (const [studentId, marks] of Object.entries(input.scores)) {
        const id = `${studentId}__${input.subject}__${input.term}__${input.fa}`;
        nextMap.set(id, {
          id,
          studentId,
          className: input.className,
          subject: input.subject,
          term: input.term,
          fa: input.fa,
          marks,
          maxMarks: input.maxMarks,
          grade: calculateGrade(marks, input.maxMarks),
          updatedAt,
        });
      }

      const nextResults = prev.results.map((r) => {
        const score = input.scores[r.studentId];
        if (score === undefined) return r;
        const resultIsTerm2 = r.term.includes("II");
        const matchesTerm = input.term === "Term II" ? resultIsTerm2 : !resultIsTerm2;
        if (!matchesTerm || input.fa !== "FA 1") return r;
        const hasSubject = r.subjects.some((s) => s.subject === input.subject);
        const nextSubjects = hasSubject
          ? r.subjects.map((sub) =>
              sub.subject === input.subject
                ? {
                    ...sub,
                    marks: score,
                    maxMarks: input.maxMarks,
                    grade: calculateGrade(score, input.maxMarks),
                  }
                : sub,
            )
          : [
              ...r.subjects,
              {
                subject: input.subject,
                marks: score,
                maxMarks: input.maxMarks,
                grade: calculateGrade(score, input.maxMarks),
              },
            ];
        return { ...r, subjects: nextSubjects };
      });

      return {
        ...prev,
        faMarks: Array.from(nextMap.values()),
        results: nextResults,
      };
    });
  };

  const addBehavior = (item: Omit<BehaviorRecord, "id" | "date" | "updatedAt">) => {
    const todayLabel = formatAttendanceDateLabel(getLocalTodayIso());
    setState((prev) => ({
      ...prev,
      behavior: [{ ...item, id: `beh-${Date.now()}`, date: todayLabel }, ...prev.behavior],
    }));
  };

  const updateBehavior = (
    id: string,
    updates: {
      type: BehaviorRecord["type"];
      performanceCategory: string;
      rating: BehaviorRating;
      description: string;
    },
  ) => {
    const updatedLabel = formatAttendanceDateLabel(getLocalTodayIso());
    setState((prev) => ({
      ...prev,
      behavior: prev.behavior.map((b) =>
        b.id === id
          ? {
              ...b,
              type: updates.type,
              performanceCategory: updates.performanceCategory,
              rating: updates.rating,
              description: updates.description,
              updatedAt: updatedLabel,
            }
          : b,
      ),
    }));
  };

  const replyParentMessage = (threadId: string, text: string) =>
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((m) =>
        m.id === threadId
          ? {
              ...m,
              lastMessage: text,
              time: "Just now",
              unread: 0,
              messages: [
                ...m.messages,
                { id: `cmsg-${Date.now()}`, sender: "faculty", text, time: "Just now" },
              ],
            }
          : m,
      ),
    }));

  const sendStudentParentMessage = (studentId: string, text: string): string => {
    const trimmed = text.trim();
    if (!trimmed) return "";

    const student = state.students.find((s) => s.id === studentId);
    const existing = state.messages.find(
      (m) =>
        m.studentId === studentId ||
        (student && m.studentName === student.name && m.className === student.className),
    );
    const targetThreadId = existing?.id ?? `msg-${studentId}-${Date.now()}`;
    const newMsgId = `cmsg-${Date.now()}`;

    setState((prev) => {
      const stu = prev.students.find((s) => s.id === studentId);
      const found = prev.messages.find(
        (m) =>
          m.studentId === studentId ||
          (stu && m.studentName === stu.name && m.className === stu.className),
      );
      if (found) {
        const resolvedStudentId = stu?.id ?? found.studentId;
        return {
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === found.id
              ? {
                  ...m,
                  ...(resolvedStudentId ? { studentId: resolvedStudentId } : {}),
                  lastMessage: trimmed,
                  time: "Just now",
                  unread: 0,
                  messages: [
                    ...m.messages,
                    { id: newMsgId, sender: "faculty", text: trimmed, time: "Just now" },
                  ],
                }
              : m,
          ),
        };
      }
      if (!stu) return prev;
      const newThread: ParentMessage = {
        id: targetThreadId,
        studentId: stu.id,
        parentName: stu.parentName,
        studentName: stu.name,
        className: stu.className,
        lastMessage: trimmed,
        time: "Just now",
        unread: 0,
        messages: [{ id: newMsgId, sender: "faculty", text: trimmed, time: "Just now" }],
      };
      return {
        ...prev,
        messages: [newThread, ...prev.messages],
      };
    });

    return targetThreadId;
  };

  const editFacultyMessage = (threadId: string, messageId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((thread) => {
        if (thread.id !== threadId) return thread;
        const nextMessages = thread.messages.map((msg) =>
          msg.id === messageId ? { ...msg, text: trimmed, edited: true } : msg,
        );
        const latest = nextMessages[nextMessages.length - 1];
        return {
          ...thread,
          messages: nextMessages,
          lastMessage: latest ? latest.text : "No messages yet",
        };
      }),
    }));
  };

  const deleteFacultyMessage = (threadId: string, messageId: string) => {
    setState((prev) => ({
      ...prev,
      messages: prev.messages.map((thread) => {
        if (thread.id !== threadId) return thread;
        const nextMessages = thread.messages.filter((msg) => msg.id !== messageId);
        const latest = nextMessages[nextMessages.length - 1];
        return {
          ...thread,
          messages: nextMessages,
          lastMessage: latest ? latest.text : "No messages yet",
        };
      }),
    }));
  };

  const addStudent = (student: Omit<StudentProfile, "id" | "attendancePct" | "feePaid" | "status">) =>
    setState((prev) => ({
      ...prev,
      students: [{ ...student, id: `stu-${Date.now()}`, attendancePct: 100, feePaid: 0, status: "active" }, ...prev.students],
    }));

  const addStaff = (member: Omit<StaffMember, "id" | "status">) =>
    setState((prev) => ({
      ...prev,
      staff: [{ ...member, id: `stf-${Date.now()}`, status: "Present" }, ...prev.staff],
    }));

  const addAdmission = (enquiry: Omit<AdmissionEnquiry, "id" | "date" | "stage">) =>
    setState((prev) => ({
      ...prev,
      admissions: [{ ...enquiry, id: `adm-${Date.now()}`, stage: "Enquiry", date: "02 Dec 2026" }, ...prev.admissions],
    }));

  const advanceAdmissionStage = (id: string) => {
    const order: AdmissionEnquiry["stage"][] = ["Enquiry", "Application", "Shortlisted", "Admitted"];
    setState((prev) => ({
      ...prev,
      admissions: prev.admissions.map((a) => {
        if (a.id !== id) return a;
        const nextIdx = Math.min(order.length - 1, order.indexOf(a.stage) + 1);
        return { ...a, stage: order[nextIdx] ?? "Admitted" };
      }),
    }));
  };

  const addNotice = (notice: Omit<NoticeItem, "id" | "date">) =>
    setState((prev) => ({
      ...prev,
      notices: [{ ...notice, id: `not-${Date.now()}`, date: "Just now" }, ...prev.notices],
    }));

  const togglePermission = (role: RolePermission["role"], key: keyof Omit<RolePermission, "role">) =>
    setState((prev) => ({
      ...prev,
      permissions: prev.permissions.map((p) => (p.role === role ? { ...p, [key]: !p[key] } : p)),
    }));

  const addLessonPlan = (input: Omit<LessonPlan, "id" | "progress" | "status">) =>
    setState((prev) => ({
      ...prev,
      lessonPlans: [
        { ...input, id: `lp-${Date.now()}`, progress: 0, status: "Upcoming" },
        ...prev.lessonPlans,
      ],
    }));

  const updateLessonPlanProgress = (id: string, progress: number) =>
    setState((prev) => ({
      ...prev,
      lessonPlans: prev.lessonPlans.map((lp) =>
        lp.id === id
          ? {
              ...lp,
              progress,
              status:
                progress >= 100 ? "Completed" : progress > 0 ? "In Progress" : "Upcoming",
            }
          : lp,
      ),
    }));

  const addStudyMaterial = (input: {
    className: string;
    subject: string;
    title: string;
    type: StudyMaterial["type"];
    youtubeUrl?: string;
    pdfName?: string;
    pdfUrl?: string;
    description?: string;
  }) => {
    const dateLabel = formatAttendanceDateLabel(getLocalTodayIso());
    const item: StudyMaterial = {
      id: `mat-${Date.now()}`,
      className: input.className,
      subject: input.subject,
      title: input.title,
      type: input.type,
      uploadedBy: state.facultyProfile.name,
      date: dateLabel,
      ...(input.youtubeUrl ? { youtubeUrl: input.youtubeUrl } : {}),
      ...(input.pdfName ? { pdfName: input.pdfName } : {}),
      ...(input.pdfUrl ? { pdfUrl: input.pdfUrl } : {}),
      ...(input.description ? { description: input.description } : {}),
    };
    setState((prev) => ({
      ...prev,
      studyMaterials: [item, ...prev.studyMaterials],
    }));
  };

  const updateStudyMaterial = (
    id: string,
    updates: {
      className: string;
      subject: string;
      title: string;
      type: StudyMaterial["type"];
      youtubeUrl?: string;
      pdfName?: string;
      pdfUrl?: string;
      description?: string;
    },
  ) => {
    const editedLabel = formatAttendanceDateLabel(getLocalTodayIso());
    setState((prev) => ({
      ...prev,
      studyMaterials: prev.studyMaterials.map((m) => {
        if (m.id !== id) return m;
        const next: StudyMaterial = {
          id: m.id,
          className: updates.className,
          subject: updates.subject,
          title: updates.title,
          type: updates.type,
          uploadedBy: m.uploadedBy,
          date: m.date,
          updatedAt: editedLabel,
          ...(updates.youtubeUrl ? { youtubeUrl: updates.youtubeUrl } : {}),
          ...(updates.pdfName ? { pdfName: updates.pdfName } : {}),
          ...(updates.pdfUrl ? { pdfUrl: updates.pdfUrl } : {}),
          ...(updates.description ? { description: updates.description } : {}),
        };
        return next;
      }),
    }));
  };

  const replyStudentDoubt = (
    id: string,
    reply: { text?: string; photoName?: string; photoUrl?: string },
  ) =>
    setState((prev) => ({
      ...prev,
      doubts: prev.doubts.map((d) => {
        if (d.id !== id) return d;
        const next: StudentDoubt = {
          ...d,
          status: "Resolved",
          ...(reply.text ? { reply: reply.text } : {}),
          ...(reply.photoName ? { replyPhotoName: reply.photoName } : {}),
          ...(reply.photoUrl ? { replyPhotoUrl: reply.photoUrl } : {}),
        };
        return next;
      }),
    }));

  const addOnlineClass = (
    input: Omit<OnlineClassSession, "id" | "status" | "createdBy">,
  ) =>
    setState((prev) => ({
      ...prev,
      onlineClasses: [
        {
          ...input,
          id: `oc-${Date.now()}`,
          status: "Scheduled",
          createdBy: prev.facultyProfile.name,
        },
        ...prev.onlineClasses,
      ],
    }));

  const updateOnlineClassLink = (
    id: string,
    updates: {
      platform: OnlineClassSession["platform"];
      link: string;
      date?: string;
      time?: string;
    },
  ) =>
    setState((prev) => ({
      ...prev,
      onlineClasses: prev.onlineClasses.map((oc) =>
        oc.id === id && oc.status === "Scheduled"
          ? {
              ...oc,
              platform: updates.platform,
              link: updates.link,
              date: updates.date ?? oc.date,
              time: updates.time ?? oc.time,
            }
          : oc,
      ),
    }));

  const startOnlineClass = (id: string) =>
    setState((prev) => ({
      ...prev,
      onlineClasses: prev.onlineClasses.map((oc) =>
        oc.id === id ? { ...oc, status: "Live" } : oc,
      ),
    }));

  const updateFacultyProfile = (updates: Partial<FacultyProfile>) =>
    setState((prev) => ({
      ...prev,
      facultyProfile: { ...prev.facultyProfile, ...updates },
    }));

  const updateStaffRoleAccess = (
    staffId: string,
    updates: {
      isClassTeacher: boolean;
      classTeacherOf?: string;
      teachingSubjects: string[];
    },
  ) => {
    setState((prev) => {
      const target = prev.staff.find((s) => s.id === staffId);
      const nextStaff = prev.staff.map((s) => {
        if (s.id !== staffId) return s;
        const nextSubjects =
          updates.teachingSubjects.length > 0 ? updates.teachingSubjects : [s.subject];
        const nextClassOf = updates.isClassTeacher
          ? updates.classTeacherOf ?? s.classTeacherOf ?? "Class X - A"
          : undefined;
        return {
          id: s.id,
          empId: s.empId,
          name: s.name,
          subject: nextSubjects[0] ?? s.subject,
          category: s.category,
          phone: s.phone,
          email: s.email,
          status: s.status,
          isClassTeacher: updates.isClassTeacher,
          ...(nextClassOf ? { classTeacherOf: nextClassOf } : {}),
          teachingSubjects: nextSubjects,
        };
      });

      const syncProfile =
        target && target.empId === prev.facultyProfile.empId
          ? {
              ...prev.facultyProfile,
              classTeacherOf: updates.isClassTeacher
                ? (updates.classTeacherOf ?? prev.facultyProfile.classTeacherOf)
                : "None (Subject Teacher)",
              subjectsTaught: updates.teachingSubjects.join(", ") || prev.facultyProfile.subjectsTaught,
            }
          : prev.facultyProfile;

      return {
        ...prev,
        staff: nextStaff,
        facultyProfile: syncProfile,
      };
    });
  };

  const facultyAccess = resolveFacultyAccess(state.staff, state.facultyProfile);

  const createQuiz = (input: {
    className: string;
    subject: string;
    unit: string;
    topic: string;
    title: string;
    questions: Omit<QuizMcqQuestion, "id">[];
  }): string => {
    const quizId = `qz-${Date.now()}`;
    const todayIso = getLocalTodayIso();
    const stampedQuestions: QuizMcqQuestion[] = input.questions.map((q, idx) => ({
      id: `${quizId}-q-${idx + 1}`,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
    }));
    const newQuiz: FacultyQuiz = {
      id: quizId,
      className: input.className,
      subject: input.subject,
      unit: input.unit,
      topic: input.topic,
      title: input.title,
      questions: stampedQuestions,
      createdBy: state.facultyProfile.name,
      createdDate: todayIso,
      createdAtLabel: formatAttendanceDateLabel(todayIso),
    };
    setState((prev) => ({
      ...prev,
      quizzes: [newQuiz, ...prev.quizzes],
    }));
    return quizId;
  };

  const submitQuizAttempt = (input: {
    quizId: string;
    studentId: string;
    answers: number[];
  }): QuizAttempt | null => {
    const quiz = state.quizzes.find((q) => q.id === input.quizId);
    const student = state.students.find((s) => s.id === input.studentId);
    if (!quiz || !student) return null;

    const totalQuestions = quiz.questions.length;
    const score = quiz.questions.reduce(
      (acc, q, idx) => acc + (input.answers[idx] === q.correctIndex ? 1 : 0),
      0,
    );
    const percentage =
      totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const todayIso = getLocalTodayIso();
    const attempt: QuizAttempt = {
      id: `qa-${Date.now()}`,
      quizId: quiz.id,
      quizTitle: quiz.title,
      className: quiz.className,
      subject: quiz.subject,
      unit: quiz.unit,
      topic: quiz.topic,
      studentId: student.id,
      studentName: student.name,
      answers: input.answers,
      score,
      totalQuestions,
      percentage,
      submittedDate: todayIso,
      submittedAt: `${formatAttendanceDateLabel(todayIso)}, Just now`,
    };

    setState((prev) => ({
      ...prev,
      quizAttempts: [
        attempt,
        ...prev.quizAttempts.filter(
          (a) => !(a.quizId === quiz.id && a.studentId === student.id),
        ),
      ],
    }));
    return attempt;
  };

  const punchBiometric = (input: {
    punchType: "checkIn" | "checkOut";
    latitude: number;
    longitude: number;
    photoUrl: string;
    timeLabel?: string;
    dateIso?: string;
  }): { ok: boolean; distanceMeters: number; reason?: string } => {
    const geo = verifyCampusGeofence(input.latitude, input.longitude);
    if (!geo.withinFence) {
      return {
        ok: false,
        distanceMeters: geo.distanceMeters,
        reason: `Outside permitted ${geo.radiusMeters}m campus radius (${geo.distanceMeters}m away). Move within ${geo.radiusMeters}m of school to mark attendance.`,
      };
    }

    const dateIso = input.dateIso ?? getLocalTodayIso();
    const monthKey = dateIso.slice(0, 7);
    const nowTime =
      input.timeLabel ??
      new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

    const punch: BiometricPunchDetail = {
      time: nowTime,
      latitude: Number(input.latitude.toFixed(6)),
      longitude: Number(input.longitude.toFixed(6)),
      distanceMeters: geo.distanceMeters,
      photoUrl: input.photoUrl,
      withinFence: true,
    };

    setState((prev) => {
      const existing = prev.biometricRecords.find(
        (r) => r.date === dateIso && r.empId === prev.facultyProfile.empId,
      );
      if (existing) {
        return {
          ...prev,
          biometricRecords: prev.biometricRecords.map((r) =>
            r.id === existing.id
              ? {
                  ...r,
                  status: "Present",
                  ...(input.punchType === "checkIn"
                    ? { checkIn: punch }
                    : { checkOut: punch }),
                }
              : r,
          ),
        };
      }
      const created: BiometricAttendanceRecord = {
        id: `bio-${dateIso}-${Date.now()}`,
        empId: prev.facultyProfile.empId,
        facultyName: prev.facultyProfile.name,
        academicYear: SCHOOL_TENANTS[0]?.academicYear ?? "2026–2027",
        monthKey,
        date: dateIso,
        status: "Present",
        ...(input.punchType === "checkIn" ? { checkIn: punch } : { checkOut: punch }),
      };
      return {
        ...prev,
        biometricRecords: [created, ...prev.biometricRecords],
      };
    });

    return { ok: true, distanceMeters: geo.distanceMeters };
  };

  const submitFacultyLeave = (input: {
    type: string;
    fromDate: string;
    toDate: string;
    reason: string;
    details?: string;
    proofName?: string;
    proofUrl?: string;
    substitute?: string;
  }) => {
    const todayLabel = formatAttendanceDateLabel(getLocalTodayIso());
    const nowTime = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    setState((prev) => {
      const newLeave: LeaveRequestItem = {
        id: `lv-fac-${Date.now()}`,
        applicant: prev.facultyProfile.name,
        empId: prev.facultyProfile.empId,
        role: "Faculty",
        type: input.type,
        fromDate: input.fromDate,
        toDate: input.toDate,
        reason: input.reason,
        ...(input.details ? { details: input.details } : {}),
        ...(input.proofName ? { proofName: input.proofName } : {}),
        ...(input.proofUrl ? { proofUrl: input.proofUrl } : {}),
        ...(input.substitute ? { substitute: input.substitute } : {}),
        approvingAuthority: "Principal / School Admin",
        status: "Pending",
        submittedAt: `${todayLabel}, ${nowTime}`,
      };
      return {
        ...prev,
        leaves: [newLeave, ...prev.leaves],
      };
    });
  };

  const submitStudentLeave = (input: {
    studentId: string;
    type: string;
    fromDate: string;
    toDate: string;
    reason: string;
    details?: string;
    proofName?: string;
    proofUrl?: string;
  }) => {
    const todayLabel = formatAttendanceDateLabel(getLocalTodayIso());
    const nowTime = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    setState((prev) => {
      const stu = prev.students.find((s) => s.id === input.studentId);
      if (!stu) return prev;
      const classTeacher = prev.staff.find(
        (s) => s.isClassTeacher && s.classTeacherOf === stu.className,
      );
      const newLeave: LeaveRequestItem = {
        id: `lv-stu-${Date.now()}`,
        applicant: stu.name,
        applicantId: stu.id,
        className: stu.className,
        role: "Student",
        type: input.type,
        fromDate: input.fromDate,
        toDate: input.toDate,
        reason: input.reason,
        ...(input.details ? { details: input.details } : {}),
        ...(input.proofName ? { proofName: input.proofName } : {}),
        ...(input.proofUrl ? { proofUrl: input.proofUrl } : {}),
        approvingAuthority: classTeacher
          ? `${classTeacher.name} (Class Teacher)`
          : `Class Teacher (${stu.className})`,
        status: "Pending",
        submittedAt: `${todayLabel}, ${nowTime}`,
      };
      return {
        ...prev,
        leaves: [newLeave, ...prev.leaves],
      };
    });
  };

  const resolveLeaveRequest = (
    leaveId: string,
    decision: "Approved" | "Rejected",
    remark?: string,
    reviewerName?: string,
  ) => {
    const reviewedDate = formatAttendanceDateLabel(getLocalTodayIso());
    setState((prev) => ({
      ...prev,
      leaves: prev.leaves.map((l) => {
        if (l.id !== leaveId) return l;
        const cleanRemark = remark?.trim();
        return {
          ...l,
          status: decision,
          reviewedAt: reviewedDate,
          reviewedBy: reviewerName ?? "Approving Authority",
          ...(cleanRemark ? { reviewRemark: cleanRemark } : {}),
        };
      }),
    }));
  };

  const deleteNotice = (noticeId: string) =>
    setState((prev) => ({
      ...prev,
      notices: prev.notices.filter((n) => n.id !== noticeId),
    }));

  const generateHallTicket = (input: {
    studentId: string;
    examTitle?: string;
    examCenter?: string;
    remarks?: string;
  }) => {
    const todayLabel = formatAttendanceDateLabel(getLocalTodayIso());
    setState((prev) => {
      const stu = prev.students.find((s) => s.id === input.studentId);
      if (!stu) return prev;
      const list = prev.hallTickets ?? DEFAULT_STATE.hallTickets;
      const existing = list.find((t) => t.studentId === stu.id);
      if (existing) {
        return {
          ...prev,
          hallTickets: list.map((t) =>
            t.studentId === stu.id
              ? {
                  ...t,
                  ...(input.examTitle ? { examTitle: input.examTitle } : {}),
                  ...(input.examCenter ? { examCenter: input.examCenter } : {}),
                  ...(input.remarks !== undefined ? { remarks: input.remarks } : {}),
                  status: t.status === "Released" ? "Released" : "Generated",
                  generatedAt: todayLabel,
                }
              : t,
          ),
        };
      }
      const classCode = stu.className.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
      const created: HallTicketRecord = {
        id: `ht-${Date.now()}-${stu.id}`,
        studentId: stu.id,
        studentName: stu.name,
        admissionNo: stu.admissionNo,
        rollNo: stu.rollNo,
        className: stu.className,
        hallTicketNo: `HT-2026-${classCode}-${String(stu.rollNo).padStart(2, "0")}`,
        examTitle: input.examTitle ?? "Term Exam – II",
        examCenter: input.examCenter ?? "Main Academic Block • Exam Hall",
        attendancePct: stu.attendancePct,
        feeClearance: stu.feePending > 0 ? "Pending" : "Cleared",
        status: "Generated",
        examSchedule: DEFAULT_HALL_TICKET_SCHEDULE,
        generatedAt: todayLabel,
        ...(input.remarks ? { remarks: input.remarks } : {}),
      };
      return {
        ...prev,
        hallTickets: [created, ...list],
      };
    });
  };

  const releaseHallTickets = (studentIds: string[]) => {
    if (studentIds.length === 0) return;
    const todayLabel = formatAttendanceDateLabel(getLocalTodayIso());
    setState((prev) => {
      const idSet = new Set(studentIds);
      const list = prev.hallTickets ?? DEFAULT_STATE.hallTickets;
      const existingStudentIds = new Set(list.map((t) => t.studentId));
      const updated = list.map((t) => {
        if (!idSet.has(t.studentId)) return t;
        return {
          ...t,
          status: "Released" as const,
          generatedAt: t.generatedAt ?? todayLabel,
          releasedAt: todayLabel,
          releasedBy: facultyAccess.facultyName,
        };
      });
      const additions: HallTicketRecord[] = [];
      for (const sid of studentIds) {
        if (existingStudentIds.has(sid)) continue;
        const stu = prev.students.find((s) => s.id === sid);
        if (!stu) continue;
        const classCode = stu.className.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
        additions.push({
          id: `ht-${Date.now()}-${stu.id}`,
          studentId: stu.id,
          studentName: stu.name,
          admissionNo: stu.admissionNo,
          rollNo: stu.rollNo,
          className: stu.className,
          hallTicketNo: `HT-2026-${classCode}-${String(stu.rollNo).padStart(2, "0")}`,
          examTitle: "Term Exam – II",
          examCenter: "Main Academic Block • Exam Hall",
          attendancePct: stu.attendancePct,
          feeClearance: stu.feePending > 0 ? "Pending" : "Cleared",
          status: "Released",
          examSchedule: DEFAULT_HALL_TICKET_SCHEDULE,
          generatedAt: todayLabel,
          releasedAt: todayLabel,
          releasedBy: facultyAccess.facultyName,
        });
      }
      return {
        ...prev,
        hallTickets: [...additions, ...updated],
      };
    });
  };

  const revokeHallTicket = (ticketId: string) =>
    setState((prev) => ({
      ...prev,
      hallTickets: (prev.hallTickets ?? DEFAULT_STATE.hallTickets).map((t) =>
        t.id === ticketId ? { ...t, status: "Generated" as const } : t,
      ),
    }));

  const issueLibraryBook = (bookId: string, studentId: string, dueDate: string) => {
    const todayLabel = formatAttendanceDateLabel(getLocalTodayIso());
    setState((prev) => {
      const stu = prev.students.find((s) => s.id === studentId);
      if (!stu) return prev;
      return {
        ...prev,
        libraryBooks: (prev.libraryBooks ?? DEFAULT_STATE.libraryBooks).map((b) =>
          b.id === bookId
            ? {
                ...b,
                status: "Issued" as const,
                issuedTo: stu.name,
                issuedToStudentId: stu.id,
                issuedClassName: stu.className,
                issuedDate: todayLabel,
                dueDate,
                fine: 0,
              }
            : b,
        ),
      };
    });
  };

  const returnLibraryBook = (bookId: string) =>
    setState((prev) => ({
      ...prev,
      libraryBooks: (prev.libraryBooks ?? DEFAULT_STATE.libraryBooks).map((b) => {
        if (b.id !== bookId) return b;
        return {
          id: b.id,
          isbn: b.isbn,
          title: b.title,
          author: b.author,
          ...(b.category ? { category: b.category } : {}),
          status: "Available" as const,
          fine: 0,
        };
      }),
    }));

  const updateBookFine = (bookId: string, fine: number) =>
    setState((prev) => ({
      ...prev,
      libraryBooks: (prev.libraryBooks ?? DEFAULT_STATE.libraryBooks).map((b) =>
        b.id === bookId ? { ...b, fine: Math.max(0, Math.round(fine)) } : b,
      ),
    }));

  const addLibraryBook = (input: {
    title: string;
    author: string;
    isbn: string;
    category?: string;
  }) =>
    setState((prev) => ({
      ...prev,
      libraryBooks: [
        {
          id: `bk-${Date.now()}`,
          title: input.title.trim(),
          author: input.author.trim(),
          isbn: input.isbn.trim(),
          ...(input.category ? { category: input.category } : {}),
          status: "Available" as const,
          fine: 0,
        },
        ...(prev.libraryBooks ?? DEFAULT_STATE.libraryBooks),
      ],
    }));

  const createSubstitution = (input: {
    date: string;
    slotId: string;
    substituteTeacher: string;
    mode: SubstitutionRecord["mode"];
    exchangeSlotId?: string;
    reason: string;
  }) => {
    const todayLabel = formatAttendanceDateLabel(getLocalTodayIso());
    const nowTime = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    setState((prev) => {
      const slot = prev.timetable.find((s) => s.id === input.slotId);
      if (!slot) return prev;
      const exchangeSlot = input.exchangeSlotId
        ? prev.timetable.find((s) => s.id === input.exchangeSlotId)
        : undefined;
      const summary =
        input.mode === "Period Exchange" && exchangeSlot
          ? `Exchanged with ${exchangeSlot.day} ${exchangeSlot.time} • ${exchangeSlot.className} (${exchangeSlot.subject})`
          : undefined;
      const entry: SubstitutionRecord = {
        id: `sub-${Date.now()}`,
        date: input.date,
        slotId: slot.id,
        day: slot.day,
        time: slot.time,
        className: slot.className,
        subject: slot.subject,
        room: slot.room,
        mode: input.mode,
        originalTeacher: slot.teacher,
        substituteTeacher: input.substituteTeacher,
        ...(exchangeSlot ? { exchangeSlotId: exchangeSlot.id } : {}),
        ...(summary ? { exchangeSummary: summary } : {}),
        reason: input.reason.trim(),
        status: "Confirmed",
        createdAt: `${todayLabel}, ${nowTime}`,
      };
      return {
        ...prev,
        substitutions: [entry, ...(prev.substitutions ?? DEFAULT_STATE.substitutions)],
      };
    });
  };

  const updateSubstitution = (
    id: string,
    updates: {
      substituteTeacher?: string;
      status?: SubstitutionRecord["status"];
      reason?: string;
    },
  ) => {
    const todayLabel = formatAttendanceDateLabel(getLocalTodayIso());
    setState((prev) => ({
      ...prev,
      substitutions: (prev.substitutions ?? DEFAULT_STATE.substitutions).map((s) =>
        s.id === id
          ? {
              ...s,
              ...(updates.substituteTeacher
                ? { substituteTeacher: updates.substituteTeacher }
                : {}),
              ...(updates.status ? { status: updates.status } : {}),
              ...(updates.reason !== undefined ? { reason: updates.reason } : {}),
              updatedAt: todayLabel,
            }
          : s,
      ),
    }));
  };

  const submitSupportTicket = (input: {
    category: SupportTicket["category"];
    priority: SupportTicket["priority"];
    subject: string;
    description: string;
    attachmentName?: string;
    attachmentUrl?: string;
  }) => {
    const todayLabel = formatAttendanceDateLabel(getLocalTodayIso());
    const nowTime = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    setState((prev) => {
      const current = prev.supportTickets ?? DEFAULT_STATE.supportTickets;
      const ticketNo = `SUP-2026-${String(105 + current.length)}`;
      const entry: SupportTicket = {
        id: `sup-${Date.now()}`,
        ticketNo,
        facultyId: facultyAccess.empId,
        facultyName: facultyAccess.facultyName,
        category: input.category,
        priority: input.priority,
        subject: input.subject.trim(),
        description: input.description.trim(),
        ...(input.attachmentName ? { attachmentName: input.attachmentName } : {}),
        ...(input.attachmentUrl ? { attachmentUrl: input.attachmentUrl } : {}),
        status: "Open",
        createdAt: `${todayLabel}, ${nowTime}`,
      };
      return {
        ...prev,
        supportTickets: [entry, ...current],
      };
    });
  };

  const updateSupportTicketStatus = (
    ticketId: string,
    status: SupportTicket["status"],
    adminResponse?: string,
  ) => {
    const todayLabel = formatAttendanceDateLabel(getLocalTodayIso());
    setState((prev) => ({
      ...prev,
      supportTickets: (prev.supportTickets ?? DEFAULT_STATE.supportTickets).map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status,
              ...(adminResponse?.trim()
                ? { adminResponse: adminResponse.trim(), respondedAt: todayLabel }
                : {}),
            }
          : t,
      ),
    }));
  };

  const updateFacultySettings = (updates: Partial<FacultySettings>) =>
    setState((prev) => ({
      ...prev,
      facultySettings: {
        ...(prev.facultySettings ?? DEFAULT_STATE.facultySettings),
        ...updates,
      },
    }));

  return (
    <ErpContext.Provider
      value={{
        ...state,
        attendanceBatches: currentBatches,
        attendanceEditLogs: currentEditLogs,
        attendanceEditRequests: currentEditRequests,
        faMarks: currentFaMarks,
        assignmentSubmissions: currentSubmissions,
        libraryBooks: state.libraryBooks ?? DEFAULT_STATE.libraryBooks,
        hallTickets: state.hallTickets ?? DEFAULT_STATE.hallTickets,
        academicCalendar: state.academicCalendar ?? DEFAULT_STATE.academicCalendar,
        substitutions: state.substitutions ?? DEFAULT_STATE.substitutions,
        supportTickets: state.supportTickets ?? DEFAULT_STATE.supportTickets,
        facultySettings: state.facultySettings ?? DEFAULT_STATE.facultySettings,
        hydrated,
        viewport,
        setViewport,
        viewMode,
        setViewMode,
        school,
        login,
        logout,
        setActiveChild,
        payFee,
        toggleHomework,
        addHomework,
        submitAssignmentWork,
        reviewAssignmentSubmission,
        saveAttendanceBatch,
        requestAttendanceEdit,
        resolveAttendanceEditRequest,
        saveMarks,
        saveFaMarksBatch,
        addBehavior,
        updateBehavior,
        replyParentMessage,
        sendStudentParentMessage,
        editFacultyMessage,
        deleteFacultyMessage,
        addStudent,
        addStaff,
        addAdmission,
        advanceAdmissionStage,
        addNotice,
        togglePermission,
        addLessonPlan,
        updateLessonPlanProgress,
        addStudyMaterial,
        updateStudyMaterial,
        replyStudentDoubt,
        addOnlineClass,
        updateOnlineClassLink,
        startOnlineClass,
        updateFacultyProfile,
        facultyAccess,
        updateStaffRoleAccess,
        createQuiz,
        submitQuizAttempt,
        punchBiometric,
        submitFacultyLeave,
        submitStudentLeave,
        resolveLeaveRequest,
        deleteNotice,
        generateHallTicket,
        releaseHallTickets,
        revokeHallTicket,
        issueLibraryBook,
        returnLibraryBook,
        updateBookFine,
        addLibraryBook,
        createSubstitution,
        updateSubstitution,
        submitSupportTicket,
        updateSupportTicketStatus,
        updateFacultySettings,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}

export function useErp() {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error("useErp must be used within ErpProvider");
  return ctx;
}