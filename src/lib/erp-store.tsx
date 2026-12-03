import {
  INITIAL_ASSIGNMENTS,
  INITIAL_DOUBTS,
  INITIAL_GRIEVANCES,
  INITIAL_LEAVES,
  INITIAL_LIBRARY_BOOKS,
  INITIAL_MATERIALS,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUIZ_ATTEMPTS,
  INITIAL_TEACHER_FEEDBACK,
  PRACTICE_QUIZ,
  type AppNotification,
  type GrievanceItem,
  type LeaveRequestItem,
  type LibraryBook,
  type QuizAttempt,
  type QuizQuestion,
  type StudentAssignment,
  type StudentDoubt,
  type StudyMaterial,
  type TeacherFeedbackItem,
} from "./erp-services-data";
import { getAttendanceTermForDate } from "./attendance-utils";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  calculateGrade,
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
  INITIAL_TIMETABLE,
  SCHOOL_TENANTS,
} from "./erp-seed";
import type {
  AdmissionEnquiry,
  AttendanceSession,
  AttendanceStatus,
  BehaviorRecord,
  BusRoute,
  DailyAttendanceEntry,
  ErpSession,
  ExamCode,
  ExamResult,
  FeeReceipt,
  HomeworkItem,
  HomeworkReviewStatus,
  NoticeItem,
  NoticePriority,
  ParentMessage,
  RolePermission,
  SchoolTenant,
  SchoolThemeId,
  StaffMember,
  StudentProfile,
  TimetableSlot,
  UserRole,
} from "./erp-types";

const STORAGE_KEY = "merlinflow_erp_v17";
const LEGACY_KEYS = ["merlinflow_erp_v16", "merlinflow_erp_v15", "merlinflow_erp_v14", "merlinflow_erp_v13", "merlinflow_erp_v12", "merlinflow_erp_v11", "merlinflow_erp_v10", "merlinflow_erp_v9", "merlinflow_erp_v8", "merlinflow_erp_v7", "merlinflow_erp_v6", "merlinflow_erp_v5", "merlinflow_erp_v4", "merlinflow_erp_v3", "merlinflow_erp_v2", "merlinflow_erp_v1"] as const;

export interface StudentSettings {
  preferredTheme: SchoolThemeId;
  examAlerts: boolean;
  busAlerts: boolean;
  homeworkReminders: boolean;
  attendanceWarnings: boolean;
  weeklyDigest: boolean;
  attendanceTarget: 75 | 80 | 85 | 90;
  preferredLanguage: "English" | "Telugu" | "Hindi";
}

export const DEFAULT_STUDENT_SETTINGS: StudentSettings = {
  preferredTheme: "merlin",
  examAlerts: true,
  busAlerts: true,
  homeworkReminders: true,
  attendanceWarnings: true,
  weeklyDigest: false,
  attendanceTarget: 75,
  preferredLanguage: "English",
};

function hasStudentSettingsSeed(settings?: Partial<StudentSettings>): boolean {
  return Boolean(
    settings &&
      settings.preferredTheme &&
      typeof settings.examAlerts === "boolean" &&
      typeof settings.attendanceTarget === "number",
  );
}

function hasFullAssessmentSeed(results?: ExamResult[]): boolean {
  if (!Array.isArray(results)) return false;
  const required: ExamCode[] = ["FA1", "FA2", "FA3", "FA4", "SA1", "SA2"];
  return required.every((code) =>
    results.some(
      (r) =>
        r.studentId === "stu-1" &&
        r.examCode === code &&
        Boolean(r.category) &&
        r.subjects.some((s) => s.subject === "Telugu") &&
        r.subjects.some((s) => s.subject === "EVS"),
    ),
  );
}

function hasHomeworkReviewSeed(homework?: HomeworkItem[]): boolean {
  return Array.isArray(homework) && homework.every((h) => Boolean(h.reviewStatus));
}

function normalizeHomeworkList(homework?: HomeworkItem[]): HomeworkItem[] {
  if (!Array.isArray(homework)) return INITIAL_HOMEWORK;
  return homework.map((item) => {
    const reviewStatus: HomeworkReviewStatus =
      item.reviewStatus ?? (item.completed ? "done" : "pending");
    return {
      ...item,
      reviewStatus,
      completed: reviewStatus === "done",
    };
  });
}

function hasLeaveReturnDates(leaves?: LeaveRequestItem[]): boolean {
  return Array.isArray(leaves) && leaves.every((l) => Boolean(l.returnDate));
}

function normalizeLeaves(leaves?: LeaveRequestItem[]): LeaveRequestItem[] {
  if (!Array.isArray(leaves) || leaves.length === 0) return INITIAL_LEAVES;
  return leaves.map((l) => ({
    ...l,
    returnDate: l.returnDate ?? l.toDate,
  }));
}

