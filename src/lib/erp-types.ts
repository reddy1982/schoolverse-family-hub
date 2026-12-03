export type UserRole = "student" | "faculty" | "admin";
export type SchoolThemeId = "merlin" | "oakridge" | "sunrise";
export type AttendanceStatus = "present" | "absent" | "leave";
export type AttendanceSession = "AM" | "PM";
export type AttendanceTerm = "Term 1" | "Term 2";
export type ExamCode = "FA1" | "FA2" | "FA3" | "FA4" | "SA1" | "SA2";
export type ExamCategory = "Formative" | "Summative";
export type HomeworkReviewStatus = "pending" | "in_review" | "done";

export interface SchoolTenant {
  code: string;
  name: string;
  shortName: string;
  tagline: string;
  academicYear: string;
  theme: SchoolThemeId;
  city: string;
  accentLabel: string;
}

export interface ErpSession {
  schoolCode: string;
  role: UserRole;
  userId: string;
  userName: string;
  activeChildId: string;
}

export interface StudentProfile {
  id: string;
  admissionNo: string;
  name: string;
  className: string;
  rollNo: number;
  email?: string;
  dateOfBirth?: string;
  gender?: string;
  house?: string;
  address?: string;
  parentName: string;
  parentPhone: string;
  guardianEmail?: string;
  bloodGroup: string;
  busRouteId: string;
  busStop?: string;
  attendancePct: number;
  feePaid: number;
  feePending: number;
  status: "active" | "inactive";
}

export interface DailyAttendanceEntry {
  id: string;
  studentId: string;
  date: string;
  term: AttendanceTerm;
  am: AttendanceStatus;
  pm: AttendanceStatus;
}

export interface BusStop {
  name: string;
  time: string;
  status: "passed" | "current" | "upcoming";
}

export interface BusRoute {
  id: string;
  routeNo: string;
  name: string;
  vehicleNo: string;
  driverName: string;
  driverPhone: string;
  attendantName: string;
  etaMinutes: number;
  currentStop: string;
  speedKmh: number;
  studentsCount: number;
  stops: BusStop[];
}

export interface FeeItem {
  label: string;
  amount: number;
}

export interface FeeReceipt {
  id: string;
  receiptNo: string;
  studentId: string;
  title: string;
  amount: number;
  date: string;
  mode: "UPI" | "Card" | "Net Banking";
  status: "Paid";
}

export interface HomeworkItem {
  id: string;
  className: string;
  subject: string;
  title: string;
  description: string;
  dueDate: string;
  assignedBy: string;
  completed: boolean;
  reviewStatus: HomeworkReviewStatus;
}

export interface SubjectMark {
  subject: string;
  marks: number;
  maxMarks: number;
  grade: string;
}

export interface ExamResult {
  id: string;
  studentId: string;
  examCode: ExamCode;
  category: ExamCategory;
  termGroup: AttendanceTerm;
  term: string;
  examDate: string;
  published: boolean;
  subjects: SubjectMark[];
}

export interface TimetableSlot {
  id: string;
  day: string;
  time: string;
  subject: string;
  className: string;
  room: string;
  teacher: string;
  tone: "sky" | "lavender" | "mint" | "peach";
}

export type NoticePriority = "High" | "Medium" | "Low";

export interface NoticeItem {
  id: string;
  title: string;
  body: string;
  date: string;
  audience: "All" | "Parents" | "Faculty";
  category: "Event" | "Fee" | "Exam" | "Holiday";
  priority: NoticePriority;
}

export interface BehaviorRecord {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  type: "Positive" | "Remark" | "Disciplinary" | "Incident";
  description: string;
  date: string;
  loggedBy: string;
}

export interface ParentMessage {
  id: string;
  parentName: string;
  studentName: string;
  className: string;
  lastMessage: string;
  time: string;
  unread: number;
  messages: { sender: "parent" | "faculty"; text: string; time: string }[];
}

export interface StaffMember {
  id: string;
  empId: string;
  name: string;
  subject: string;
  category: "Teaching" | "Non-Teaching";
  phone: string;
  email: string;
  status: "Present" | "Leave";
}

export interface AdmissionEnquiry {
  id: string;
  studentName: string;
  applyingClass: string;
  parentName: string;
  phone: string;
  stage: "Enquiry" | "Application" | "Shortlisted" | "Admitted";
  date: string;
}

export interface RolePermission {
  role: "School Admin" | "Principal" | "Faculty" | "Parent / Student";
  attendance: boolean;
  fees: boolean;
  exams: boolean;
  transport: boolean;
  circulars: boolean;
  admissions: boolean;
}