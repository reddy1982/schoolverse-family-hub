import { makeVerificationPhotoSvgDataUrl } from "./biometric-geo";

export interface LibraryBook {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category?: string;
  status: "Available" | "Issued";
  issuedTo?: string;
  issuedToStudentId?: string;
  issuedClassName?: string;
  issuedDate?: string;
  dueDate?: string;
  fine: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: "Uniforms" | "Books" | "Lab" | "Sports";
  stock: number;
  minStock: number;
  unit: string;
}

export interface ExpenseEntry {
  id: string;
  title: string;
  category: "Transport Fuel" | "Utilities" | "Lab Supplies" | "Events";
  amount: number;
  date: string;
  type: "Expense" | "Income";
}

export interface LessonPlan {
  id: string;
  className: string;
  subject: string;
  term: "Term I" | "Term II";
  unit: string;
  targetDate: string;
  dedicatedDays?: number;
  progress: number;
  status: "Completed" | "In Progress" | "Upcoming";
}

export interface StudyMaterial {
  id: string;
  subject: string;
  className: string;
  title: string;
  type: "PDF Notes" | "Worksheet" | "Video Link";
  youtubeUrl?: string;
  pdfName?: string;
  pdfUrl?: string;
  description?: string;
  uploadedBy: string;
  date: string;
  updatedAt?: string;
}

export interface StudentDoubt {
  id: string;
  studentId?: string;
  studentName: string;
  className: string;
  subject: string;
  question: string;
  reply?: string;
  replyPhotoName?: string;
  replyPhotoUrl?: string;
  status: "Open" | "Resolved";
  time: string;
}

export interface OnlineClassSession {
  id: string;
  className: string;
  subject: string;
  title: string;
  date: string;
  time: string;
  platform: "Google Meet" | "Zoom";
  link: string;
  status: "Scheduled" | "Live" | "Completed";
  createdBy: string;
}

export interface FacultyProfile {
  empId: string;
  name: string;
  designation: string;
  classTeacherOf: string;
  department: string;
  subjectsTaught: string;
  assignedClasses: string;
  qualification: string;
  phone: string;
  email: string;
  officeHours: string;
  bio: string;
}

export interface QuizQuestion {
  id: string;
  subject: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface QuizMcqQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
}

export interface FacultyQuiz {
  id: string;
  className: string;
  subject: string;
  unit: string;
  topic: string;
  title: string;
  questions: QuizMcqQuestion[];
  createdBy: string;
  createdDate: string;
  createdAtLabel: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  className: string;
  subject: string;
  unit: string;
  topic: string;
  studentId: string;
  studentName: string;
  answers: number[];
  score: number;
  totalQuestions: number;
  percentage: number;
  submittedDate: string;
  submittedAt: string;
}

export interface LeaveRequestItem {
  id: string;
  applicant: string;
  applicantId?: string;
  empId?: string;
  className?: string;
  role: "Student" | "Faculty";
  type: string;
  fromDate: string;
  toDate: string;
  reason: string;
  details?: string;
  proofName?: string;
  proofUrl?: string;
  substitute?: string;
  approvingAuthority?: string;
  status: "Pending" | "Approved" | "Rejected";
  submittedAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewRemark?: string;
}

export interface BiometricPunchDetail {
  time: string;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  photoUrl: string;
  withinFence: boolean;
}

export interface BiometricAttendanceRecord {
  id: string;
  empId: string;
  facultyName: string;
  academicYear: string;
  monthKey: string;
  date: string;
  status: "Present" | "Absent" | "Leave";
  checkIn?: BiometricPunchDetail;
  checkOut?: BiometricPunchDetail;
  remarks?: string;
}

export interface SalaryRecord {
  id: string;
  empId: string;
  facultyName: string;
  designation: string;
  department: string;
  academicYear: string;
  monthKey: string;
  monthLabel: string;
  basicSalary: number;
  allowances: number;
  allowanceBreakdown: string;
  pfDeduction: number;
  leaveDeduction: number;
  otherDeductions: number;
  deductionNotes?: string;
  grossSalary: number;
  totalDeductions: number;
  netSalary: number;
  paidOn: string;
  status: "Paid" | "Processed";
}

export interface GrievanceItem {
  id: string;
  category: "Transport" | "Academics" | "Facilities" | "Fees";
  subject: string;
  status: "Open" | "In Review" | "Resolved";
  date: string;
}

export const INITIAL_LIBRARY_BOOKS: LibraryBook[] = [
  {
    id: "bk-1",
    isbn: "978-81-7450-634",
    title: "NCERT Mathematics Exemplar Class X",
    author: "NCERT",
    category: "Textbook",
    status: "Issued",
    issuedTo: "Aditya Rao",
    issuedToStudentId: "stu-1",
    issuedClassName: "Class X - A",
    issuedDate: "01 Dec 2026",
    dueDate: "12 Dec 2026",
    fine: 0,
  },
  {
    id: "bk-2",
    isbn: "978-93-5283-112",
    title: "Concepts of Physics Vol. 1",
    author: "H.C. Verma",
    category: "Science",
    status: "Available",
    fine: 0,
  },
  {
    id: "bk-3",
    isbn: "978-01-4342-991",
    title: "Wings of Fire",
    author: "A.P.J. Abdul Kalam",
    category: "Biography",
    status: "Issued",
    issuedTo: "Bhavana K",
    issuedToStudentId: "stu-3",
    issuedClassName: "Class X - A",
    issuedDate: "18 Nov 2026",
    dueDate: "28 Nov 2026",
    fine: 40,
  },
  {
    id: "bk-4",
    isbn: "978-81-2034-552",
    title: "Modern World History",
    author: "Arjun Dev",
    category: "Humanities",
    status: "Available",
    fine: 0,
  },
  {
    id: "bk-5",
    isbn: "978-93-8900-411",
    title: "CBSE Science Lab Manual Class X",
    author: "Dinesh Publications",
    category: "Reference",
    status: "Issued",
    issuedTo: "Charan S",
    issuedToStudentId: "stu-4",
    issuedClassName: "Class X - A",
    issuedDate: "02 Dec 2026",
    dueDate: "15 Dec 2026",
    fine: 0,
  },
  {
    id: "bk-6",
    isbn: "978-81-7992-220",
    title: "Malory Towers Complete Collection",
    author: "Enid Blyton",
    category: "Fiction",
    status: "Issued",
    issuedTo: "Ananya Rao",
    issuedToStudentId: "stu-2",
    issuedClassName: "Class VI - B",
    issuedDate: "01 Dec 2026",
    dueDate: "14 Dec 2026",
    fine: 0,
  },
  {
    id: "bk-7",
    isbn: "978-81-7371-146",
    title: "Problem Solving Strategies (Olympiad)",
    author: "Arthur Engel",
    category: "Mathematics",
    status: "Available",
    fine: 0,
  },
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  { id: "inv-1", name: "School Blazers (Sizes 28–38)", category: "Uniforms", stock: 145, minStock: 40, unit: "pcs" },
  { id: "inv-2", name: "Chemistry Lab Beaker Sets", category: "Lab", stock: 18, minStock: 25, unit: "sets" },
  { id: "inv-3", name: "Class I–X Printed Workbooks", category: "Books", stock: 620, minStock: 100, unit: "copies" },
  { id: "inv-4", name: "Football & Cricket Kits", category: "Sports", stock: 12, minStock: 10, unit: "kits" },
];