function hasSubjectMaterialsSeed(materials?: StudyMaterial[]): boolean {
  return (
    Array.isArray(materials) &&
    materials.some((m) => m.subject === "Telugu") &&
    materials.some((m) => m.subject === "EVS")
  );
}

function hasLibraryBooksSeed(books?: LibraryBook[]): boolean {
  return Array.isArray(books) && books.length > 0;
}

function hasDoubtTopicsSeed(doubts?: StudentDoubt[]): boolean {
  return Array.isArray(doubts) && doubts.length > 0 && doubts.every((d) => Boolean(d.topic));
}

function hasQuizQuestionsSeed(questions?: QuizQuestion[]): boolean {
  return (
    Array.isArray(questions) &&
    questions.some((q) => q.subject === "Telugu") &&
    questions.some((q) => q.subject === "EVS") &&
    questions.every((q) => Boolean(q.topic) && Boolean(q.explanation))
  );
}

function hasQuizAttemptsSeed(attempts?: QuizAttempt[]): boolean {
  return (
    Array.isArray(attempts) &&
    attempts.length > 0 &&
    attempts.every((a) => typeof a.pct === "number" && Array.isArray(a.weakTopics))
  );
}

function hasTeacherFeedbackSeed(feedbacks?: TeacherFeedbackItem[]): boolean {
  return (
    Array.isArray(feedbacks) &&
    feedbacks.length > 0 &&
    feedbacks.every((f) => Boolean(f.subject) && Boolean(f.teacherName) && Boolean(f.rating))
  );
}

function hasGrievancesSeed(grievances?: GrievanceItem[]): boolean {
  return Array.isArray(grievances) && grievances.length > 0;
}

function hasAssignmentsSeed(assignments?: StudentAssignment[]): boolean {
  return (
    Array.isArray(assignments) &&
    assignments.length > 0 &&
    assignments.every((a) => typeof a.maxMarks === "number" && Boolean(a.type))
  );
}

function hasNotificationsSeed(notifications?: AppNotification[]): boolean {
  return (
    Array.isArray(notifications) &&
    notifications.length > 0 &&
    notifications.every((n) => typeof n.read === "boolean" && Boolean(n.category))
  );
}

function hasStudentProfileSeed(students?: StudentProfile[]): boolean {
  return (
    Array.isArray(students) &&
    students.length > 0 &&
    students.some((s) => s.id === "stu-1" && Boolean(s.email) && Boolean(s.address))
  );
}

function normalizeStudentProfiles(students?: StudentProfile[]): StudentProfile[] {
  if (!Array.isArray(students) || students.length === 0) return INITIAL_STUDENTS;
  const seedById = new Map(INITIAL_STUDENTS.map((s) => [s.id, s]));
  return students.map((s) => {
    const seed = seedById.get(s.id);
    return {
      ...seed,
      ...s,
      email: s.email ?? seed?.email ?? `${s.name.toLowerCase().replace(/\s+/g, ".")}@merlinflow.edu.in`,
      dateOfBirth: s.dateOfBirth ?? seed?.dateOfBirth ?? "15 May 2011",
      gender: s.gender ?? seed?.gender ?? "Not specified",
      house: s.house ?? seed?.house ?? "Sapphire Blue",
      address: s.address ?? seed?.address ?? "Hyderabad, Telangana",
      guardianEmail: s.guardianEmail ?? seed?.guardianEmail ?? "parent@merlinflow.in",
      busStop: s.busStop ?? seed?.busStop ?? "School Bus Stop",
    };
  });
}

function hasNoticePrioritySeed(notices?: NoticeItem[]): boolean {
  return (
    Array.isArray(notices) &&
    notices.some((n) => n.id === "not-4") &&
    notices.every(
      (n) => n.priority === "High" || n.priority === "Medium" || n.priority === "Low",
    )
  );
}

function normalizeNotices(notices?: NoticeItem[]): NoticeItem[] {
  if (!Array.isArray(notices) || notices.length === 0) return INITIAL_NOTICES;
  const seedById = new Map(INITIAL_NOTICES.map((n) => [n.id, n]));
  const updated = notices.map((n) => ({
    ...n,
    priority:
      n.priority ??
      seedById.get(n.id)?.priority ??
      (n.category === "Exam" ? "High" : n.category === "Fee" ? "Medium" : "Low"),
  }));
  const missingSeeds = INITIAL_NOTICES.filter(
    (seed) => !updated.some((u) => u.id === seed.id),
  );
  return [...updated, ...missingSeeds];
}

