import type {
  AdmissionEnquiry,
  BehaviorRecord,
  BusRoute,
  DailyAttendanceEntry,
  ExamResult,
  FeeItem,
  FeeReceipt,
  HomeworkItem,
  NoticeItem,
  ParentMessage,
  RolePermission,
  SchoolTenant,
  StaffMember,
  StudentProfile,
  TimetableSlot,
} from "./erp-types";

export const SCHOOL_TENANTS: SchoolTenant[] = [
  {
    code: "MERLIN01",
    name: "Merlin International School",
    shortName: "MERLINFLOW",
    tagline: "CBSE Affiliated • Nursery to Class X",
    academicYear: "2026 – 2027",
    theme: "merlin",
    city: "Hyderabad",
    accentLabel: "Royal Navy & Gold",
  },
  {
    code: "OAK02",
    name: "Oakridge Public School",
    shortName: "OAKRIDGE",
    tagline: "ICSE Curriculum • Class I to Class X",
    academicYear: "2026 – 2027",
    theme: "oakridge",
    city: "Bengaluru",
    accentLabel: "Emerald & Amber",
  },
  {
    code: "SUN03",
    name: "Sunrise Global Academy",
    shortName: "SUNRISE",
    tagline: "State & CBSE • Pre-Primary to Class X",
    academicYear: "2026 – 2027",
    theme: "sunrise",
    city: "Pune",
    accentLabel: "Crimson & Gold",
  },
];

export const INITIAL_STUDENTS: StudentProfile[] = [
  { id: "stu-1", admissionNo: "A1024", name: "Aditya Rao", className: "Class X - A", rollNo: 1, parentName: "Rao K. (Father)", parentPhone: "+91 98765 43210", bloodGroup: "O+", busRouteId: "bus-1", attendancePct: 94, feePaid: 45000, feePending: 5000, status: "active" },
  { id: "stu-2", admissionNo: "A1025", name: "Ananya Rao", className: "Class VI - B", rollNo: 14, parentName: "Rao K. (Father)", parentPhone: "+91 98765 43210", bloodGroup: "O+", busRouteId: "bus-1", attendancePct: 96, feePaid: 38000, feePending: 0, status: "active" },
  { id: "stu-3", admissionNo: "A1026", name: "Bhavana K", className: "Class X - A", rollNo: 2, parentName: "Kiran K.", parentPhone: "+91 98675 55432", bloodGroup: "B+", busRouteId: "bus-2", attendancePct: 91, feePaid: 40000, feePending: 10000, status: "active" },
  { id: "stu-4", admissionNo: "A1027", name: "Charan S", className: "Class X - A", rollNo: 3, parentName: "Suresh S.", parentPhone: "+91 93456 78120", bloodGroup: "A+", busRouteId: "bus-2", attendancePct: 89, feePaid: 50000, feePending: 0, status: "active" },
  { id: "stu-5", admissionNo: "A1028", name: "Deepika P", className: "Class X - A", rollNo: 4, parentName: "Prakash P.", parentPhone: "+91 91234 56789", bloodGroup: "AB+", busRouteId: "bus-1", attendancePct: 95, feePaid: 45000, feePending: 5000, status: "active" },
  { id: "stu-6", admissionNo: "A1029", name: "Eshwar G", className: "Class IX - B", rollNo: 8, parentName: "Ganesh G.", parentPhone: "+91 99887 76655", bloodGroup: "O-", busRouteId: "bus-3", attendancePct: 88, feePaid: 42000, feePending: 8000, status: "active" },
];

export const INITIAL_ATTENDANCE: DailyAttendanceEntry[] = [
  { id: "att-1", studentId: "stu-1", date: "2026-12-02", am: "present", pm: "present" },
  { id: "att-2", studentId: "stu-2", date: "2026-12-02", am: "present", pm: "present" },
  { id: "att-3", studentId: "stu-3", date: "2026-12-02", am: "present", pm: "present" },
  { id: "att-4", studentId: "stu-4", date: "2026-12-02", am: "present", pm: "absent" },
  { id: "att-5", studentId: "stu-5", date: "2026-12-02", am: "present", pm: "present" },
  { id: "att-6", studentId: "stu-1", date: "2026-12-01", am: "present", pm: "present" },
  { id: "att-7", studentId: "stu-1", date: "2026-11-30", am: "present", pm: "leave" },
  { id: "att-8", studentId: "stu-1", date: "2026-11-29", am: "absent", pm: "absent" },
  { id: "att-9", studentId: "stu-2", date: "2026-12-01", am: "present", pm: "present" },
];