export const INITIAL_EXPENSES: ExpenseEntry[] = [
  { id: "exp-1", title: "Bus Fleet Diesel Refill (Nov)", category: "Transport Fuel", amount: 68500, date: "01 Dec 2026", type: "Expense" },
  { id: "exp-2", title: "Campus Electricity & Water", category: "Utilities", amount: 42000, date: "29 Nov 2026", type: "Expense" },
  { id: "exp-3", title: "Science Exhibition Lab Kit", category: "Lab Supplies", amount: 18400, date: "25 Nov 2026", type: "Expense" },
];

export const INITIAL_LESSON_PLANS: LessonPlan[] = [
  {
    id: "lp-1",
    className: "Class X - A",
    subject: "Mathematics",
    term: "Term I",
    unit: "Unit 4: Quadratic Equations",
    targetDate: "2026-12-06",
    dedicatedDays: 6,
    progress: 85,
    status: "In Progress",
  },
  {
    id: "lp-2",
    className: "Class X - A",
    subject: "Mathematics",
    term: "Term I",
    unit: "Unit 5: Arithmetic Progressions",
    targetDate: "2026-11-28",
    dedicatedDays: 5,
    progress: 100,
    status: "Completed",
  },
  {
    id: "lp-3",
    className: "Class X - A",
    subject: "Mathematics",
    term: "Term II",
    unit: "Unit 8: Introduction to Trigonometry",
    targetDate: "2027-01-18",
    dedicatedDays: 10,
    progress: 35,
    status: "In Progress",
  },
  {
    id: "lp-4",
    className: "Class VI - B",
    subject: "Science",
    term: "Term I",
    unit: "Unit 2: Light & Shadows",
    targetDate: "2026-12-08",
    dedicatedDays: 4,
    progress: 60,
    status: "In Progress",
  },
  {
    id: "lp-5",
    className: "Class IX - B",
    subject: "Mathematics",
    term: "Term II",
    unit: "Unit 6: Lines & Angles",
    targetDate: "2027-01-25",
    dedicatedDays: 8,
    progress: 20,
    status: "Upcoming",
  },
];

export const INITIAL_MATERIALS: StudyMaterial[] = [
  {
    id: "mat-1",
    subject: "Mathematics",
    className: "Class X - A",
    title: "Quadratic Equations Formula Sheet",
    type: "PDF Notes",
    pdfName: "quadratic_formulas_x_a.pdf",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    description: "Summary of discriminant rules, factorization shortcuts, and solved board examples.",
    uploadedBy: "Dr. Priya Menon",
    date: "01 Dec 2026",
  },
  {
    id: "mat-2",
    subject: "Science",
    className: "Class VI - B",
    title: "Light, Shadows & Pinhole Camera Notes",
    type: "Video Link",
    youtubeUrl: "https://www.youtube.com/watch?v=9bZkp7q19f0",
    pdfName: "light_shadows_vi_b.pdf",
    description: "Illustrated worksheet and explanation video on rectilinear propagation of light.",
    uploadedBy: "Dr. Priya Menon",
    date: "30 Nov 2026",
  },
  {
    id: "mat-3",
    subject: "English",
    className: "Class IX - B",
    title: "Grammar & Letter Writing Pack",
    type: "Worksheet",
    pdfName: "grammar_pack_ix_b.pdf",
    description: "Formal letter templates and integrated grammar exercises.",
    uploadedBy: "Leela Nair",
    date: "28 Nov 2026",
  },
];

export const INITIAL_DOUBTS: StudentDoubt[] = [
  {
    id: "dbt-1",
    studentId: "stu-1",
    studentName: "Aditya Rao",
    className: "Class X - A",
    subject: "Mathematics",
    question: "When do we use the discriminant method vs factoring?",
    reply: "Use the discriminant when factors aren't obvious integers.",
    status: "Resolved",
    time: "2h ago",
  },
  {
    id: "dbt-2",
    studentId: "stu-3",
    studentName: "Bhavana K",
    className: "Class X - A",
    subject: "Science",
    question: "Could you explain saponification reaction steps?",
    status: "Open",
    time: "4h ago",
  },
  {
    id: "dbt-3",
    studentId: "stu-2",
    studentName: "Ananya Rao",
    className: "Class VI - B",
    subject: "Mathematics",
    question: "How do we compare unlike fractions with different denominators?",
    status: "Open",
    time: "1h ago",
  },
  {
    id: "dbt-4",
    studentId: "stu-6",
    studentName: "Eshwar G",
    className: "Class IX - B",
    subject: "Mathematics",
    question: "Need help proving alternate interior angles are equal.",
    status: "Open",
    time: "3h ago",
  },
];