interface ErpDataState {
  session: ErpSession | null;
  students: StudentProfile[];
  attendance: DailyAttendanceEntry[];
  busRoutes: BusRoute[];
  receipts: FeeReceipt[];
  homework: HomeworkItem[];
  results: ExamResult[];
  timetable: TimetableSlot[];
  notices: NoticeItem[];
  behavior: BehaviorRecord[];
  messages: ParentMessage[];
  staff: StaffMember[];
  admissions: AdmissionEnquiry[];
  permissions: RolePermission[];
  leaves: LeaveRequestItem[];
  materials: StudyMaterial[];
  libraryBooks: LibraryBook[];
  doubts: StudentDoubt[];
  quizQuestions: QuizQuestion[];
  quizAttempts: QuizAttempt[];
  teacherFeedbacks: TeacherFeedbackItem[];
  grievances: GrievanceItem[];
  assignments: StudentAssignment[];
  notifications: AppNotification[];
  studentSettings: StudentSettings;
}

const DEFAULT_STATE: ErpDataState = {
  session: null,
  students: INITIAL_STUDENTS,
  attendance: INITIAL_ATTENDANCE,
  busRoutes: INITIAL_BUS_ROUTES,
  receipts: INITIAL_RECEIPTS,
  homework: INITIAL_HOMEWORK,
  results: INITIAL_RESULTS,
  timetable: INITIAL_TIMETABLE,
  notices: INITIAL_NOTICES,
  behavior: INITIAL_BEHAVIOR,
  messages: INITIAL_MESSAGES,
  staff: INITIAL_STAFF,
  admissions: INITIAL_ADMISSIONS,
  permissions: INITIAL_PERMISSIONS,
  leaves: INITIAL_LEAVES,
  materials: INITIAL_MATERIALS,
  libraryBooks: INITIAL_LIBRARY_BOOKS,
  doubts: INITIAL_DOUBTS,
  quizQuestions: PRACTICE_QUIZ,
  quizAttempts: INITIAL_QUIZ_ATTEMPTS,
  teacherFeedbacks: INITIAL_TEACHER_FEEDBACK,
  grievances: INITIAL_GRIEVANCES,
  assignments: INITIAL_ASSIGNMENTS,
  notifications: INITIAL_NOTIFICATIONS,
  studentSettings: DEFAULT_STUDENT_SETTINGS,
};