export const INITIAL_BUS_ROUTES: BusRoute[] = [
  {
    id: "bus-1",
    routeNo: "Route 04",
    name: "Jubilee Hills – Campus Express",
    vehicleNo: "TS 09 UB 4421",
    driverName: "Ramesh Yadav",
    driverPhone: "+91 98480 11223",
    attendantName: "Lakshmi Devi",
    etaMinutes: 7,
    currentStop: "Film Nagar Cross",
    speedKmh: 28,
    studentsCount: 34,
    stops: [
      { name: "Madhapur Metro", time: "07:25 AM", status: "passed" },
      { name: "Jubilee Checkpost", time: "07:38 AM", status: "passed" },
      { name: "Film Nagar Cross", time: "07:48 AM", status: "current" },
      { name: "Banjara Hills Rd 12", time: "07:55 AM", status: "upcoming" },
      { name: "School Main Gate", time: "08:10 AM", status: "upcoming" },
    ],
  },
  {
    id: "bus-2",
    routeNo: "Route 07",
    name: "Kondapur – Hitech Corridor",
    vehicleNo: "TS 09 UB 7718",
    driverName: "Srinivas Rao",
    driverPhone: "+91 98480 44556",
    attendantName: "Padma K.",
    etaMinutes: 12,
    currentStop: "Gachibowli Circle",
    speedKmh: 32,
    studentsCount: 41,
    stops: [
      { name: "Kondapur X Roads", time: "07:20 AM", status: "passed" },
      { name: "Gachibowli Circle", time: "07:40 AM", status: "current" },
      { name: "Biodiversity Park", time: "07:52 AM", status: "upcoming" },
      { name: "School Main Gate", time: "08:10 AM", status: "upcoming" },
    ],
  },
];

export const FEE_STRUCTURE: FeeItem[] = [
  { label: "Tuition Fee (Annual)", amount: 38000 },
  { label: "Science & Computer Lab", amount: 5000 },
  { label: "Library & Digital Resources", amount: 3000 },
  { label: "Sports & Activity Fee", amount: 2000 },
  { label: "Examination Fee", amount: 2000 },
];

export const INITIAL_RECEIPTS: FeeReceipt[] = [
  { id: "rec-1", receiptNo: "MF260142", studentId: "stu-1", title: "Term-II Tuition Fee", amount: 25000, date: "15 Aug 2026", mode: "UPI", status: "Paid" },
  { id: "rec-2", receiptNo: "MF260089", studentId: "stu-1", title: "Term-I Tuition & Lab Fee", amount: 20000, date: "10 Apr 2026", mode: "Net Banking", status: "Paid" },
  { id: "rec-3", receiptNo: "MF260110", studentId: "stu-2", title: "Annual Fee (Full)", amount: 38000, date: "12 Apr 2026", mode: "Card", status: "Paid" },
];

export const INITIAL_HOMEWORK: HomeworkItem[] = [
  { id: "hw-1", className: "Class X - A", subject: "Mathematics", title: "Quadratic Equations — Exercise 4.3", description: "Solve Q1 to Q8 in your classwork notebook and show full factorization steps.", dueDate: "04 Dec 2026", assignedBy: "Dr. Priya Menon", completed: false },
  { id: "hw-2", className: "Class X - A", subject: "Science", title: "Carbon & Its Compounds Worksheet", description: "Draw electron dot structures for methane, ethane, and ethanoic acid.", dueDate: "05 Dec 2026", assignedBy: "Aravind Kumar", completed: false },
  { id: "hw-3", className: "Class X - A", subject: "English", title: "Formal Letter Writing Practice", description: "Write a letter to the Municipal Commissioner on rainwater harvesting.", dueDate: "03 Dec 2026", assignedBy: "Leela Nair", completed: true },
  { id: "hw-4", className: "Class VI - B", subject: "Mathematics", title: "Fractions & Decimals Drill", description: "Complete workbook page 42 (Problems 1–10).", dueDate: "04 Dec 2026", assignedBy: "Dr. Priya Menon", completed: false },
];

