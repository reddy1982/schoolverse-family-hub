export interface LibraryBook {
  id: string;
  isbn: string;
  title: string;
  author: string;
  status: "Available" | "Issued";
  issuedTo?: string;
  dueDate?: string;
  fine: number;
  pendingAction?: "take" | "return";
  requestedBy?: string;
  requestedDueDate?: string;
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
  topic: string;
  question: string;
  photoName?: string;
  photoUrl?: string;
  reply?: string;
  status: "Open" | "Resolved";
  time: string;
}

export interface QuizQuestion {
  id: string;
  subject: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttemptAnswer {
  questionId: string;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
}

export interface QuizAttempt {
  id: string;
  studentId: string;
  subject: string;
  score: number;
  total: number;
  pct: number;
  date: string;
  weakTopics: string[];
  answers: QuizAttemptAnswer[];
}

export interface LeaveRequestItem {
  id: string;
  applicant: string;
  role: "Student" | "Faculty";
  type: string;
  fromDate: string;
  toDate: string;
  returnDate: string;
  reason: string;
  proofName?: string;
  proofUrl?: string;
  substitute?: string;
  status: "Pending" | "Approved" | "Rejected";
}

export type FeedbackRating = "Excellent" | "Good" | "Average";

export interface TeacherFeedbackItem {
  id: string;
  studentName: string;
  className: string;
  subject: string;
  teacherName: string;
  rating: FeedbackRating;
  comment: string;
  date: string;
  status: "Submitted" | "Acknowledged";
}

export const SUBJECT_TEACHER_MAP: Record<string, string> = {
  Telugu: "Srinivasulu R",
  Hindi: "Kavita Sharma",
  English: "Leela Nair",
  Maths: "Dr. Priya Menon",
  Science: "Aravind Kumar",
  Social: "Meera Joshi",
  EVS: "Aravind Kumar",
};

export interface GrievanceItem {
  id: string;
  category: "Transport" | "Academics" | "Facilities" | "Fees";
  subject: string;
  status: "Open" | "In Review" | "Resolved";
  date: string;
}

export interface ExamScheduleItem {
  id: string;
  subject: string;
  examTitle: string;
  date: string;
  time: string;
  room: string;
  seatNo: string;
  syllabus: string;
  maxMarks: number;
}

export interface LmsModuleItem {
  id: string;
  subject: string;
  currentUnit: string;
  completedLessons: number;
  totalLessons: number;
  teacher: string;
}

export type AssignmentStatus = "Pending" | "Submitted" | "Graded";

export interface StudentAssignment {
  id: string;
  className: string;
  subject: string;
  title: string;
  type: "Project File" | "Lab Record" | "Problem Set" | "Essay";
  instructions: string;
  dueDate: string;
  maxMarks: number;
  assignedBy: string;
  status: AssignmentStatus;
  submissionNote?: string;
  fileName?: string;
  fileUrl?: string;
  submittedAt?: string;
  obtainedMarks?: number;
  teacherRemark?: string;
}

export type NotificationCategory =
  | "Transport"
  | "Academics"
  | "Fees"
  | "Library"
  | "Attendance";

export type NotificationTargetTab =
  | "attendance"
  | "diary"
  | "results"
  | "fees"
  | "assignments"
  | "doubts"
  | "library"
  | "leave";

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  time: string;
  read: boolean;
  target?: NotificationTargetTab;
}