interface ErpContextValue extends ErpDataState {
  hydrated: boolean;
  school: SchoolTenant;
  login: (schoolCode: string, role: UserRole) => void;
  logout: () => void;
  setActiveChild: (childId: string) => void;
  payFee: (
    studentId: string,
    amount: number,
    mode: FeeReceipt["mode"],
    title?: string,
  ) => FeeReceipt;
  toggleStudentHomeworkReview: (id: string) => void;
  reviewHomework: (id: string, nextStatus: HomeworkReviewStatus) => void;
  addHomework: (item: Omit<HomeworkItem, "id" | "completed" | "reviewStatus">) => void;
  saveAttendanceBatch: (date: string, session: AttendanceSession, updates: Record<string, AttendanceStatus>) => void;
  saveMarks: (studentId: string, subject: string, marks: number, examCode?: ExamCode) => void;
  addBehavior: (item: Omit<BehaviorRecord, "id" | "date">) => void;
  replyParentMessage: (threadId: string, text: string) => void;
  addStudent: (student: Omit<StudentProfile, "id" | "attendancePct" | "feePaid" | "status">) => void;
  addStaff: (member: Omit<StaffMember, "id" | "status">) => void;
  addAdmission: (enquiry: Omit<AdmissionEnquiry, "id" | "date" | "stage">) => void;
  advanceAdmissionStage: (id: string) => void;
  addNotice: (notice: Omit<NoticeItem, "id" | "date" | "priority"> & { priority?: NoticePriority }) => void;
  togglePermission: (role: RolePermission["role"], key: keyof Omit<RolePermission, "role">) => void;
  addLeaveRequest: (item: Omit<LeaveRequestItem, "id" | "status">) => void;
  updateLeaveStatus: (id: string, status: LeaveRequestItem["status"]) => void;
  addStudyMaterial: (item: Omit<StudyMaterial, "id" | "date">) => void;
  requestLibraryBookAction: (
    id: string,
    action: "take" | "return",
    studentName: string,
    dueDate?: string,
  ) => void;
  cancelLibraryBookRequest: (id: string) => void;
  reviewLibraryBookRequest: (id: string, decision: "accept" | "reject") => void;
  librarianUpdateBook: (
    id: string,
    updates: {
      status: LibraryBook["status"];
      issuedTo?: string;
      dueDate?: string;
      fine?: number;
    },
  ) => void;
  addStudentDoubt: (item: Omit<StudentDoubt, "id" | "status" | "time">) => void;
  replyStudentDoubt: (id: string, reply: string) => void;
  addQuizAttempt: (attempt: Omit<QuizAttempt, "id" | "date"> & { date?: string }) => QuizAttempt;
  addQuizQuestion: (question: Omit<QuizQuestion, "id">) => void;
  addTeacherFeedback: (item: Omit<TeacherFeedbackItem, "id" | "date" | "status">) => void;
  acknowledgeTeacherFeedback: (id: string) => void;
  addGrievance: (item: Omit<GrievanceItem, "id" | "status" | "date">) => void;
  resetStudentFeeDue: (studentId: string, pendingAmount?: number) => void;
  submitAssignment: (
    id: string,
    payload: { submissionNote?: string; fileName?: string; fileUrl?: string },
  ) => void;
  gradeAssignment: (id: string, obtainedMarks: number, teacherRemark?: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateStudentProfile: (
    studentId: string,
    updates: Partial<
      Pick<
        StudentProfile,
        "parentPhone" | "email" | "guardianEmail" | "address" | "bloodGroup" | "busStop"
      >
    >,
  ) => void;
  updateStudentSettings: (updates: Partial<StudentSettings>) => void;
  resetDemoData: () => void;
}

const ErpContext = createContext<ErpContextValue | null>(null);

export function findSchoolByCode(code: string): SchoolTenant | undefined {
  const normalized = code.trim().toUpperCase();
  return SCHOOL_TENANTS.find((s) => s.code === normalized);
}

export function ErpProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ErpDataState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const currentRaw = window.localStorage.getItem(STORAGE_KEY);
      const legacyRaw =
        currentRaw ??
        LEGACY_KEYS.map((k) => window.localStorage.getItem(k)).find((v) => v !== null) ??
        null;
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw) as Partial<ErpDataState>;
        const rawStudents =
          !currentRaw && Array.isArray(parsed.students)
            ? parsed.students.map((s) =>
                s.id === "stu-1" && s.feePending <= 0
                  ? { ...s, feePaid: 45000, feePending: 5000 }
                  : s,
              )
            : parsed.students;
        const nextStudents = hasStudentProfileSeed(rawStudents)
          ? rawStudents
          : normalizeStudentProfiles(rawStudents);
        const hasTerms =
          Array.isArray(parsed.attendance) &&
          parsed.attendance.some((entry) => entry.term === "Term 1");
        const normalizedAttendance = hasTerms
          ? parsed.attendance?.map((entry) => ({
              ...entry,
              term: entry.term ?? getAttendanceTermForDate(entry.date),
            }))
          : INITIAL_ATTENDANCE;
        const nextResults = hasFullAssessmentSeed(parsed.results)
          ? parsed.results
          : INITIAL_RESULTS;
        const nextHomework = hasHomeworkReviewSeed(parsed.homework)
          ? parsed.homework
          : normalizeHomeworkList(parsed.homework);
        const nextLeaves = hasLeaveReturnDates(parsed.leaves)
          ? parsed.leaves
          : normalizeLeaves(parsed.leaves);
        const nextMaterials = hasSubjectMaterialsSeed(parsed.materials)
          ? parsed.materials
          : INITIAL_MATERIALS;
        const nextLibraryBooks = hasLibraryBooksSeed(parsed.libraryBooks)
          ? parsed.libraryBooks
          : INITIAL_LIBRARY_BOOKS;
        const nextDoubts = hasDoubtTopicsSeed(parsed.doubts)
          ? parsed.doubts
          : INITIAL_DOUBTS;
        const nextQuizQuestions = hasQuizQuestionsSeed(parsed.quizQuestions)
          ? parsed.quizQuestions
          : PRACTICE_QUIZ;
        const nextQuizAttempts = hasQuizAttemptsSeed(parsed.quizAttempts)
          ? parsed.quizAttempts
          : INITIAL_QUIZ_ATTEMPTS;
        const nextTeacherFeedbacks = hasTeacherFeedbackSeed(parsed.teacherFeedbacks)
          ? parsed.teacherFeedbacks
          : INITIAL_TEACHER_FEEDBACK;
        const nextGrievances = hasGrievancesSeed(parsed.grievances)
          ? parsed.grievances
          : INITIAL_GRIEVANCES;
        const nextNotices = hasNoticePrioritySeed(parsed.notices)
          ? parsed.notices
          : normalizeNotices(parsed.notices);
        const nextAssignments = hasAssignmentsSeed(parsed.assignments)
          ? parsed.assignments
          : INITIAL_ASSIGNMENTS;
        const nextNotifications = hasNotificationsSeed(parsed.notifications)
          ? parsed.notifications
          : INITIAL_NOTIFICATIONS;
        const nextStudentSettings: StudentSettings = hasStudentSettingsSeed(
          parsed.studentSettings,
        )
          ? { ...DEFAULT_STUDENT_SETTINGS, ...parsed.studentSettings }
          : DEFAULT_STUDENT_SETTINGS;
        setState((prev) => ({
          ...prev,
          ...parsed,
          ...(nextStudents ? { students: nextStudents } : {}),
          ...(normalizedAttendance ? { attendance: normalizedAttendance } : {}),
          ...(nextResults ? { results: nextResults } : {}),
          ...(nextHomework ? { homework: nextHomework } : {}),
          ...(nextLeaves ? { leaves: nextLeaves } : {}),
          ...(nextMaterials ? { materials: nextMaterials } : {}),
          ...(nextLibraryBooks ? { libraryBooks: nextLibraryBooks } : {}),
          ...(nextDoubts ? { doubts: nextDoubts } : {}),
          ...(nextQuizQuestions ? { quizQuestions: nextQuizQuestions } : {}),
          ...(nextQuizAttempts ? { quizAttempts: nextQuizAttempts } : {}),
          ...(nextTeacherFeedbacks ? { teacherFeedbacks: nextTeacherFeedbacks } : {}),
          ...(nextGrievances ? { grievances: nextGrievances } : {}),
          ...(nextNotices ? { notices: nextNotices } : {}),
          ...(nextAssignments ? { assignments: nextAssignments } : {}),
          ...(nextNotifications ? { notifications: nextNotifications } : {}),
          studentSettings: nextStudentSettings,
        }));
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (
      !hasFullAssessmentSeed(state.results) ||
      !hasHomeworkReviewSeed(state.homework) ||
      !hasLeaveReturnDates(state.leaves) ||
      !hasSubjectMaterialsSeed(state.materials) ||
      !hasLibraryBooksSeed(state.libraryBooks) ||
      !hasDoubtTopicsSeed(state.doubts) ||
      !hasQuizQuestionsSeed(state.quizQuestions) ||
      !hasQuizAttemptsSeed(state.quizAttempts) ||
      !hasTeacherFeedbackSeed(state.teacherFeedbacks) ||
      !hasGrievancesSeed(state.grievances) ||
      !hasNoticePrioritySeed(state.notices) ||
      !hasAssignmentsSeed(state.assignments) ||
      !hasNotificationsSeed(state.notifications) ||
      !hasStudentProfileSeed(state.students) ||
      !hasStudentSettingsSeed(state.studentSettings)
    ) {
      setState((prev) => ({
        ...prev,
        students: hasStudentProfileSeed(prev.students)
          ? prev.students
          : normalizeStudentProfiles(prev.students),
        results: hasFullAssessmentSeed(prev.results) ? prev.results : INITIAL_RESULTS,
        homework: hasHomeworkReviewSeed(prev.homework)
          ? prev.homework
          : normalizeHomeworkList(prev.homework),
        leaves: hasLeaveReturnDates(prev.leaves)
          ? prev.leaves
          : normalizeLeaves(prev.leaves),
        materials: hasSubjectMaterialsSeed(prev.materials) ? prev.materials : INITIAL_MATERIALS,
        libraryBooks: hasLibraryBooksSeed(prev.libraryBooks)
          ? prev.libraryBooks
          : INITIAL_LIBRARY_BOOKS,
        doubts: hasDoubtTopicsSeed(prev.doubts) ? prev.doubts : INITIAL_DOUBTS,
        quizQuestions: hasQuizQuestionsSeed(prev.quizQuestions)
          ? prev.quizQuestions
          : PRACTICE_QUIZ,
        quizAttempts: hasQuizAttemptsSeed(prev.quizAttempts)
          ? prev.quizAttempts
          : INITIAL_QUIZ_ATTEMPTS,
        teacherFeedbacks: hasTeacherFeedbackSeed(prev.teacherFeedbacks)
          ? prev.teacherFeedbacks
          : INITIAL_TEACHER_FEEDBACK,
        grievances: hasGrievancesSeed(prev.grievances)
          ? prev.grievances
          : INITIAL_GRIEVANCES,
        notices: hasNoticePrioritySeed(prev.notices)
          ? prev.notices
          : normalizeNotices(prev.notices),
        assignments: hasAssignmentsSeed(prev.assignments)
          ? prev.assignments
          : INITIAL_ASSIGNMENTS,
        notifications: hasNotificationsSeed(prev.notifications)
          ? prev.notifications
          : INITIAL_NOTIFICATIONS,
        studentSettings: hasStudentSettingsSeed(prev.studentSettings)
          ? { ...DEFAULT_STUDENT_SETTINGS, ...prev.studentSettings }
          : DEFAULT_STUDENT_SETTINGS,
      }));
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated]);

  const school = findSchoolByCode(state.session?.schoolCode ?? "MERLIN01") ?? SCHOOL_TENANTS[0]!;

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-school-theme",
      state.studentSettings?.preferredTheme ?? school.theme,
    );
  }, [state.studentSettings?.preferredTheme, school.theme]);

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
    setState((prev) => (prev.session ? { ...prev, session: { ...prev.session, activeChildId: childId } } : prev));

  const payFee = (
    studentId: string,
    amount: number,
    mode: FeeReceipt["mode"],
    title = "Online Fee Payment",
  ): FeeReceipt => {
    const receipt: FeeReceipt = {
      id: `rec-${Date.now()}`,
      receiptNo: `MF26${Math.floor(1000 + Math.random() * 9000)}`,
      studentId,
      title,
      amount,
      date: "04 Dec 2026",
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
      notifications: [
        {
          id: `notif-${Date.now()}`,
          category: "Fees",
          title: `Fee Receipt #${receipt.receiptNo} Generated`,
          body: `${title}: ₹${amount.toLocaleString("en-IN")} received via ${mode}.`,
          time: "Just now",
          read: false,
          target: "fees",
        },
        ...prev.notifications,
      ],
    }));
    return receipt;
  };

  const toggleStudentHomeworkReview = (id: string) =>
    setState((prev) => ({
      ...prev,
      homework: prev.homework.map((h) => {
        if (h.id !== id || h.reviewStatus === "done") return h;
        const nextStatus: HomeworkReviewStatus =
          h.reviewStatus === "in_review" ? "pending" : "in_review";
        return { ...h, reviewStatus: nextStatus, completed: false };
      }),
    }));

  const reviewHomework = (id: string, nextStatus: HomeworkReviewStatus) =>
    setState((prev) => ({
      ...prev,
      homework: prev.homework.map((h) =>
        h.id === id ? { ...h, reviewStatus: nextStatus, completed: nextStatus === "done" } : h,
      ),
    }));

  const addHomework = (item: Omit<HomeworkItem, "id" | "completed" | "reviewStatus">) =>
    setState((prev) => ({
      ...prev,
      homework: [
        { ...item, id: `hw-${Date.now()}`, completed: false, reviewStatus: "pending" },
        ...prev.homework,
      ],
    }));

  const saveAttendanceBatch = (date: string, session: AttendanceSession, updates: Record<string, AttendanceStatus>) =>
    setState((prev) => {
      const next = [...prev.attendance];
      for (const [studentId, status] of Object.entries(updates)) {
        const idx = next.findIndex((e) => e.studentId === studentId && e.date === date);
        if (idx >= 0) {
          const existing = next[idx]!;
          next[idx] = session === "AM" ? { ...existing, am: status } : { ...existing, pm: status };
        } else {
          next.unshift({
            id: `att-${studentId}-${date}`,
            studentId,
            date,
            term: getAttendanceTermForDate(date),
            am: session === "AM" ? status : "present",
            pm: session === "PM" ? status : "present",
          });
        }
      }
      return { ...prev, attendance: next };
    });

  const saveMarks = (studentId: string, subject: string, marks: number, examCode: ExamCode = "SA1") =>
    setState((prev) => ({
      ...prev,
      results: prev.results.map((r) => {
        if (r.studentId !== studentId || r.examCode !== examCode) return r;
        return {
          ...r,
          subjects: r.subjects.map((sub) =>
            sub.subject === subject ? { ...sub, marks, grade: calculateGrade(marks, sub.maxMarks) } : sub,
          ),
        };
      }),
    }));

  const addBehavior = (item: Omit<BehaviorRecord, "id" | "date">) =>
    setState((prev) => ({
      ...prev,
      behavior: [{ ...item, id: `beh-${Date.now()}`, date: "02 Dec 2026" }, ...prev.behavior],
    }));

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
              messages: [...m.messages, { sender: "faculty", text, time: "Just now" }],
            }
          : m,
      ),
    }));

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

  const addNotice = (
    notice: Omit<NoticeItem, "id" | "date" | "priority"> & { priority?: NoticePriority },
  ) =>
    setState((prev) => ({
      ...prev,
      notices: [
        {
          ...notice,
          priority: notice.priority ?? "Medium",
          id: `not-${Date.now()}`,
          date: "Just now",
        },
        ...prev.notices,
      ],
    }));

  const togglePermission = (role: RolePermission["role"], key: keyof Omit<RolePermission, "role">) =>
    setState((prev) => ({
      ...prev,
      permissions: prev.permissions.map((p) => (p.role === role ? { ...p, [key]: !p[key] } : p)),
    }));

  const addLeaveRequest = (item: Omit<LeaveRequestItem, "id" | "status">) =>
    setState((prev) => ({
      ...prev,
      leaves: [{ ...item, id: `lv-${Date.now()}`, status: "Pending" }, ...prev.leaves],
    }));

  const updateLeaveStatus = (id: string, status: LeaveRequestItem["status"]) =>
    setState((prev) => ({
      ...prev,
      leaves: prev.leaves.map((l) => (l.id === id ? { ...l, status } : l)),
    }));

  const addStudyMaterial = (item: Omit<StudyMaterial, "id" | "date">) =>
    setState((prev) => ({
      ...prev,
      materials: [{ ...item, id: `mat-${Date.now()}`, date: "04 Dec 2026" }, ...prev.materials],
    }));

  const requestLibraryBookAction = (
    id: string,
    action: "take" | "return",
    studentName: string,
    dueDate = "18 Dec 2026",
  ) =>
    setState((prev) => ({
      ...prev,
      libraryBooks: prev.libraryBooks.map((book) => {
        if (book.id !== id) return book;
        return {
          ...book,
          pendingAction: action,
          requestedBy: studentName,
          ...(action === "take" ? { requestedDueDate: dueDate } : {}),
        };
      }),
    }));

  const cancelLibraryBookRequest = (id: string) =>
    setState((prev) => ({
      ...prev,
      libraryBooks: prev.libraryBooks.map((book) => {
        if (book.id !== id) return book;
        const { pendingAction: _pa, requestedBy: _rb, requestedDueDate: _rd, ...clean } = book;
        return clean;
      }),
    }));

  const reviewLibraryBookRequest = (id: string, decision: "accept" | "reject") =>
    setState((prev) => ({
      ...prev,
      libraryBooks: prev.libraryBooks.map((book) => {
        if (book.id !== id || !book.pendingAction) return book;
        const { pendingAction, requestedBy, requestedDueDate, ...base } = book;
        if (decision === "reject") {
          return base;
        }
        if (pendingAction === "take") {
          return {
            ...base,
            status: "Issued",
            issuedTo: requestedBy ?? "Aditya Rao",
            dueDate: requestedDueDate ?? "18 Dec 2026",
            fine: 0,
          };
        }
        return {
          id: base.id,
          isbn: base.isbn,
          title: base.title,
          author: base.author,
          status: "Available",
          fine: 0,
        };
      }),
    }));

  const librarianUpdateBook = (
    id: string,
    updates: {
      status: LibraryBook["status"];
      issuedTo?: string;
      dueDate?: string;
      fine?: number;
    },
  ) =>
    setState((prev) => ({
      ...prev,
      libraryBooks: prev.libraryBooks.map((book) => {
        if (book.id !== id) return book;
        if (updates.status === "Available") {
          return {
            id: book.id,
            isbn: book.isbn,
            title: book.title,
            author: book.author,
            status: "Available",
            fine: 0,
          };
        }
        return {
          id: book.id,
          isbn: book.isbn,
          title: book.title,
          author: book.author,
          status: "Issued",
          issuedTo: updates.issuedTo ?? book.issuedTo ?? "Aditya Rao",
          dueDate: updates.dueDate ?? book.dueDate ?? "18 Dec 2026",
          fine: updates.fine ?? book.fine,
        };
      }),
    }));

  const addStudentDoubt = (item: Omit<StudentDoubt, "id" | "status" | "time">) =>
    setState((prev) => ({
      ...prev,
      doubts: [
        { ...item, id: `dbt-${Date.now()}`, status: "Open", time: "Just now" },
        ...prev.doubts,
      ],
    }));

  const replyStudentDoubt = (id: string, reply: string) =>
    setState((prev) => {
      const targetDoubt = prev.doubts.find((d) => d.id === id);
      return {
        ...prev,
        doubts: prev.doubts.map((d) =>
          d.id === id ? { ...d, reply, status: "Resolved" } : d,
        ),
        notifications: targetDoubt
          ? [
              {
                id: `notif-${Date.now()}`,
                category: "Academics",
                title: `Doubt Answered (${targetDoubt.subject})`,
                body: `${targetDoubt.topic}: ${reply}`,
                time: "Just now",
                read: false,
                target: "doubts",
              },
              ...prev.notifications,
            ]
          : prev.notifications,
      };
    });

  const addQuizAttempt = (
    item: Omit<QuizAttempt, "id" | "date"> & { date?: string },
  ): QuizAttempt => {
    const attempt: QuizAttempt = {
      id: `qa-${Date.now()}`,
      studentId: item.studentId,
      subject: item.subject,
      score: item.score,
      total: item.total,
      pct: item.pct,
      date: item.date ?? new Date().toISOString().slice(0, 10),
      weakTopics: item.weakTopics,
      answers: item.answers,
    };
    setState((prev) => ({
      ...prev,
      quizAttempts: [...prev.quizAttempts, attempt],
    }));
    return attempt;
  };

  const addQuizQuestion = (question: Omit<QuizQuestion, "id">) =>
    setState((prev) => ({
      ...prev,
      quizQuestions: [
        ...prev.quizQuestions,
        { ...question, id: `q-custom-${Date.now()}` },
      ],
    }));

  const addTeacherFeedback = (
    item: Omit<TeacherFeedbackItem, "id" | "date" | "status">,
  ) =>
    setState((prev) => ({
      ...prev,
      teacherFeedbacks: [
        {
          ...item,
          id: `tfb-${Date.now()}`,
          date: "04 Dec 2026",
          status: "Submitted",
        },
        ...prev.teacherFeedbacks,
      ],
    }));

  const acknowledgeTeacherFeedback = (id: string) =>
    setState((prev) => ({
      ...prev,
      teacherFeedbacks: prev.teacherFeedbacks.map((f) =>
        f.id === id ? { ...f, status: "Acknowledged" } : f,
      ),
    }));

  const addGrievance = (item: Omit<GrievanceItem, "id" | "status" | "date">) =>
    setState((prev) => ({
      ...prev,
      grievances: [
        { ...item, id: `gr-${Date.now()}`, status: "Open", date: "04 Dec 2026" },
        ...prev.grievances,
      ],
    }));

  const resetStudentFeeDue = (studentId: string, pendingAmount = 25000) =>
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId
          ? {
              ...s,
              feePaid: Math.max(0, 50000 - pendingAmount),
              feePending: pendingAmount,
            }
          : s,
      ),
    }));

  const submitAssignment = (
    id: string,
    payload: { submissionNote?: string; fileName?: string; fileUrl?: string },
  ) =>
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === id
          ? {
              ...a,
              status: "Submitted",
              submittedAt: "04 Dec 2026",
              ...(payload.submissionNote ? { submissionNote: payload.submissionNote } : {}),
              ...(payload.fileName ? { fileName: payload.fileName } : {}),
              ...(payload.fileUrl ? { fileUrl: payload.fileUrl } : {}),
            }
          : a,
      ),
    }));

  const gradeAssignment = (
    id: string,
    obtainedMarks: number,
    teacherRemark?: string,
  ) =>
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === id
          ? {
              ...a,
              status: "Graded",
              obtainedMarks: Math.min(a.maxMarks, Math.max(0, obtainedMarks)),
              ...(teacherRemark ? { teacherRemark } : {}),
            }
          : a,
      ),
    }));

  const markNotificationRead = (id: string) =>
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    }));

  const markAllNotificationsRead = () =>
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));

  const updateStudentProfile = (
    studentId: string,
    updates: Partial<
      Pick<
        StudentProfile,
        "parentPhone" | "email" | "guardianEmail" | "address" | "bloodGroup" | "busStop"
      >
    >,
  ) =>
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? { ...s, ...updates } : s,
      ),
    }));

  const updateStudentSettings = (updates: Partial<StudentSettings>) =>
    setState((prev) => ({
      ...prev,
      studentSettings: { ...prev.studentSettings, ...updates },
    }));

  const resetDemoData = () =>
    setState((prev) => ({
      ...DEFAULT_STATE,
      session: prev.session,
    }));

  return (
    <ErpContext.Provider
      value={{
        ...state,
        hydrated,
        school,
        login,
        logout,
        setActiveChild,
        payFee,
        toggleStudentHomeworkReview,
        reviewHomework,
        addHomework,
        saveAttendanceBatch,
        saveMarks,
        addBehavior,
        replyParentMessage,
        addStudent,
        addStaff,
        addAdmission,
        advanceAdmissionStage,
        addNotice,
        togglePermission,
        addLeaveRequest,
        updateLeaveStatus,
        addStudyMaterial,
        requestLibraryBookAction,
        cancelLibraryBookRequest,
        reviewLibraryBookRequest,
        librarianUpdateBook,
        addStudentDoubt,
        replyStudentDoubt,
        addQuizAttempt,
        addQuizQuestion,
        addTeacherFeedback,
        acknowledgeTeacherFeedback,
        addGrievance,
        resetStudentFeeDue,
        submitAssignment,
        gradeAssignment,
        markNotificationRead,
        markAllNotificationsRead,
        updateStudentProfile,
        updateStudentSettings,
        resetDemoData,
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