export const INITIAL_RESULTS: ExamResult[] = [
  {
    id: "res-1",
    studentId: "stu-1",
    term: "Term Exam – I (2026)",
    published: true,
    subjects: [
      { subject: "Mathematics", marks: 98, maxMarks: 100, grade: "A+" },
      { subject: "Science", marks: 94, maxMarks: 100, grade: "A+" },
      { subject: "Social Studies", marks: 92, maxMarks: 100, grade: "A+" },
      { subject: "English", marks: 91, maxMarks: 100, grade: "A+" },
      { subject: "Hindi / 2nd Lang", marks: 95, maxMarks: 100, grade: "A+" },
    ],
  },
  {
    id: "res-2",
    studentId: "stu-2",
    term: "Term Exam – I (2026)",
    published: true,
    subjects: [
      { subject: "Mathematics", marks: 95, maxMarks: 100, grade: "A+" },
      { subject: "Science", marks: 92, maxMarks: 100, grade: "A+" },
      { subject: "English", marks: 96, maxMarks: 100, grade: "A+" },
      { subject: "Social Studies", marks: 89, maxMarks: 100, grade: "A" },
      { subject: "Computer Science", marks: 97, maxMarks: 100, grade: "A+" },
    ],
  },
];

export const INITIAL_TIMETABLE: TimetableSlot[] = [
  { id: "tt-1", day: "Wed", time: "09:00 – 09:50 AM", subject: "Mathematics", className: "Class X - A", room: "Room 201", teacher: "Dr. Priya Menon", tone: "sky" },
  { id: "tt-2", day: "Wed", time: "10:00 – 10:50 AM", subject: "Science", className: "Class X - A", room: "Science Lab", teacher: "Aravind Kumar", tone: "mint" },
  { id: "tt-3", day: "Wed", time: "11:10 – 12:00 PM", subject: "English", className: "Class X - A", room: "Room 201", teacher: "Leela Nair", tone: "lavender" },
  { id: "tt-4", day: "Wed", time: "01:00 – 01:50 PM", subject: "Social Studies", className: "Class X - A", room: "Room 204", teacher: "Meera Joshi", tone: "peach" },
  { id: "tt-5", day: "Thu", time: "09:00 – 09:50 AM", subject: "Mathematics", className: "Class VI - B", room: "Room 105", teacher: "Dr. Priya Menon", tone: "sky" },
  { id: "tt-6", day: "Thu", time: "10:00 – 10:50 AM", subject: "Computer Science", className: "Class X - A", room: "Comp Lab", teacher: "Rakesh S", tone: "lavender" },
];

export const INITIAL_NOTICES: NoticeItem[] = [
  { id: "not-1", title: "Annual Sports Day 2026", body: "Students must report by 8:30 AM in house uniforms at the main ground on 12 Dec 2026.", date: "2h ago", audience: "All", category: "Event" },
  { id: "not-2", title: "Term-III Fee Due Reminder", body: "Kindly clear pending Term-III tuition fees before 20 Dec 2026 to avoid late charges.", date: "5h ago", audience: "Parents", category: "Fee" },
  { id: "not-3", title: "Pre-Board Exam Schedule Released", body: "Class X Pre-Board timetable is now live under Examinations. Hall tickets open next week.", date: "1d ago", audience: "All", category: "Exam" },
];

export const INITIAL_BEHAVIOR: BehaviorRecord[] = [
  { id: "beh-1", studentId: "stu-1", studentName: "Aditya Rao", className: "Class X - A", type: "Positive", description: "Led the inter-school Science Exhibition team to 1st place.", date: "01 Dec 2026", loggedBy: "Dr. Priya Menon" },
  { id: "beh-2", studentId: "stu-4", studentName: "Charan S", className: "Class X - A", type: "Remark", description: "Needs to submit Mathematics lab record on time.", date: "30 Nov 2026", loggedBy: "Dr. Priya Menon" },
];

