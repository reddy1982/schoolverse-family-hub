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
  ExamResult,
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
};

interface ErpContextValue extends ErpDataState {
  hydrated: boolean;
  school: SchoolTenant;
  login: (schoolCode: string, role: UserRole) => void;
  logout: () => void;
  setActiveChild: (childId: string) => void;
  payFee: (studentId: string, amount: number, mode: FeeReceipt["mode"]) => FeeReceipt;
  toggleHomework: (id: string) => void;
  addHomework: (item: Omit<HomeworkItem, "id" | "completed">) => void;
  saveAttendanceBatch: (date: string, session: AttendanceSession, updates: Record<string, AttendanceStatus>) => void;
  saveMarks: (studentId: string, subject: string, marks: number) => void;
  addBehavior: (item: Omit<BehaviorRecord, "id" | "date">) => void;
  replyParentMessage: (threadId: string, text: string) => void;
  addStudent: (student: Omit<StudentProfile, "id" | "attendancePct" | "feePaid" | "status">) => void;
  addStaff: (member: Omit<StaffMember, "id" | "status">) => void;
  addAdmission: (enquiry: Omit<AdmissionEnquiry, "id" | "date" | "stage">) => void;
  advanceAdmissionStage: (id: string) => void;
  addNotice: (notice: Omit<NoticeItem, "id" | "date">) => void;
  togglePermission: (role: RolePermission["role"], key: keyof Omit<RolePermission, "role">) => void;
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
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ErpDataState>;
        setState((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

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
    setState((prev) => (prev.session ? { ...prev, session: { ...prev.session, activeChildId: childId } } : prev));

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
            am: session === "AM" ? status : "present",
            pm: session === "PM" ? status : "present",
          });
        }
      }
      return { ...prev, attendance: next };
    });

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
        toggleHomework,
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