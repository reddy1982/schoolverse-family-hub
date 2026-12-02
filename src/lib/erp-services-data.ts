export interface LibraryBook {
  id: string;
  isbn: string;
  title: string;
  author: string;
  status: "Available" | "Issued";
  issuedTo?: string;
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
  unit: string;
  progress: number;
  status: "Completed" | "In Progress" | "Upcoming";
}

export interface StudyMaterial {
  id: string;
  subject: string;
  className: string;
  title: string;
  type: "PDF Notes" | "Worksheet" | "Video Link";
  uploadedBy: string;
  date: string;
}

export interface StudentDoubt {
  id: string;
  studentName: string;
  className: string;
  subject: string;
  question: string;
  reply?: string;
  status: "Open" | "Resolved";
  time: string;
}

export interface QuizQuestion {
  id: string;
  subject: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface LeaveRequestItem {
  id: string;
  applicant: string;
  role: "Student" | "Faculty";
  type: string;
  fromDate: string;
  toDate: string;
  reason: string;
  substitute?: string;
  status: "Pending" | "Approved" | "Rejected";
}

export interface GrievanceItem {
  id: string;
  category: "Transport" | "Academics" | "Facilities" | "Fees";
  subject: string;
  status: "Open" | "In Review" | "Resolved";
  date: string;
}

export const INITIAL_LIBRARY_BOOKS: LibraryBook[] = [
  { id: "bk-1", isbn: "978-81-7450-634", title: "NCERT Mathematics Class X", author: "NCERT", status: "Issued", issuedTo: "Aditya Rao", dueDate: "10 Dec 2026", fine: 0 },
  { id: "bk-2", isbn: "978-93-5283-112", title: "Concepts of Physics Vol. 1", author: "H.C. Verma", status: "Available", fine: 0 },
  { id: "bk-3", isbn: "978-01-4342-991", title: "Wings of Fire", author: "A.P.J. Abdul Kalam", status: "Issued", issuedTo: "Bhavana K", dueDate: "28 Nov 2026", fine: 40 },
  { id: "bk-4", isbn: "978-81-2034-552", title: "Modern World History", author: "Arjun Dev", status: "Available", fine: 0 },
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
  { id: "lp-1", className: "Class X - A", subject: "Mathematics", unit: "Unit 4: Quadratic Equations", progress: 85, status: "In Progress" },
  { id: "lp-2", className: "Class X - A", subject: "Mathematics", unit: "Unit 5: Arithmetic Progressions", progress: 100, status: "Completed" },
  { id: "lp-3", className: "Class IX - B", subject: "Mathematics", unit: "Unit 6: Lines & Angles", progress: 60, status: "In Progress" },
];

export const INITIAL_MATERIALS: StudyMaterial[] = [
  { id: "mat-1", subject: "Mathematics", className: "Class X - A", title: "Quadratic Equations Formula Sheet", type: "PDF Notes", uploadedBy: "Dr. Priya Menon", date: "01 Dec 2026" },
  { id: "mat-2", subject: "Science", className: "Class X - A", title: "Carbon Compounds Revision Video", type: "Video Link", uploadedBy: "Aravind Kumar", date: "30 Nov 2026" },
  { id: "mat-3", subject: "English", className: "Class X - A", title: "Grammar & Letter Writing Pack", type: "Worksheet", uploadedBy: "Leela Nair", date: "28 Nov 2026" },
];

export const INITIAL_DOUBTS: StudentDoubt[] = [
  { id: "dbt-1", studentName: "Aditya Rao", className: "Class X - A", subject: "Mathematics", question: "When do we use the discriminant method vs factoring?", reply: "Use the discriminant when factors aren't obvious integers.", status: "Resolved", time: "2h ago" },
  { id: "dbt-2", studentName: "Bhavana K", className: "Class X - A", subject: "Science", question: "Could you explain saponification reaction steps?", status: "Open", time: "4h ago" },
];

export const PRACTICE_QUIZ: QuizQuestion[] = [
  { id: "q-1", subject: "Mathematics", question: "What is the discriminant of x² - 5x + 6 = 0?", options: ["1", "25", "-1", "11"], correctIndex: 0 },
  { id: "q-2", subject: "Science", question: "Which gas is released when an acid reacts with a metal?", options: ["Oxygen", "Hydrogen", "Carbon Dioxide", "Nitrogen"], correctIndex: 1 },
  { id: "q-3", subject: "Social Studies", question: "Who was the Chairman of the Drafting Committee of the Indian Constitution?", options: ["Mahatma Gandhi", "Dr. B.R. Ambedkar", "Sardar Patel", "Jawaharlal Nehru"], correctIndex: 1 },
];

export const INITIAL_LEAVES: LeaveRequestItem[] = [
  { id: "lv-1", applicant: "Aditya Rao", role: "Student", type: "Sick Leave", fromDate: "04 Dec 2026", toDate: "05 Dec 2026", reason: "Mild fever, doctor advised rest.", status: "Pending" },
  { id: "lv-2", applicant: "Rakesh S", role: "Faculty", type: "Casual Leave", fromDate: "03 Dec 2026", toDate: "03 Dec 2026", reason: "Family function", substitute: "Aravind Kumar", status: "Pending" },
];

export const INITIAL_GRIEVANCES: GrievanceItem[] = [
  { id: "gr-1", category: "Transport", subject: "Request to add pickup stop at Jubilee Rd 36", status: "In Review", date: "01 Dec 2026" },
];

export const AUDIT_LOGS = [
  { id: "aud-1", actor: "School Admin", action: "Published Term-I Exam Results (Class X)", time: "Today, 10:12 AM", ip: "103.21.58.14" },
  { id: "aud-2", actor: "Dr. Priya Menon", action: "Marked AM Attendance for Class X - A", time: "Today, 09:05 AM", ip: "103.21.58.22" },
  { id: "aud-3", actor: "Accountant", action: "Issued GST Receipt #MF260142 (₹25,000)", time: "Yesterday, 03:40 PM", ip: "103.21.58.19" },
];

export const ONLINE_CLASSES = [
  { id: "oc-1", title: "Class X Board Maths Revision", time: "Today, 05:00 PM", platform: "Google Meet", link: "https://meet.google.com/merlin-math-x" },
  { id: "oc-2", title: "Science Doubt Clearing Live", time: "Tomorrow, 04:30 PM", platform: "Zoom", link: "https://zoom.us/j/merlin-sci" },
];