export const INITIAL_MESSAGES: ParentMessage[] = [
  {
    id: "msg-1",
    parentName: "Rao K. (Aditya's Father)",
    studentName: "Aditya Rao",
    className: "Class X - A",
    lastMessage: "Thank you ma'am, he will revise Chapter 4 tonight.",
    time: "10:24 AM",
    unread: 1,
    messages: [
      { sender: "faculty", text: "Hello Mr. Rao, Aditya scored 98/100 in Term-I Maths. Please have him practice the Quadratic Equations sheet.", time: "10:15 AM" },
      { sender: "parent", text: "Thank you ma'am, he will revise Chapter 4 tonight.", time: "10:24 AM" },
    ],
  },
  {
    id: "msg-2",
    parentName: "Kiran K. (Bhavana's Parent)",
    studentName: "Bhavana K",
    className: "Class X - A",
    lastMessage: "Can we schedule a brief PTM call on Friday?",
    time: "Yesterday",
    unread: 0,
    messages: [
      { sender: "parent", text: "Can we schedule a brief PTM call on Friday?", time: "Yesterday" },
    ],
  },
];

export const INITIAL_STAFF: StaffMember[] = [
  { id: "stf-1", empId: "F1027", name: "Dr. Priya Menon", subject: "Mathematics", category: "Teaching", phone: "+91 98450 22110", email: "priya.menon@merlinflow.in", status: "Present" },
  { id: "stf-2", empId: "F1028", name: "Aravind Kumar", subject: "Science", category: "Teaching", phone: "+91 98450 33112", email: "aravind.k@merlinflow.in", status: "Present" },
  { id: "stf-3", empId: "F1029", name: "Leela Nair", subject: "English", category: "Teaching", phone: "+91 98450 44118", email: "leela.nair@merlinflow.in", status: "Present" },
  { id: "stf-4", empId: "F1030", name: "Rakesh S", subject: "Computer Science", category: "Teaching", phone: "+91 98450 55119", email: "rakesh.s@merlinflow.in", status: "Leave" },
  { id: "stf-5", empId: "N2004", name: "Suresh Babu", subject: "Transport Coordinator", category: "Non-Teaching", phone: "+91 98450 66120", email: "transport@merlinflow.in", status: "Present" },
];

export const INITIAL_ADMISSIONS: AdmissionEnquiry[] = [
  { id: "adm-1", studentName: "Vivaan Sharma", applyingClass: "Class I", parentName: "Rohit Sharma", phone: "+91 98111 22334", stage: "Shortlisted", date: "02 Dec 2026" },
  { id: "adm-2", studentName: "Diya Reddy", applyingClass: "Class V", parentName: "Kavitha Reddy", phone: "+91 98222 33445", stage: "Application", date: "01 Dec 2026" },
  { id: "adm-3", studentName: "Kabir Verma", applyingClass: "Class VIII", parentName: "Anil Verma", phone: "+91 98333 44556", stage: "Admitted", date: "28 Nov 2026" },
  { id: "adm-4", studentName: "Meera Iyer", applyingClass: "Class III", parentName: "Subramanian Iyer", phone: "+91 98444 55667", stage: "Enquiry", date: "02 Dec 2026" },
];

export const INITIAL_PERMISSIONS: RolePermission[] = [
  { role: "School Admin", attendance: true, fees: true, exams: true, transport: true, circulars: true, admissions: true },
  { role: "Principal", attendance: true, fees: true, exams: true, transport: true, circulars: true, admissions: true },
  { role: "Faculty", attendance: true, fees: false, exams: true, transport: false, circulars: true, admissions: false },
  { role: "Parent / Student", attendance: false, fees: true, exams: false, transport: true, circulars: false, admissions: false },
];

export function calculateGrade(marks: number, maxMarks = 100): string {
  const pct = (marks / maxMarks) * 100;
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 45) return "C";
  return "D";
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}