export const PRACTICE_QUIZ: QuizQuestion[] = [
  { id: "q-1", subject: "Mathematics", question: "What is the discriminant of x² - 5x + 6 = 0?", options: ["1", "25", "-1", "11"], correctIndex: 0 },
  { id: "q-2", subject: "Science", question: "Which gas is released when an acid reacts with a metal?", options: ["Oxygen", "Hydrogen", "Carbon Dioxide", "Nitrogen"], correctIndex: 1 },
  { id: "q-3", subject: "Social Studies", question: "Who was the Chairman of the Drafting Committee of the Indian Constitution?", options: ["Mahatma Gandhi", "Dr. B.R. Ambedkar", "Sardar Patel", "Jawaharlal Nehru"], correctIndex: 1 },
];

export const INITIAL_QUIZZES: FacultyQuiz[] = [
  {
    id: "qz-1",
    className: "Class X - A",
    subject: "Mathematics",
    unit: "Unit 4: Quadratic Equations",
    topic: "Discriminant & Roots",
    title: "Discriminant & Roots Check",
    createdBy: "Dr. Priya Menon",
    createdDate: "2026-12-02",
    createdAtLabel: "02 Dec 2026",
    questions: [
      {
        id: "qq-1",
        question: "What is the discriminant of x² - 5x + 6 = 0?",
        options: ["1", "25", "-1", "11"],
        correctIndex: 0,
      },
      {
        id: "qq-2",
        question: "If discriminant D = 0 for ax² + bx + c = 0, the roots are:",
        options: ["Real and equal", "Real and distinct", "Imaginary", "Always zero"],
        correctIndex: 0,
      },
      {
        id: "qq-3",
        question: "Sum of roots of 2x² - 8x + 6 = 0 is:",
        options: ["2", "3", "4", "8"],
        correctIndex: 2,
      },
    ],
  },
  {
    id: "qz-2",
    className: "Class X - A",
    subject: "Science",
    unit: "Unit 3: Carbon Compounds",
    topic: "Hydrocarbons & Reactions",
    title: "Carbon Compounds MCQ Test",
    createdBy: "Aravind Kumar",
    createdDate: "2026-12-03",
    createdAtLabel: "03 Dec 2026",
    questions: [
      {
        id: "qq-4",
        question: "Which gas is released when an acid reacts with a metal?",
        options: ["Oxygen", "Hydrogen", "Carbon Dioxide", "Nitrogen"],
        correctIndex: 1,
      },
      {
        id: "qq-5",
        question: "The general formula of alkanes is:",
        options: ["CnH2n", "CnH2n-2", "CnH2n+2", "CnHn"],
        correctIndex: 2,
      },
    ],
  },
  {
    id: "qz-3",
    className: "Class VI - B",
    subject: "Mathematics",
    unit: "Unit 2: Fractions & Decimals",
    topic: "Fraction Comparison",
    title: "Fractions Speed Quiz",
    createdBy: "Dr. Priya Menon",
    createdDate: "2026-12-03",
    createdAtLabel: "03 Dec 2026",
    questions: [
      {
        id: "qq-6",
        question: "Which fraction is equivalent to 3/4?",
        options: ["6/8", "4/3", "9/16", "5/8"],
        correctIndex: 0,
      },
      {
        id: "qq-7",
        question: "What is 1/2 + 1/4?",
        options: ["2/6", "3/4", "1/8", "2/4"],
        correctIndex: 1,
      },
    ],
  },
  {
    id: "qz-4",
    className: "Class IX - B",
    subject: "Mathematics",
    unit: "Unit 6: Lines & Angles",
    topic: "Parallel Lines & Transversal",
    title: "Angles Practice Quiz",
    createdBy: "Dr. Priya Menon",
    createdDate: "2026-12-04",
    createdAtLabel: "04 Dec 2026",
    questions: [
      {
        id: "qq-8",
        question: "Sum of angles on a straight line is:",
        options: ["90°", "180°", "270°", "360°"],
        correctIndex: 1,
      },
      {
        id: "qq-9",
        question: "Vertically opposite angles are always:",
        options: ["Complementary", "Supplementary", "Equal", "Obtuse"],
        correctIndex: 2,
      },
    ],
  },
];

export const INITIAL_QUIZ_ATTEMPTS: QuizAttempt[] = [
  {
    id: "qa-1",
    quizId: "qz-1",
    quizTitle: "Discriminant & Roots Check",
    className: "Class X - A",
    subject: "Mathematics",
    unit: "Unit 4: Quadratic Equations",
    topic: "Discriminant & Roots",
    studentId: "stu-1",
    studentName: "Aditya Rao",
    answers: [0, 0, 2],
    score: 3,
    totalQuestions: 3,
    percentage: 100,
    submittedDate: "2026-12-02",
    submittedAt: "02 Dec 2026, 05:20 PM",
  },
  {
    id: "qa-2",
    quizId: "qz-1",
    quizTitle: "Discriminant & Roots Check",
    className: "Class X - A",
    subject: "Mathematics",
    unit: "Unit 4: Quadratic Equations",
    topic: "Discriminant & Roots",
    studentId: "stu-3",
    studentName: "Bhavana K",
    answers: [0, 0, 1],
    score: 2,
    totalQuestions: 3,
    percentage: 67,
    submittedDate: "2026-12-02",
    submittedAt: "02 Dec 2026, 06:05 PM",
  },
  {
    id: "qa-3",
    quizId: "qz-2",
    quizTitle: "Carbon Compounds MCQ Test",
    className: "Class X - A",
    subject: "Science",
    unit: "Unit 3: Carbon Compounds",
    topic: "Hydrocarbons & Reactions",
    studentId: "stu-1",
    studentName: "Aditya Rao",
    answers: [1, 2],
    score: 2,
    totalQuestions: 2,
    percentage: 100,
    submittedDate: "2026-12-03",
    submittedAt: "03 Dec 2026, 04:40 PM",
  },
  {
    id: "qa-4",
    quizId: "qz-2",
    quizTitle: "Carbon Compounds MCQ Test",
    className: "Class X - A",
    subject: "Science",
    unit: "Unit 3: Carbon Compounds",
    topic: "Hydrocarbons & Reactions",
    studentId: "stu-5",
    studentName: "Deepika P",
    answers: [1, 2],
    score: 2,
    totalQuestions: 2,
    percentage: 100,
    submittedDate: "2026-12-03",
    submittedAt: "03 Dec 2026, 05:10 PM",
  },
  {
    id: "qa-5",
    quizId: "qz-3",
    quizTitle: "Fractions Speed Quiz",
    className: "Class VI - B",
    subject: "Mathematics",
    unit: "Unit 2: Fractions & Decimals",
    topic: "Fraction Comparison",
    studentId: "stu-2",
    studentName: "Ananya Rao",
    answers: [0, 1],
    score: 2,
    totalQuestions: 2,
    percentage: 100,
    submittedDate: "2026-12-03",
    submittedAt: "03 Dec 2026, 04:55 PM",
  },
];