export const INITIAL_LIBRARY_BOOKS: LibraryBook[] = [
  { id: "bk-1", isbn: "978-81-7450-634", title: "NCERT Maths Class X", author: "NCERT", status: "Issued", issuedTo: "Aditya Rao", dueDate: "10 Dec 2026", fine: 0 },
  { id: "bk-2", isbn: "978-93-5283-112", title: "Concepts of Science Vol. 1", author: "H.C. Verma", status: "Available", fine: 0 },
  { id: "bk-3", isbn: "978-01-4342-991", title: "Wings of Fire", author: "A.P.J. Abdul Kalam", status: "Issued", issuedTo: "Aditya Rao", dueDate: "28 Nov 2026", fine: 40, pendingAction: "return", requestedBy: "Aditya Rao" },
  { id: "bk-4", isbn: "978-81-2034-552", title: "Social & Modern World History", author: "Arjun Dev", status: "Available", fine: 0 },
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
  { id: "mat-1", subject: "Telugu", className: "Class X - A", title: "Telugu Vyakaranam & Sandhulu Notes", type: "PDF Notes", uploadedBy: "Srinivasulu R", date: "02 Dec 2026" },
  { id: "mat-2", subject: "Hindi", className: "Class X - A", title: "Hindi Muhavare & Patra Lekhan Pack", type: "Worksheet", uploadedBy: "Kavita Sharma", date: "01 Dec 2026" },
  { id: "mat-3", subject: "English", className: "Class X - A", title: "Grammar & Letter Writing Pack", type: "Worksheet", uploadedBy: "Leela Nair", date: "28 Nov 2026" },
  { id: "mat-4", subject: "Maths", className: "Class X - A", title: "Quadratic Equations Formula Sheet", type: "PDF Notes", uploadedBy: "Dr. Priya Menon", date: "01 Dec 2026" },
  { id: "mat-5", subject: "Maths", className: "Class X - A", title: "Trigonometry Identities & Practice", type: "Worksheet", uploadedBy: "Dr. Priya Menon", date: "27 Nov 2026" },
  { id: "mat-6", subject: "Science", className: "Class X - A", title: "Carbon Compounds Revision Video", type: "Video Link", uploadedBy: "Aravind Kumar", date: "30 Nov 2026" },
  { id: "mat-7", subject: "Social", className: "Class X - A", title: "Nationalism in India Mind Map", type: "PDF Notes", uploadedBy: "Meera Joshi", date: "24 Nov 2026" },
  { id: "mat-8", subject: "EVS", className: "Class X - A", title: "Ecosystem & Conservation Field Guide", type: "PDF Notes", uploadedBy: "Aravind Kumar", date: "22 Nov 2026" },
];

export const INITIAL_DOUBTS: StudentDoubt[] = [
  {
    id: "dbt-1",
    studentName: "Aditya Rao",
    className: "Class X - A",
    subject: "Maths",
    topic: "Chapter 4: Quadratic Equations",
    question: "When do we use the discriminant method vs factoring?",
    reply: "Use the discriminant when factors aren't obvious integers.",
    status: "Resolved",
    time: "2h ago",
  },
  {
    id: "dbt-2",
    studentName: "Aditya Rao",
    className: "Class X - A",
    subject: "Science",
    topic: "Carbon & Its Compounds",
    question: "Could you explain saponification reaction steps?",
    status: "Open",
    time: "4h ago",
  },
];