export const INITIAL_LEAVES: LeaveRequestItem[] = [
  {
    id: "lv-1",
    applicant: "Aditya Rao",
    applicantId: "stu-1",
    className: "Class X - A",
    role: "Student",
    type: "Sick Leave",
    fromDate: "2026-12-04",
    toDate: "2026-12-05",
    reason: "Mild fever, doctor advised rest.",
    details: "Doctor prescribed 2 days bed rest and hydration. Parent notified class teacher.",
    proofName: "aditya_medical_note.jpg",
    proofUrl: makeVerificationPhotoSvgDataUrl("MEDICAL NOTE", "#0284c7"),
    approvingAuthority: "Dr. Priya Menon (Class Teacher)",
    status: "Pending",
    submittedAt: "04 Dec 2026, 08:15 AM",
  },
  {
    id: "lv-3",
    applicant: "Bhavana K",
    applicantId: "stu-3",
    className: "Class X - A",
    role: "Student",
    type: "Family Event",
    fromDate: "2026-12-07",
    toDate: "2026-12-08",
    reason: "Outstation family wedding ceremony.",
    details: "Will complete and submit all Mathematics & Science assignments on return.",
    proofName: "parent_letter_bhavana.jpg",
    proofUrl: makeVerificationPhotoSvgDataUrl("PARENT LETTER", "#7c3aed"),
    approvingAuthority: "Dr. Priya Menon (Class Teacher)",
    status: "Pending",
    submittedAt: "03 Dec 2026, 06:40 PM",
  },
  {
    id: "lv-4",
    applicant: "Charan S",
    applicantId: "stu-4",
    className: "Class X - A",
    role: "Student",
    type: "Sports Duty",
    fromDate: "2026-11-28",
    toDate: "2026-11-29",
    reason: "District Inter-School Athletics Meet.",
    details: "Represented school in 400m sprint finals.",
    proofName: "athletics_pass.jpg",
    proofUrl: makeVerificationPhotoSvgDataUrl("SPORTS PASS", "#059669"),
    approvingAuthority: "Dr. Priya Menon (Class Teacher)",
    status: "Approved",
    submittedAt: "27 Nov 2026, 11:00 AM",
    reviewedAt: "27 Nov 2026",
    reviewedBy: "Dr. Priya Menon",
    reviewRemark: "Approved — best wishes for district finals!",
  },
  {
    id: "lv-5",
    applicant: "Ananya Rao",
    applicantId: "stu-2",
    className: "Class VI - B",
    role: "Student",
    type: "Sick Leave",
    fromDate: "2026-12-04",
    toDate: "2026-12-04",
    reason: "Dental appointment in morning session.",
    details: "Will attend afternoon session classes.",
    approvingAuthority: "Aravind Kumar (Class Teacher)",
    status: "Pending",
    submittedAt: "04 Dec 2026, 07:50 AM",
  },
  {
    id: "lv-2",
    applicant: "Dr. Priya Menon",
    empId: "F1027",
    role: "Faculty",
    type: "Academic Workshop",
    fromDate: "2026-12-11",
    toDate: "2026-12-12",
    reason: "CBSE Mathematics Olympiad Mentors Seminar",
    details: "Attending two-day CBSE regional workshop; substitute plan shared with Aravind Kumar.",
    proofName: "cbse_seminar_invite.jpg",
    proofUrl: makeVerificationPhotoSvgDataUrl("CBSE INVITE", "#1d4ed8"),
    substitute: "Aravind Kumar",
    approvingAuthority: "Principal / School Admin",
    status: "Pending",
    submittedAt: "03 Dec 2026, 04:10 PM",
  },
  {
    id: "lv-6",
    applicant: "Dr. Priya Menon",
    empId: "F1027",
    role: "Faculty",
    type: "Casual Leave",
    fromDate: "2026-11-18",
    toDate: "2026-11-18",
    reason: "Personal family work",
    details: "Full-day casual leave; morning lessons covered beforehand.",
    substitute: "Leela Nair",
    approvingAuthority: "Principal / School Admin",
    status: "Approved",
    submittedAt: "16 Nov 2026, 10:30 AM",
    reviewedAt: "17 Nov 2026",
    reviewedBy: "School Principal",
    reviewRemark: "Approved with substitute arranged.",
  },
  {
    id: "lv-7",
    applicant: "Rakesh S",
    empId: "F1030",
    role: "Faculty",
    type: "Casual Leave",
    fromDate: "2026-12-03",
    toDate: "2026-12-03",
    reason: "Family function",
    details: "Returning for Friday classes.",
    substitute: "Aravind Kumar",
    approvingAuthority: "Principal / School Admin",
    status: "Pending",
    submittedAt: "01 Dec 2026, 02:15 PM",
  },
];