export const PRACTICE_QUIZ: QuizQuestion[] = [
  {
    id: "q-tel-1",
    subject: "Telugu",
    topic: "తెలుగు వ్యాకరణం (సంధులు)",
    question: "'సూర్యోదయం' అనే పదం ఏ సంధికి ఉదాహరణ?",
    options: ["యణాదేశ సంధి", "గుణ సంధి", "వృద్ధి సంధి", "సవర్ణదీర్ఘ సంధి"],
    correctIndex: 1,
    explanation: "సూర్య + ఉదయం (అ + ఉ = ఓ) కావున ఇది గుణ సంధి.",
  },
  {
    id: "q-tel-2",
    subject: "Telugu",
    topic: "తెలుగు కవులు & కావ్యాలు",
    question: "ఆంధ్ర మహాభారతాన్ని తెలుగులోకి అనువదించడం ప్రారంభించిన ఆదికవి ఎవరు?",
    options: ["తిక్కన", "ఎర్రన", "నన్నయ భట్టు", "పోతన"],
    correctIndex: 2,
    explanation: "ఆదికవి నన్నయ భట్టు ఆంధ్ర మహాభారతంలో ఆది, సభా పర్వాలను రచించారు.",
  },
  {
    id: "q-tel-3",
    subject: "Telugu",
    topic: "ఛందస్సు & అలంకారాలు",
    question: "'ఉపమాన ఉపమేయాలకు భేదం లేనట్లుగా వర్ణించడం' ఏ అలంకారం?",
    options: ["ఉపమాలంకారం", "రూపకాలంకారం", "ఉత్ప్రేక్షాలంకారం", "అతిశయోక్తి"],
    correctIndex: 1,
    explanation: "ఉపమాన ఉపమేయాలకు అభేదం చెప్పడం రూపకాలంకారం లక్షణం.",
  },
  {
    id: "q-hin-1",
    subject: "Hindi",
    topic: "हिन्दी व्याकरण (संधि)",
    question: "'विद्यालय' शब्द का सही संधि-विच्छेद क्या है?",
    options: ["विद्या + आलय", "विद्य + आलय", "विद्या + अलय", "विद् + यालय"],
    correctIndex: 0,
    explanation: "दीर्घ स्वर संधि के अनुसार 'विद्या + आलय' (आ + आ = आ) से 'विद्यालय' बनता है।",
  },
  {
    id: "q-hin-2",
    subject: "Hindi",
    topic: "रस एवं अलंकार",
    question: "प्रसिद्ध पुस्तक 'गोदान' के लेखक कौन हैं?",
    options: ["जयशंकर प्रसाद", "मुंशी प्रेमचंद", "सूर्यकांत त्रिपाठी निराला", "महादेवी वर्मा"],
    correctIndex: 1,
    explanation: "'गोदान' उपन्यास सम्राट मुंशी प्रेमचंद की प्रसिद्ध कृति है।",
  },
  {
    id: "q-hin-3",
    subject: "Hindi",
    topic: "समास परिचय",
    question: "'नीलकमल' शब्द में कौन-सा समास है?",
    options: ["द्वंद्व समास", "तत्पुरुष समास", "कर्मधारय समास", "बहुव्रीहि समास"],
    correctIndex: 2,
    explanation: "जिस समास में विशेषण-विशेष्य संबंध हो (नीला है जो कमल), वह कर्मधारय समास होता है।",
  },
  {
    id: "q-eng-1",
    subject: "English",
    topic: "Grammar & Tenses",
    question: "Choose the sentence in the passive voice:",
    options: [
      "Ria completed the science project.",
      "The science project was completed by Ria.",
      "Ria is completing the science project.",
      "Ria will complete the project tomorrow.",
    ],
    correctIndex: 1,
    explanation: "Passive voice places the object first with 'be + past participle' ('was completed').",
  },
  {
    id: "q-eng-2",
    subject: "English",
    topic: "Figures of Speech",
    question: "Which figure of speech compares two unlike things using 'like' or 'as'?",
    options: ["Metaphor", "Simile", "Alliteration", "Personification"],
    correctIndex: 1,
    explanation: "A simile makes an explicit comparison using words such as 'like' or 'as'.",
  },
  {
    id: "q-eng-3",
    subject: "English",
    topic: "Vocabulary & Idioms",
    question: "What does the idiom 'burn the midnight oil' mean?",
    options: [
      "Waste electricity needlessly",
      "Work or study late into the night",
      "Start a sudden argument",
      "Give up on a difficult task",
    ],
    correctIndex: 1,
    explanation: "To burn the midnight oil means staying up late at night to study or work hard.",
  },
  {
    id: "q-1",
    subject: "Maths",
    topic: "Quadratic Equations",
    question: "What is the discriminant of x² - 5x + 6 = 0?",
    options: ["1", "25", "-1", "11"],
    correctIndex: 0,
    explanation: "D = b² - 4ac = (-5)² - 4(1)(6) = 25 - 24 = 1.",
  },
  {
    id: "q-mat-2",
    subject: "Maths",
    topic: "Trigonometry",
    question: "What is the value of sin²(30°) + cos²(30°)?",
    options: ["0.5", "1", "0.75", "1.5"],
    correctIndex: 1,
    explanation: "By the Pythagorean trigonometric identity, sin²θ + cos²θ = 1 for all angles θ.",
  },
  {
    id: "q-mat-3",
    subject: "Maths",
    topic: "Coordinate Geometry",
    question: "What is the distance between points (0, 0) and (3, 4)?",
    options: ["7 units", "5 units", "12 units", "25 units"],
    correctIndex: 1,
    explanation: "Distance = √(3² + 4²) = √(9 + 16) = √25 = 5 units.",
  },
  {
    id: "q-2",
    subject: "Science",
    topic: "Acids, Bases & Salts",
    question: "Which gas is released when an acid reacts with a metal?",
    options: ["Oxygen", "Hydrogen", "Carbon Dioxide", "Nitrogen"],
    correctIndex: 1,
    explanation: "Most metals react with dilute acids to form a salt and release hydrogen gas (H₂).",
  },
  {
    id: "q-sci-2",
    subject: "Science",
    topic: "Electricity & Ohm's Law",
    question: "What is the SI unit of electrical resistance?",
    options: ["Volt", "Ampere", "Ohm", "Watt"],
    correctIndex: 2,
    explanation: "Electrical resistance R = V / I is measured in Ohms (Ω).",
  },
  {
    id: "q-sci-3",
    subject: "Science",
    topic: "Life Processes",
    question: "In which organelle does photosynthesis occur inside a plant cell?",
    options: ["Mitochondria", "Chloroplast", "Ribosome", "Golgi apparatus"],
    correctIndex: 1,
    explanation: "Chloroplasts contain chlorophyll and carry out photosynthesis in plant cells.",
  },
  {
    id: "q-3",
    subject: "Social",
    topic: "Indian Constitution",
    question: "Who was the Chairman of the Drafting Committee of the Indian Constitution?",
    options: ["Mahatma Gandhi", "Dr. B.R. Ambedkar", "Sardar Patel", "Jawaharlal Nehru"],
    correctIndex: 1,
    explanation: "Dr. B.R. Ambedkar chaired the 7-member Drafting Committee formed in 1947.",
  },
  {
    id: "q-soc-2",
    subject: "Social",
    topic: "Geography & Monsoon",
    question: "Which mountain range prevents cold Central Asian winds from entering India?",
    options: ["Western Ghats", "Aravalli Range", "The Himalayas", "Vindhya Range"],
    correctIndex: 2,
    explanation: "The Himalayas act as a climatic barrier against cold northern winds.",
  },
  {
    id: "q-soc-3",
    subject: "Social",
    topic: "Economics & Sectors",
    question: "Agriculture and dairy farming belong to which sector of the Indian economy?",
    options: ["Primary sector", "Secondary sector", "Tertiary sector", "Quaternary sector"],
    correctIndex: 0,
    explanation: "Activities using natural resources directly fall under the Primary sector.",
  },
  {
    id: "q-evs-1",
    subject: "EVS",
    topic: "Water Conservation",
    question: "Which method collects and stores rooftop rainwater to recharge groundwater?",
    options: ["Desalination", "Rainwater harvesting", "Deforestation", "Eutrophication"],
    correctIndex: 1,
    explanation: "Rainwater harvesting captures run-off water for storage and groundwater recharge.",
  },
  {
    id: "q-evs-2",
    subject: "EVS",
    topic: "Ecosystems & Pollution",
    question: "Which gas in the stratosphere shields Earth from harmful UV-B radiation?",
    options: ["Carbon monoxide", "Ozone (O₃)", "Methane", "Sulphur dioxide"],
    correctIndex: 1,
    explanation: "The stratospheric ozone layer absorbs most ultraviolet radiation from the Sun.",
  },
  {
    id: "q-evs-3",
    subject: "EVS",
    topic: "Renewable Energy",
    question: "Which of the following is a renewable, non-polluting source of energy?",
    options: ["Coal", "Solar energy", "Natural gas", "Diesel"],
    correctIndex: 1,
    explanation: "Solar energy is continuously replenished by sunlight and produces zero tailpipe emissions.",
  },
];