export const INITIAL_BIOMETRIC_RECORDS: BiometricAttendanceRecord[] = [
  {
    id: "bio-2026-12-03",
    empId: "F1027",
    facultyName: "Dr. Priya Menon",
    academicYear: "2026–2027",
    monthKey: "2026-12",
    date: "2026-12-03",
    status: "Present",
    checkIn: {
      time: "09:26 AM",
      latitude: 17.43266,
      longitude: 78.40715,
      distanceMeters: 9,
      photoUrl: makeVerificationPhotoSvgDataUrl("IN 09:26 AM", "#1d4ed8"),
      withinFence: true,
    },
    checkOut: {
      time: "04:34 PM",
      latitude: 17.43264,
      longitude: 78.40718,
      distanceMeters: 10,
      photoUrl: makeVerificationPhotoSvgDataUrl("OUT 04:34 PM", "#059669"),
      withinFence: true,
    },
  },
  {
    id: "bio-2026-12-02",
    empId: "F1027",
    facultyName: "Dr. Priya Menon",
    academicYear: "2026–2027",
    monthKey: "2026-12",
    date: "2026-12-02",
    status: "Present",
    checkIn: {
      time: "09:28 AM",
      latitude: 17.43255,
      longitude: 78.40702,
      distanceMeters: 10,
      photoUrl: makeVerificationPhotoSvgDataUrl("IN 09:28 AM", "#1d4ed8"),
      withinFence: true,
    },
    checkOut: {
      time: "04:31 PM",
      latitude: 17.43259,
      longitude: 78.40708,
      distanceMeters: 4,
      photoUrl: makeVerificationPhotoSvgDataUrl("OUT 04:31 PM", "#059669"),
      withinFence: true,
    },
  },
  {
    id: "bio-2026-11-30",
    empId: "F1027",
    facultyName: "Dr. Priya Menon",
    academicYear: "2026–2027",
    monthKey: "2026-11",
    date: "2026-11-30",
    status: "Present",
    checkIn: {
      time: "09:29 AM",
      latitude: 17.43262,
      longitude: 78.40714,
      distanceMeters: 4,
      photoUrl: makeVerificationPhotoSvgDataUrl("IN 09:29 AM", "#1d4ed8"),
      withinFence: true,
    },
    checkOut: {
      time: "04:35 PM",
      latitude: 17.43269,
      longitude: 78.40712,
      distanceMeters: 11,
      photoUrl: makeVerificationPhotoSvgDataUrl("OUT 04:35 PM", "#059669"),
      withinFence: true,
    },
  },
  {
    id: "bio-2026-11-18",
    empId: "F1027",
    facultyName: "Dr. Priya Menon",
    academicYear: "2026–2027",
    monthKey: "2026-11",
    date: "2026-11-18",
    status: "Leave",
    remarks: "Approved Casual Leave",
  },
  {
    id: "bio-2026-10-14",
    empId: "F1027",
    facultyName: "Dr. Priya Menon",
    academicYear: "2026–2027",
    monthKey: "2026-10",
    date: "2026-10-14",
    status: "Absent",
    remarks: "Unmarked punch (outside campus)",
  },
  {
    id: "bio-2026-02-18",
    empId: "F1027",
    facultyName: "Dr. Priya Menon",
    academicYear: "2025–2026",
    monthKey: "2026-02",
    date: "2026-02-18",
    status: "Present",
    checkIn: {
      time: "09:24 AM",
      latitude: 17.43261,
      longitude: 78.40712,
      distanceMeters: 2,
      photoUrl: makeVerificationPhotoSvgDataUrl("IN FEB 26", "#1d4ed8"),
      withinFence: true,
    },
    checkOut: {
      time: "04:32 PM",
      latitude: 17.43263,
      longitude: 78.40713,
      distanceMeters: 4,
      photoUrl: makeVerificationPhotoSvgDataUrl("OUT FEB 26", "#059669"),
      withinFence: true,
    },
  },
  {
    id: "bio-2025-12-12",
    empId: "F1027",
    facultyName: "Dr. Priya Menon",
    academicYear: "2025–2026",
    monthKey: "2025-12",
    date: "2025-12-12",
    status: "Present",
    checkIn: {
      time: "09:27 AM",
      latitude: 17.43258,
      longitude: 78.40709,
      distanceMeters: 3,
      photoUrl: makeVerificationPhotoSvgDataUrl("IN DEC 25", "#1d4ed8"),
      withinFence: true,
    },
    checkOut: {
      time: "04:33 PM",
      latitude: 17.43265,
      longitude: 78.40716,
      distanceMeters: 8,
      photoUrl: makeVerificationPhotoSvgDataUrl("OUT DEC 25", "#059669"),
      withinFence: true,
    },
  },
];