export const INITIAL_QUIZ_ATTEMPTS: QuizAttempt[] = [
  {
    id: "qa-1",
    studentId: "stu-1",
    subject: "Maths",
    score: 1,
    total: 3,
    pct: 33,
    date: "2026-11-18",
    weakTopics: ["Trigonometry", "Coordinate Geometry"],
    answers: [
      { questionId: "q-1", selectedIndex: 0, correctIndex: 0, isCorrect: true },
      { questionId: "q-mat-2", selectedIndex: 0, correctIndex: 1, isCorrect: false },
      { questionId: "q-mat-3", selectedIndex: 2, correctIndex: 1, isCorrect: false },
    ],
  },
  {
    id: "qa-2",
    studentId: "stu-1",
    subject: "Science",
    score: 2,
    total: 3,
    pct: 67,
    date: "2026-11-22",
    weakTopics: ["Electricity & Ohm's Law"],
    answers: [
      { questionId: "q-2", selectedIndex: 1, correctIndex: 1, isCorrect: true },
      { questionId: "q-sci-2", selectedIndex: 0, correctIndex: 2, isCorrect: false },
      { questionId: "q-sci-3", selectedIndex: 1, correctIndex: 1, isCorrect: true },
    ],
  },
  {
    id: "qa-3",
    studentId: "stu-1",
    subject: "Maths",
    score: 2,
    total: 3,
    pct: 67,
    date: "2026-11-27",
    weakTopics: ["Coordinate Geometry"],
    answers: [
      { questionId: "q-1", selectedIndex: 0, correctIndex: 0, isCorrect: true },
      { questionId: "q-mat-2", selectedIndex: 1, correctIndex: 1, isCorrect: true },
      { questionId: "q-mat-3", selectedIndex: 0, correctIndex: 1, isCorrect: false },
    ],
  },
  {
    id: "qa-4",
    studentId: "stu-1",
    subject: "English",
    score: 3,
    total: 3,
    pct: 100,
    date: "2026-12-01",
    weakTopics: [],
    answers: [
      { questionId: "q-eng-1", selectedIndex: 1, correctIndex: 1, isCorrect: true },
      { questionId: "q-eng-2", selectedIndex: 1, correctIndex: 1, isCorrect: true },
      { questionId: "q-eng-3", selectedIndex: 1, correctIndex: 1, isCorrect: true },
    ],
  },
];