export const INITIAL_SALARY_RECORDS: SalaryRecord[] = [
  {
    id: "sal-2026-11",
    empId: "F1027",
    facultyName: "Dr. Priya Menon",
    designation: "Senior Mathematics Faculty",
    department: "Mathematics & STEM",
    academicYear: "2026–2027",
    monthKey: "2026-11",
    monthLabel: "November 2026",
    basicSalary: 52000,
    allowances: 18500,
    allowanceBreakdown: "HRA Rs. 12,000 + DA Rs. 4,500 + STEM Mentor Allowance Rs. 2,000",
    pfDeduction: 4800,
    leaveDeduction: 0,
    otherDeductions: 3200,
    deductionNotes: "TDS Rs. 3,000 + Professional Tax Rs. 200",
    grossSalary: 70500,
    totalDeductions: 8000,
    netSalary: 62500,
    paidOn: "30 Nov 2026",
    status: "Paid",
  },
  {
    id: "sal-2026-10",
    empId: "F1027",
    facultyName: "Dr. Priya Menon",
    designation: "Senior Mathematics Faculty",
    department: "Mathematics & STEM",
    academicYear: "2026–2027",
    monthKey: "2026-10",
    monthLabel: "October 2026",
    basicSalary: 52000,
    allowances: 18500,
    allowanceBreakdown: "HRA Rs. 12,000 + DA Rs. 4,500 + STEM Mentor Allowance Rs. 2,000",
    pfDeduction: 4800,
    leaveDeduction: 2100,
    otherDeductions: 3200,
    deductionNotes: "1 Unpaid Absent Day Deduction Rs. 2,100 + TDS & Prof Tax Rs. 3,200",
    grossSalary: 70500,
    totalDeductions: 10100,
    netSalary: 60400,
    paidOn: "31 Oct 2026",
    status: "Paid",
  },
  {
    id: "sal-2026-09",
    empId: "F1027",
    facultyName: "Dr. Priya Menon",
    designation: "Senior Mathematics Faculty",
    department: "Mathematics & STEM",
    academicYear: "2026–2027",
    monthKey: "2026-09",
    monthLabel: "September 2026",
    basicSalary: 52000,
    allowances: 18500,
    allowanceBreakdown: "HRA Rs. 12,000 + DA Rs. 4,500 + STEM Mentor Allowance Rs. 2,000",
    pfDeduction: 4800,
    leaveDeduction: 0,
    otherDeductions: 3200,
    deductionNotes: "TDS Rs. 3,000 + Professional Tax Rs. 200",
    grossSalary: 70500,
    totalDeductions: 8000,
    netSalary: 62500,
    paidOn: "30 Sep 2026",
    status: "Paid",
  },
  {
    id: "sal-2026-03",
    empId: "F1027",
    facultyName: "Dr. Priya Menon",
    designation: "Senior Mathematics Faculty",
    department: "Mathematics & STEM",
    academicYear: "2025–2026",
    monthKey: "2026-03",
    monthLabel: "March 2026",
    basicSalary: 48000,
    allowances: 16000,
    allowanceBreakdown: "HRA Rs. 10,500 + DA Rs. 4,000 + Exam Evaluation Rs. 1,500",
    pfDeduction: 4400,
    leaveDeduction: 0,
    otherDeductions: 2600,
    deductionNotes: "TDS Rs. 2,400 + Professional Tax Rs. 200",
    grossSalary: 64000,
    totalDeductions: 7000,
    netSalary: 57000,
    paidOn: "31 Mar 2026",
    status: "Paid",
  },
  {
    id: "sal-2026-02",
    empId: "F1027",
    facultyName: "Dr. Priya Menon",
    designation: "Senior Mathematics Faculty",
    department: "Mathematics & STEM",
    academicYear: "2025–2026",
    monthKey: "2026-02",
    monthLabel: "February 2026",
    basicSalary: 48000,
    allowances: 14500,
    allowanceBreakdown: "HRA Rs. 10,500 + DA Rs. 4,000",
    pfDeduction: 4400,
    leaveDeduction: 0,
    otherDeductions: 2600,
    deductionNotes: "TDS Rs. 2,400 + Professional Tax Rs. 200",
    grossSalary: 62500,
    totalDeductions: 7000,
    netSalary: 55500,
    paidOn: "28 Feb 2026",
    status: "Paid",
  },
];

export const INITIAL_GRIEVANCES: GrievanceItem[] = [
  { id: "gr-1", category: "Transport", subject: "Request to add pickup stop at Jubilee Rd 36", status: "In Review", date: "01 Dec 2026" },
];

export const AUDIT_LOGS = [
  { id: "aud-1", actor: "School Admin", action: "Published Term-I Exam Results (Class X)", time: "Today, 10:12 AM", ip: "103.21.58.14" },
  { id: "aud-2", actor: "Dr. Priya Menon", action: "Marked AM Attendance for Class X - A", time: "Today, 09:05 AM", ip: "103.21.58.22" },
  { id: "aud-3", actor: "Accountant", action: "Issued GST Receipt #MF260142 (₹25,000)", time: "Yesterday, 03:40 PM", ip: "103.21.58.19" },
];

export const ONLINE_CLASSES: OnlineClassSession[] = [
  {
    id: "oc-1",
    className: "Class X - A",
    subject: "Mathematics",
    title: "Class X Board Maths Revision",
    date: "2026-12-04",
    time: "05:00 PM",
    platform: "Google Meet",
    link: "https://meet.google.com/merlin-math-x",
    status: "Scheduled",
    createdBy: "Dr. Priya Menon",
  },
  {
    id: "oc-2",
    className: "Class VI - B",
    subject: "Science",
    title: "Science Doubt Clearing Live",
    date: "2026-12-05",
    time: "04:30 PM",
    platform: "Zoom",
    link: "https://zoom.us/j/merlin-sci",
    status: "Scheduled",
    createdBy: "Dr. Priya Menon",
  },
  {
    id: "oc-3",
    className: "Class IX - B",
    subject: "Mathematics",
    title: "Lines & Angles Live Workshop",
    date: "2026-12-04",
    time: "03:00 PM",
    platform: "Google Meet",
    link: "https://meet.google.com/merlin-ix-geo",
    status: "Live",
    createdBy: "Dr. Priya Menon",
  },
];

export const INITIAL_FACULTY_PROFILE: FacultyProfile = {
  empId: "F1027",
  name: "Dr. Priya Menon",
  designation: "Senior Mathematics Faculty",
  classTeacherOf: "Class X - A",
  department: "Mathematics & STEM",
  subjectsTaught: "Mathematics, Science",
  assignedClasses: "Class X - A, Class IX - B, Class VI - B",
  qualification: "Ph.D. Mathematics, B.Ed.",
  phone: "+91 98450 22110",
  email: "priya.menon@merlinflow.in",
  officeHours: "Mon - Fri, 03:30 PM - 04:30 PM",
  bio: "12+ years teaching CBSE Secondary Mathematics and mentoring STEM Olympiad teams.",
};

export function getLessonUrgencyInfo(
  plan: Pick<LessonPlan, "targetDate" | "progress" | "status">,
  todayIso: string,
): { isUrgent: boolean; daysLeft: number | null; label: string } {
  if (plan.progress >= 100 || plan.status === "Completed") {
    return { isUrgent: false, daysLeft: null, label: "Completed" };
  }
  const targetMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(plan.targetDate);
  const todayMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(todayIso);
  if (!targetMatch || !todayMatch) {
    return { isUrgent: false, daysLeft: null, label: "Planned" };
  }
  const targetUtc = Date.UTC(
    Number(targetMatch[1]),
    Number(targetMatch[2]) - 1,
    Number(targetMatch[3]),
  );
  const todayUtc = Date.UTC(
    Number(todayMatch[1]),
    Number(todayMatch[2]) - 1,
    Number(todayMatch[3]),
  );
  const daysLeft = Math.round((targetUtc - todayUtc) / 86_400_000);
  if (daysLeft < 0) {
    return {
      isUrgent: true,
      daysLeft,
      label: `Urgent (${Math.abs(daysLeft)}d overdue)`,
    };
  }
  if (daysLeft === 0) {
    return { isUrgent: true, daysLeft: 0, label: "Urgent (Due Today)" };
  }
  if (daysLeft <= 7) {
    return { isUrgent: true, daysLeft, label: `Urgent (${daysLeft}d left)` };
  }
  return { isUrgent: false, daysLeft, label: `${daysLeft}d left` };
}

export interface HallTicketExamSlot {
  subject: string;
  date: string;
  time: string;
}

export interface HallTicketRecord {
  id: string;
  studentId: string;
  studentName: string;
  admissionNo: string;
  rollNo: number;
  className: string;
  hallTicketNo: string;
  examTitle: string;
  examCenter: string;
  attendancePct: number;
  feeClearance: "Cleared" | "Pending";
  status: "Draft" | "Generated" | "Released";
  examSchedule: HallTicketExamSlot[];
  generatedAt?: string;
  releasedAt?: string;
  releasedBy?: string;
  remarks?: string;
}

export const DEFAULT_HALL_TICKET_SCHEDULE: HallTicketExamSlot[] = [
  { subject: "Mathematics", date: "15 Dec 2026", time: "10:00 AM – 01:00 PM" },
  { subject: "Science", date: "17 Dec 2026", time: "10:00 AM – 01:00 PM" },
  { subject: "English", date: "19 Dec 2026", time: "10:00 AM – 01:00 PM" },
  { subject: "Social Studies", date: "21 Dec 2026", time: "10:00 AM – 01:00 PM" },
];

export const INITIAL_HALL_TICKETS: HallTicketRecord[] = [
  {
    id: "ht-1",
    studentId: "stu-1",
    studentName: "Aditya Rao",
    admissionNo: "A1024",
    rollNo: 1,
    className: "Class X - A",
    hallTicketNo: "HT-2026-XA-01",
    examTitle: "Term Exam – II",
    examCenter: "Main Academic Block • Hall 201",
    attendancePct: 96,
    feeClearance: "Cleared",
    status: "Released",
    examSchedule: DEFAULT_HALL_TICKET_SCHEDULE,
    generatedAt: "02 Dec 2026",
    releasedAt: "03 Dec 2026",
    releasedBy: "Dr. Priya Menon",
    remarks: "Eligible — all practical records verified.",
  },
  {
    id: "ht-2",
    studentId: "stu-3",
    studentName: "Bhavana K",
    admissionNo: "A1025",
    rollNo: 2,
    className: "Class X - A",
    hallTicketNo: "HT-2026-XA-02",
    examTitle: "Term Exam – II",
    examCenter: "Main Academic Block • Hall 201",
    attendancePct: 91,
    feeClearance: "Cleared",
    status: "Generated",
    examSchedule: DEFAULT_HALL_TICKET_SCHEDULE,
    generatedAt: "03 Dec 2026",
    remarks: "Ready for Class Teacher release.",
  },
  {
    id: "ht-3",
    studentId: "stu-4",
    studentName: "Charan S",
    admissionNo: "A1026",
    rollNo: 3,
    className: "Class X - A",
    hallTicketNo: "HT-2026-XA-03",
    examTitle: "Term Exam – II",
    examCenter: "Main Academic Block • Hall 201",
    attendancePct: 84,
    feeClearance: "Pending",
    status: "Draft",
    examSchedule: DEFAULT_HALL_TICKET_SCHEDULE,
    remarks: "Awaiting fee confirmation or Class Teacher clearance.",
  },
  {
    id: "ht-4",
    studentId: "stu-2",
    studentName: "Ananya Rao",
    admissionNo: "A1089",
    rollNo: 7,
    className: "Class VI - B",
    hallTicketNo: "HT-2026-VIB-07",
    examTitle: "Term Exam – II",
    examCenter: "Junior Block • Room 105",
    attendancePct: 94,
    feeClearance: "Cleared",
    status: "Released",
    examSchedule: DEFAULT_HALL_TICKET_SCHEDULE,
    generatedAt: "02 Dec 2026",
    releasedAt: "03 Dec 2026",
    releasedBy: "Aravind Kumar",
  },
];

export interface AcademicCalendarEvent {
  id: string;
  title: string;
  date: string;
  endDate?: string;
  category: "Exam" | "Holiday" | "Event" | "Activity";
  audience: string;
  description: string;
}