export const INITIAL_LEAVES: LeaveRequestItem[] = [
  {
    id: "lv-1",
    applicant: "Aditya Rao",
    role: "Student",
    type: "Sick Leave",
    fromDate: "2026-12-04",
    toDate: "2026-12-05",
    returnDate: "2026-12-06",
    reason: "Mild fever, doctor advised rest.",
    proofName: "doctor_note.pdf",
    status: "Pending",
  },
  {
    id: "lv-2",
    applicant: "Rakesh S",
    role: "Faculty",
    type: "Casual Leave",
    fromDate: "2026-12-03",
    toDate: "2026-12-03",
    returnDate: "2026-12-04",
    reason: "Family function",
    substitute: "Aravind Kumar",
    status: "Pending",
  },
];

export const INITIAL_TEACHER_FEEDBACK: TeacherFeedbackItem[] = [
  {
    id: "tfb-1",
    studentName: "Aditya Rao",
    className: "Class X - A",
    subject: "Maths",
    teacherName: "Dr. Priya Menon",
    rating: "Excellent",
    comment: "Step-by-step explanations in Quadratic Equations and weekly practice sheets really helped boost confidence.",
    date: "02 Dec 2026",
    status: "Acknowledged",
  },
  {
    id: "tfb-2",
    studentName: "Aditya Rao",
    className: "Class X - A",
    subject: "English",
    teacherName: "Leela Nair",
    rating: "Good",
    comment: "Grammar sessions are very clear; would love a few extra formal letter writing examples before pre-boards.",
    date: "29 Nov 2026",
    status: "Submitted",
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

export const ONLINE_CLASSES = [
  { id: "oc-1", title: "Class X Board Maths Revision", time: "Today, 05:00 PM", platform: "Google Meet", link: "https://meet.google.com/merlin-math-x" },
  { id: "oc-2", title: "Science Doubt Clearing Live", time: "Tomorrow, 04:30 PM", platform: "Zoom", link: "https://zoom.us/j/merlin-sci" },
];

export const EXAM_SCHEDULE: ExamScheduleItem[] = [
  { id: "ex-1", subject: "Maths", examTitle: "Term Exam – II / Pre-Board", date: "15 Dec 2026", time: "10:00 AM – 01:00 PM", room: "Room 201", seatNo: "X-A-01", syllabus: "Ch 1–10 (Quadratic, Trig, Coord. Geometry)", maxMarks: 100 },
  { id: "ex-2", subject: "Science", examTitle: "Term Exam – II / Pre-Board", date: "17 Dec 2026", time: "10:00 AM – 01:00 PM", room: "Science Wing 102", seatNo: "X-A-01", syllabus: "Physics, Chemistry & Life Processes", maxMarks: 100 },
  { id: "ex-3", subject: "English", examTitle: "Term Exam – II / Pre-Board", date: "19 Dec 2026", time: "10:00 AM – 01:00 PM", room: "Room 201", seatNo: "X-A-01", syllabus: "Reading, Formal Writing & Literature", maxMarks: 100 },
  { id: "ex-4", subject: "Social", examTitle: "Term Exam – II / Pre-Board", date: "21 Dec 2026", time: "10:00 AM – 01:00 PM", room: "Room 204", seatNo: "X-A-01", syllabus: "Constitution, Monsoon & Economy", maxMarks: 100 },
  { id: "ex-5", subject: "Telugu", examTitle: "Term Exam – II / Pre-Board", date: "23 Dec 2026", time: "10:00 AM – 01:00 PM", room: "Room 201", seatNo: "X-A-01", syllabus: "సంధులు, ఛందస్సు & వ్యాస రచన", maxMarks: 100 },
  { id: "ex-6", subject: "Hindi", examTitle: "Term Exam – II / Pre-Board", date: "24 Dec 2026", time: "10:00 AM – 01:00 PM", room: "Room 201", seatNo: "X-A-01", syllabus: "व्याकरण, समास एवं गद्य-पद्य", maxMarks: 100 },
  { id: "ex-7", subject: "EVS", examTitle: "Term Exam – II / Pre-Board", date: "26 Dec 2026", time: "10:00 AM – 12:00 PM", room: "Eco Lab", seatNo: "X-A-01", syllabus: "Water Conservation & Ecosystems", maxMarks: 100 },
];

export const LMS_MODULES: LmsModuleItem[] = [
  { id: "lms-1", subject: "Maths", currentUnit: "Unit 5: Quadratic Equations & Trigonometry", completedLessons: 9, totalLessons: 11, teacher: "Dr. Priya Menon" },
  { id: "lms-2", subject: "Science", currentUnit: "Unit 4: Carbon Compounds & Electricity", completedLessons: 8, totalLessons: 10, teacher: "Aravind Kumar" },
  { id: "lms-3", subject: "English", currentUnit: "Unit 6: Analytical & Formal Letter Writing", completedLessons: 7, totalLessons: 8, teacher: "Leela Nair" },
  { id: "lms-4", subject: "Telugu", currentUnit: "పాఠం 6: తెలుగు వ్యాకరణం & పద్యాలు", completedLessons: 6, totalLessons: 8, teacher: "Srinivasulu R" },
  { id: "lms-5", subject: "Hindi", currentUnit: "अध्याय 5: संधि एवं समास अभ्यास", completedLessons: 6, totalLessons: 8, teacher: "Kavita Sharma" },
  { id: "lms-6", subject: "Social", currentUnit: "Unit 5: Indian Constitution & Sectors", completedLessons: 7, totalLessons: 9, teacher: "Meera Joshi" },
  { id: "lms-7", subject: "EVS", currentUnit: "Unit 3: Sustainable Water & Renewable Energy", completedLessons: 4, totalLessons: 5, teacher: "Aravind Kumar" },
];

export const INITIAL_ASSIGNMENTS: StudentAssignment[] = [
  {
    id: "asg-1",
    className: "Class X - A",
    subject: "Maths",
    title: "Trigonometry Applications & Clinometer Project",
    type: "Project File",
    instructions: "Measure heights of 2 campus structures using angle of elevation and attach calculation sheets.",
    dueDate: "08 Dec 2026",
    maxMarks: 20,
    assignedBy: "Dr. Priya Menon",
    status: "Pending",
  },
  {
    id: "asg-2",
    className: "Class X - A",
    subject: "Science",
    title: "Acids, Bases & Salts Lab Practical File",
    type: "Lab Record",
    instructions: "Complete pH observation table, balanced reactions, and diagram photos for Experiments 1–4.",
    dueDate: "10 Dec 2026",
    maxMarks: 15,
    assignedBy: "Aravind Kumar",
    status: "Pending",
  },
  {
    id: "asg-3",
    className: "Class X - A",
    subject: "Social",
    title: "Federal Structure of India Infographic Assignment",
    type: "Project File",
    instructions: "Compare Union, State, and Concurrent list subjects with recent examples.",
    dueDate: "05 Dec 2026",
    maxMarks: 10,
    assignedBy: "Meera Joshi",
    status: "Submitted",
    submissionNote: "Uploaded 3-page comparative PDF chart.",
    fileName: "federal_lists_chart.pdf",
    submittedAt: "03 Dec 2026",
  },
  {
    id: "asg-4",
    className: "Class X - A",
    subject: "English",
    title: "Analytical Essay: Digital Literacy in Schools",
    type: "Essay",
    instructions: "Write a 350-word structured essay with data examples.",
    dueDate: "28 Nov 2026",
    maxMarks: 10,
    assignedBy: "Leela Nair",
    status: "Graded",
    submissionNote: "Submitted essay draft.",
    fileName: "digital_literacy_essay.pdf",
    submittedAt: "27 Nov 2026",
    obtainedMarks: 9,
    teacherRemark: "Clear thesis and strong supporting examples!",
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-1",
    category: "Transport",
    title: "School Bus Route 04 — 7 mins away",
    body: "Arriving near Film Nagar Cross (28 km/h). Reach boarding stop by 7:55 AM.",
    time: "2m ago",
    read: false,
  },
  {
    id: "notif-2",
    category: "Academics",
    title: "Dr. Priya Menon replied to your Maths doubt",
    body: "Topic: Quadratic Equations — Use the discriminant when factors aren't obvious integers.",
    time: "18m ago",
    read: false,
    target: "doubts",
  },
  {
    id: "notif-3",
    category: "Academics",
    title: "Assignment Graded: English Essay (9 / 10)",
    body: "Leela Nair marked your Analytical Essay and left feedback: Clear thesis and strong examples!",
    time: "1h ago",
    read: false,
    target: "assignments",
  },
  {
    id: "notif-4",
    category: "Attendance",
    title: "Term 2 Attendance Alert (65%)",
    body: "Your Term 2 attendance is below the 75% eligibility mark. Check Threshold Planner for recovery days.",
    time: "3h ago",
    read: false,
    target: "attendance",
  },
  {
    id: "notif-5",
    category: "Library",
    title: "Library Return Under Review: Wings of Fire",
    body: "Submitted for Librarian Meenakshi Iyer's verification.",
    time: "Yesterday",
    read: true,
    target: "library",
  },
];