export const INITIAL_ACADEMIC_CALENDAR: AcademicCalendarEvent[] = [
  {
    id: "cal-1",
    title: "Annual Sports & Athletics Meet",
    date: "2026-12-12",
    category: "Event",
    audience: "Classes I – X & All Faculty",
    description: "Inter-house track events, march-past, and prize distribution at Main Ground.",
  },
  {
    id: "cal-2",
    title: "Term II / Pre-Board Theory Examinations",
    date: "2026-12-15",
    endDate: "2026-12-22",
    category: "Exam",
    audience: "Classes VI – X",
    description: "Morning session 10:00 AM – 01:00 PM across designated exam halls.",
  },
  {
    id: "cal-3",
    title: "Winter Vacation & Christmas Holiday",
    date: "2026-12-24",
    endDate: "2027-01-02",
    category: "Holiday",
    audience: "All Students & Staff",
    description: "School closed for winter break. Classes resume on 04 Jan 2027.",
  },
  {
    id: "cal-4",
    title: "Term II Parent-Teacher Meeting (PTM)",
    date: "2027-01-09",
    category: "Event",
    audience: "Parents & Class Teachers",
    description: "Individual performance review and report card sign-off from 09:30 AM – 01:30 PM.",
  },
  {
    id: "cal-5",
    title: "CBSE STEM & Robotics Exhibition",
    date: "2027-01-18",
    category: "Activity",
    audience: "Science & Mathematics Clubs",
    description: "Working model showcase and student innovation judging in Multipurpose Hall.",
  },
  {
    id: "cal-6",
    title: "Republic Day Flag Hoisting & Cultural Parade",
    date: "2027-01-26",
    category: "Holiday",
    audience: "National Holiday",
    description: "Morning ceremony 08:00 AM – 09:30 AM followed by public holiday.",
  },
  {
    id: "cal-7",
    title: "FA 4 Project & Lab Viva Week",
    date: "2027-02-10",
    endDate: "2027-02-14",
    category: "Exam",
    audience: "Classes I – X",
    description: "Practical laboratory assessments and project submissions for Term II.",
  },
  {
    id: "cal-8",
    title: "Inter-House Literary & Quiz Fiesta",
    date: "2027-02-21",
    category: "Activity",
    audience: "All Houses",
    description: "Elocution, debate finals, and general knowledge bowl in Auditorium.",
  },
  {
    id: "cal-9",
    title: "Holi Festival Holiday",
    date: "2027-03-04",
    category: "Holiday",
    audience: "All Students & Staff",
    description: "Gazetted festival holiday.",
  },
  {
    id: "cal-10",
    title: "Annual Final Examinations & Result Declaration",
    date: "2027-03-15",
    endDate: "2027-03-27",
    category: "Exam",
    audience: "All Classes (Promotion)",
    description: "Final written assessments followed by annual promotion results on 30 Mar 2027.",
  },
];

export interface SubstitutionRecord {
  id: string;
  date: string;
  slotId: string;
  day: string;
  time: string;
  className: string;
  subject: string;
  room: string;
  mode: "Substitute" | "Period Exchange";
  originalTeacher: string;
  substituteTeacher: string;
  exchangeSlotId?: string;
  exchangeSummary?: string;
  reason: string;
  status: "Confirmed" | "Pending Ack" | "Cancelled";
  createdAt: string;
  updatedAt?: string;
}

export const INITIAL_SUBSTITUTIONS: SubstitutionRecord[] = [
  {
    id: "sub-1",
    date: "2026-12-04",
    slotId: "tt-f2",
    day: "Fri",
    time: "11:10 – 12:00 PM",
    className: "Class IX - B",
    subject: "Mathematics",
    room: "Room 109",
    mode: "Substitute",
    originalTeacher: "Dr. Priya Menon",
    substituteTeacher: "Rakesh S",
    reason: "Attending CBSE Regional Mathematics Curricular Webinar",
    status: "Confirmed",
    createdAt: "Today, 08:15 AM",
  },
  {
    id: "sub-2",
    date: "2026-12-05",
    slotId: "tt-2",
    day: "Sat",
    time: "10:00 – 10:50 AM",
    className: "Class X - A",
    subject: "Science",
    room: "Science Lab",
    mode: "Period Exchange",
    originalTeacher: "Aravind Kumar",
    substituteTeacher: "Dr. Priya Menon",
    exchangeSlotId: "tt-s1",
    exchangeSummary: "Exchanged with Sat 09:00 AM • Class X - A (Mathematics)",
    reason: "Science Olympiad Practical Equipment Calibration",
    status: "Pending Ack",
    createdAt: "Yesterday, 04:20 PM",
  },
];

export interface SupportTicket {
  id: string;
  ticketNo: string;
  facultyId: string;
  facultyName: string;
  category:
    | "Technical Issue"
    | "Academic / ERP Query"
    | "Payroll / HR Assistance"
    | "Campus / Facility Support";
  priority: "Normal" | "High" | "Urgent";
  subject: string;
  description: string;
  attachmentName?: string;
  attachmentUrl?: string;
  status: "Open" | "In Progress" | "Resolved";
  createdAt: string;
  adminResponse?: string;
  respondedAt?: string;
}

export const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: "sup-1",
    ticketNo: "SUP-2026-104",
    facultyId: "F1027",
    facultyName: "Dr. Priya Menon",
    category: "Technical Issue",
    priority: "High",
    subject: "Smartboard HDMI audio flickering in Room 201",
    description: "Display connects cleanly, but projector speakers drop during recorded video lessons.",
    status: "In Progress",
    createdAt: "03 Dec 2026, 02:15 PM",
    adminResponse: "IT Technician Suresh scheduled adapter replacement today at 04:00 PM.",
    respondedAt: "03 Dec 2026, 03:45 PM",
  },
  {
    id: "sup-2",
    ticketNo: "SUP-2026-098",
    facultyId: "F1027",
    facultyName: "Dr. Priya Menon",
    category: "Academic / ERP Query",
    priority: "Normal",
    subject: "Enable CBSE Excel template export for FA 4",
    description: "Requested column preset matching CBSE Practical Split marks format.",
    status: "Resolved",
    createdAt: "26 Nov 2026, 11:00 AM",
    adminResponse: "Excel auto-fill importer & template updated across Class I–X Marks Entry.",
    respondedAt: "27 Nov 2026, 10:15 AM",
  },
];

export interface FacultySettings {
  notifyAdminNotices: boolean;
  notifySubstitutions: boolean;
  notifyParentChats: boolean;
  notifyLeaveUpdates: boolean;
  notifyQuizAnalytics: boolean;
  emailDigest: "Instant" | "Daily Evening" | "Weekly";
  defaultLandingTab: "home" | "attendance" | "timetable" | "notices";
  compactCards: boolean;
  twoFactorAuth: boolean;
  passwordUpdatedAt: string;
}

export const INITIAL_FACULTY_SETTINGS: FacultySettings = {
  notifyAdminNotices: true,
  notifySubstitutions: true,
  notifyParentChats: true,
  notifyLeaveUpdates: true,
  notifyQuizAnalytics: false,
  emailDigest: "Instant",
  defaultLandingTab: "home",
  compactCards: false,
  twoFactorAuth: true,
  passwordUpdatedAt: "15 Nov 2026",
};