import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  BookOpen,
  BookOpenCheck,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  Clock,
  FileUp,
  Home,
  MessageCircleQuestion,
  MessageSquare,
  Send,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  Video,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell, type NavItem } from "@/components/AppShell";
import { FacultyMoreServices, type FacultyServiceId } from "@/components/FacultyMoreServices";
import { ServiceIconGrid, type ServiceIconItem } from "@/components/ServiceIconGrid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useErp } from "@/lib/erp-store";
import type { AttendanceSession, AttendanceStatus, BehaviorRecord, ExamCode } from "@/lib/erp-types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/faculty")({
  head: () => ({
    meta: [
      { title: "Faculty Portal – MERLINFLOW ERP" },
      { name: "description", content: "Manage AM/PM attendance, marks entry, homework, timetable, behavior records, and parent messages." },
      { property: "og:title", content: "Faculty Portal – MERLINFLOW ERP" },
      { property: "og:description", content: "Faculty mobile & web portal for K-10 teachers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FacultyPortal,
});

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "attendance", label: "AM/PM Att.", icon: CheckSquare },
  { id: "academics", label: "Marks & HW", icon: BookOpen },
  { id: "messages", label: "Parents", icon: MessageSquare },
  { id: "alerts", label: "Services", icon: ShieldAlert },
];

function FacultyPortal() {
  const {
    school,
    students,
    saveAttendanceBatch,
    results,
    saveMarks,
    homework,
    addHomework,
    reviewHomework,
    timetable,
    behavior,
    addBehavior,
    messages,
    replyParentMessage,
  } = useErp();

  const [tab, setTab] = useState("home");
  const [moreSvc, setMoreSvc] = useState<FacultyServiceId>("syllabus");
  const openMore = (svc: FacultyServiceId) => { setMoreSvc(svc); setTab("alerts"); };
  const [attSession, setAttSession] = useState<AttendanceSession>("AM");
  const [attDraft, setAttDraft] = useState<Record<string, AttendanceStatus>>(() =>
    Object.fromEntries(students.map((s) => [s.id, "present" as AttendanceStatus])),
  );
  const [acadSub, setAcadSub] = useState<"marks" | "homework" | "timetable">("marks");
  const [selectedExam, setSelectedExam] = useState<ExamCode>("SA1");
  const [marksDraft, setMarksDraft] = useState<Record<string, string>>({});
  const [hwTitle, setHwTitle] = useState("");
  const [hwDesc, setHwDesc] = useState("");
  const [hwDue, setHwDue] = useState("06 Dec 2026");
  const [behStudentId, setBehStudentId] = useState(students[0]?.id ?? "stu-1");
  const [behType, setBehType] = useState<BehaviorRecord["type"]>("Positive");
  const [behDesc, setBehDesc] = useState("");
  const [activeThreadId, setActiveThreadId] = useState(messages[0]?.id ?? "msg-1");
  const [replyText, setReplyText] = useState("");

  const classStudents = students.filter((s) => s.className === "Class X - A");
  const activeThread = messages.find((m) => m.id === activeThreadId) ?? messages[0];
  const pendingHwReviews = homework.filter((h) => h.reviewStatus === "in_review").length;
  const sortedHomework = [...homework].sort((a, b) => {
    const order = { in_review: 0, pending: 1, done: 2 } as const;
    return order[a.reviewStatus] - order[b.reviewStatus];
  });
  const navItemsWithBadges: NavItem[] = NAV_ITEMS.map((item) =>
    item.id === "academics" && pendingHwReviews > 0 ? { ...item, badge: pendingHwReviews } : item,
  );

  const facultyServices: ServiceIconItem[] = [
    { id: "att", label: "AM/PM Attendance", icon: CheckSquare, tone: "mint", onClick: () => setTab("attendance") },
    { id: "marks", label: "Marks Entry", icon: ClipboardList, tone: "lavender", onClick: () => { setTab("academics"); setAcadSub("marks"); } },
    { id: "hw", label: "Homework", icon: BookOpen, tone: "peach", onClick: () => { setTab("academics"); setAcadSub("homework"); } },
    { id: "tt", label: "Timetable", icon: CalendarDays, tone: "sky", onClick: () => { setTab("academics"); setAcadSub("timetable"); } },
    { id: "parent", label: "Parent Chat", icon: MessageSquare, tone: "mint", onClick: () => setTab("messages") },
    { id: "beh", label: "Behavior Logs", icon: ShieldAlert, tone: "peach", onClick: () => setTab("alerts") },
    { id: "lp", label: "Lesson Planner", icon: BookOpenCheck, tone: "sky", onClick: () => openMore("syllabus") },
    { id: "mat", label: "Study Materials", icon: FileUp, tone: "lavender", onClick: () => openMore("materials") },
    { id: "dbt", label: "Doubt Desk", icon: MessageCircleQuestion, tone: "mint", onClick: () => openMore("doubts") },
    { id: "oc", label: "Online Class", icon: Video, tone: "sky", onClick: () => openMore("online") },
    { id: "quiz", label: "Quiz Creator", icon: Sparkles, tone: "lavender", onClick: () => openMore("quiz") },
    { id: "insights", label: "Class Insights", icon: TrendingUp, tone: "mint", onClick: () => openMore("insights") },
    { id: "punch", label: "Biometric Punch", icon: Clock, tone: "sky", onClick: () => openMore("self") },
    { id: "pay", label: "Salary & Leave", icon: Wallet, tone: "peach", onClick: () => openMore("self") },
    { id: "send", label: "Announcements", icon: Send, tone: "lavender", onClick: () => setTab("messages") },
    { id: "allpresent", label: "Bulk Attendance", icon: CheckSquare, tone: "mint", onClick: () => setTab("attendance") },
  ];

  const handleSaveAttendance = () => {
    saveAttendanceBatch("2026-12-02", attSession, attDraft);
    toast.success(`Saved ${attSession} attendance for Class X - A!`);
  };

  const handleAddHomework = (e: FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim()) return;
    addHomework({
      className: "Class X - A",
      subject: "Maths",
      title: hwTitle.trim(),
      description: hwDesc.trim() || "Complete and submit in class.",
      dueDate: hwDue,
      assignedBy: "Dr. Priya Menon",
    });
    setHwTitle("");
    setHwDesc("");
    toast.success("Assignment published to Student Diary!");
  };

  const handleAddBehavior = (e: FormEvent) => {
    e.preventDefault();
    if (!behDesc.trim()) return;
    const stu = students.find((s) => s.id === behStudentId) ?? students[0]!;
    addBehavior({
      studentId: stu.id,
      studentName: stu.name,
      className: stu.className,
      type: behType,
      description: behDesc.trim(),
      loggedBy: "Dr. Priya Menon",
    });
    setBehDesc("");
    toast.success(`Behavior record saved for ${stu.name}`);
  };

  return (
    <AppShell
      portalLabel="Faculty Portal"
      navItems={navItemsWithBadges}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === "home" && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-primary p-5 text-primary-foreground">
            <p className="text-xs font-medium text-brand-gold">Academic Year {school.academicYear}</p>
            <h2 className="mt-0.5 font-display text-2xl font-bold">Dr. Priya Menon</h2>
            <p className="text-xs text-primary-foreground/80">Mathematics Faculty • Emp ID: F1027 • Class Teacher: Class X - A</p>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <button type="button" onClick={() => setTab("attendance")} className="rounded-2xl bg-kpi-mint p-4 text-left">
              <p className="text-xs font-semibold text-muted-foreground">My Classes</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">5</p>
              <p className="text-[11px] text-muted-foreground">Mark AM/PM →</p>
            </button>
            <div className="rounded-2xl bg-kpi-peach p-4">
              <p className="text-xs font-semibold text-muted-foreground">Total Students</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">158</p>
              <p className="text-[11px] text-muted-foreground">Classes VI – X</p>
            </div>
            <button type="button" onClick={() => { setTab("academics"); setAcadSub("marks"); }} className="rounded-2xl bg-kpi-lavender p-4 text-left">
              <p className="text-xs font-semibold text-muted-foreground">Marks Entry</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-primary">Term I</p>
              <p className="text-[11px] text-muted-foreground">Enter marks →</p>
            </button>
            <button type="button" onClick={() => setTab("messages")} className="rounded-2xl bg-kpi-sky p-4 text-left">
              <p className="text-xs font-semibold text-muted-foreground">Parent Messages</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{messages.length} Threads</p>
              <p className="text-[11px] text-muted-foreground">Open inbox →</p>
            </button>
          </div>

          <ServiceIconGrid title="All Faculty Services" subtitle="Classroom, LMS & self-service tools" items={facultyServices} />

          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-primary" /> Today's Teaching Schedule
              </h3>
              <button type="button" onClick={() => { setTab("academics"); setAcadSub("timetable"); }} className="text-xs font-semibold text-primary">
                Full Schedule
              </button>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {timetable.slice(0, 4).map((slot) => (
                <div key={slot.id} className="flex items-center justify-between rounded-xl bg-secondary/60 px-3.5 py-2.5">
                  <div>
                    <p className="text-sm font-semibold">{slot.className} • {slot.subject}</p>
                    <p className="text-xs text-muted-foreground">{slot.time}</p>
                  </div>
                  <span className="rounded-md bg-surface px-2 py-0.5 text-xs font-semibold">{slot.room}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "attendance" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">AM / PM Student Attendance</h2>
              <p className="text-xs text-muted-foreground">Class X - A • 02 Dec 2026</p>
            </div>
            <div className="flex rounded-full bg-secondary p-1">
              {(["AM", "PM"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setAttSession(s)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-bold transition-colors",
                    attSession === s ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                  )}
                >
                  {s === "AM" ? "Morning (AM)" : "Afternoon (PM)"}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-border rounded-xl border border-border">
            {classStudents.map((stu) => {
              const current = attDraft[stu.id] ?? "present";
              return (
                <div key={stu.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold">{stu.rollNo}. {stu.name}</p>
                    <p className="text-xs text-muted-foreground">Adm: {stu.admissionNo}</p>
                  </div>
                  <div className="flex gap-1.5">
                    {(["present", "absent", "leave"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setAttDraft((prev) => ({ ...prev, [stu.id]: st }))}
                        className={cn(
                          "rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors",
                          current === st
                            ? st === "present"
                              ? "bg-status-present text-primary-foreground"
                              : st === "absent"
                                ? "bg-status-absent text-destructive-foreground"
                                : "bg-status-leave text-brand-gold-foreground"
                            : "bg-secondary text-muted-foreground",
                        )}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setAttDraft(Object.fromEntries(classStudents.map((s) => [s.id, "present" as AttendanceStatus])));
                toast.info("Marked all students Present");
              }}
              className="h-11 rounded-xl font-semibold"
            >
              Mark All Present
            </Button>
            <Button onClick={handleSaveAttendance} className="h-11 flex-1 sm:flex-none rounded-xl font-semibold">
              Save {attSession} Attendance
            </Button>
          </div>
        </div>
      )}

      {tab === "academics" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {([
              { id: "marks", label: "Marks Entry" },
              {
                id: "homework",
                label: pendingHwReviews > 0 ? `Homework (${pendingHwReviews} Review)` : "Assignments & Homework",
              },
              { id: "timetable", label: "Class Timetable" },
            ] as const).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setAcadSub(s.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-xs font-semibold",
                  acadSub === s.id ? "bg-primary text-primary-foreground" : "bg-surface border border-border",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          {acadSub === "marks" && (
            <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold">Maths Marks Entry</h3>
                <div className="flex flex-wrap gap-1.5">
                  {(["FA1", "FA2", "SA1", "FA3", "FA4", "SA2"] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setSelectedExam(code);
                        setMarksDraft({});
                      }}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-semibold",
                        selectedExam === code
                          ? "bg-primary text-primary-foreground"
                          : "border border-border bg-background text-foreground",
                      )}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2.5">
                {results
                  .filter((r) => r.examCode === selectedExam)
                  .map((r) => {
                    const stu = students.find((s) => s.id === r.studentId);
                    const math = r.subjects.find((s) => s.subject === "Maths");
                    if (!stu || !math) return null;
                    const draftKey = `${selectedExam}:${stu.id}`;
                    const val = marksDraft[draftKey] ?? String(math.marks);
                    return (
                      <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-2.5">
                        <div>
                          <p className="text-sm font-semibold">{stu.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {stu.className} • Max {math.maxMarks} • Grade: {math.grade}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={0}
                            max={math.maxMarks}
                            value={val}
                            onChange={(e) => setMarksDraft((p) => ({ ...p, [draftKey]: e.target.value }))}
                            className="h-9 w-20 text-center font-bold"
                          />
                          <Button
                            size="sm"
                            onClick={() => {
                              const num = Number(val);
                              if (Number.isNaN(num) || num < 0 || num > math.maxMarks) {
                                toast.error(`Marks must be between 0 and ${math.maxMarks}`);
                                return;
                              }
                              saveMarks(stu.id, "Maths", num, selectedExam);
                              toast.success(`Saved ${num}/${math.maxMarks} (${selectedExam}) for ${stu.name}`);
                            }}
                          >
                            Save
                          </Button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {acadSub === "homework" && (
            <div className="grid gap-4 lg:grid-cols-2">
              <form onSubmit={handleAddHomework} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
                <h3 className="font-display text-base font-bold flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-primary" /> Create Assignment / Homework
                </h3>
                <div className="space-y-1">
                  <Label htmlFor="hw-title">Title</Label>
                  <Input id="hw-title" value={hwTitle} onChange={(e) => setHwTitle(e.target.value)} placeholder="e.g. Trigonometry Practice Sheet" required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="hw-desc">Instructions</Label>
                  <Input id="hw-desc" value={hwDesc} onChange={(e) => setHwDesc(e.target.value)} placeholder="Short homework instructions" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="hw-due">Due Date</Label>
                  <Input id="hw-due" value={hwDue} onChange={(e) => setHwDue(e.target.value)} />
                </div>
                <Button type="submit" className="w-full rounded-xl">Publish to Class X - A</Button>
              </form>
              <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold">
                    Homework &amp; Student Reviews ({homework.length})
                  </h3>
                  {pendingHwReviews > 0 && (
                    <span className="rounded-full bg-kpi-peach px-2.5 py-0.5 text-xs font-bold text-status-leave">
                      {pendingHwReviews} Awaiting Review
                    </span>
                  )}
                </div>
                {sortedHomework.map((h) => {
                  const isInReview = h.reviewStatus === "in_review";
                  const isDone = h.reviewStatus === "done";
                  return (
                    <div
                      key={h.id}
                      className={cn(
                        "rounded-xl border p-3 space-y-2",
                        isInReview ? "border-status-leave/50 bg-kpi-peach/30" : "border-border",
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                        <span className="text-primary">
                          {h.className} • {h.subject}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[11px] font-bold",
                            isDone
                              ? "bg-kpi-mint text-status-present"
                              : isInReview
                                ? "bg-kpi-peach text-status-leave"
                                : "bg-secondary text-muted-foreground",
                          )}
                        >
                          {isDone ? "Done" : isInReview ? "Review Requested" : `Due ${h.dueDate}`}
                        </span>
                      </div>
                      <p className="text-sm font-semibold">{h.title}</p>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {isInReview && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                reviewHomework(h.id, "pending");
                                toast.info(`Returned "${h.title}" to student`);
                              }}
                            >
                              Return
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => {
                                reviewHomework(h.id, "done");
                                toast.success(`Marked "${h.title}" as Done!`);
                              }}
                            >
                              Accept &amp; Mark Done
                            </Button>
                          </>
                        )}
                        {h.reviewStatus === "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              reviewHomework(h.id, "done");
                              toast.success(`Marked "${h.title}" as Done!`);
                            }}
                          >
                            Mark Done
                          </Button>
                        )}
                        {isDone && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              reviewHomework(h.id, "pending");
                              toast.info(`Reopened "${h.title}"`);
                            }}
                          >
                            Reopen
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {acadSub === "timetable" && (
            <div className="grid gap-3 md:grid-cols-2">
              {timetable.map((slot) => (
                <div key={slot.id} className="rounded-2xl border border-border bg-surface p-4 flex justify-between items-center">
                  <div>
                    <p className="text-xs font-semibold text-primary">{slot.day} • {slot.time}</p>
                    <p className="font-display text-base font-bold">{slot.className} — {slot.subject}</p>
                  </div>
                  <span className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold">{slot.room}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "messages" && (
        <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="rounded-2xl border border-border bg-surface p-3 space-y-1.5">
            <h3 className="px-2 py-1 font-display text-sm font-bold">Parent Conversations</h3>
            {messages.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveThreadId(m.id)}
                className={cn(
                  "w-full rounded-xl p-3 text-left transition-colors",
                  activeThreadId === m.id ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
                )}
              >
                <p className="text-sm font-semibold">{m.parentName}</p>
                <p className={cn("truncate text-xs", activeThreadId === m.id ? "text-primary-foreground/80" : "text-muted-foreground")}>
                  {m.lastMessage}
                </p>
              </button>
            ))}
          </div>
          {activeThread && (
            <div className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-4 space-y-4">
              <div className="space-y-3">
                <div className="border-b border-border pb-2.5">
                  <h3 className="font-display text-base font-bold">{activeThread.parentName}</h3>
                  <p className="text-xs text-muted-foreground">{activeThread.studentName} • {activeThread.className}</p>
                </div>
                <div className="space-y-2.5">
                  {activeThread.messages.map((msg, i) => (
                    <div
                      key={i}
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm",
                        msg.sender === "faculty"
                          ? "ml-auto bg-primary text-primary-foreground"
                          : "bg-secondary text-foreground",
                      )}
                    >
                      <p>{msg.text}</p>
                      <p className="mt-1 text-[10px] opacity-75">{msg.time}</p>
                    </div>
                  ))}
                </div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!replyText.trim()) return;
                  replyParentMessage(activeThread.id, replyText.trim());
                  setReplyText("");
                  toast.success("Reply sent to parent");
                }}
                className="flex gap-2"
              >
                <Input value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Type a message to parent..." />
                <Button type="submit" size="icon" aria-label="Send reply">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          )}
        </div>
      )}

      {tab === "alerts" && (
        <div className="space-y-6">
          <FacultyMoreServices activeService={moreSvc} onServiceChange={setMoreSvc} />
          <div className="grid gap-4 lg:grid-cols-2">
          <form onSubmit={handleAddBehavior} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h3 className="font-display text-base font-bold">Log Student Behavior Record</h3>
            <div className="space-y-1">
              <Label htmlFor="beh-stu">Student</Label>
              <select
                id="beh-stu"
                value={behStudentId}
                onChange={(e) => setBehStudentId(e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.className})</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(["Positive", "Remark", "Disciplinary", "Incident"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setBehType(t)}
                  className={cn(
                    "rounded-lg border py-2 text-xs font-semibold",
                    behType === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background",
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="space-y-1">
              <Label htmlFor="beh-desc">Observation</Label>
              <Input id="beh-desc" value={behDesc} onChange={(e) => setBehDesc(e.target.value)} placeholder="Describe behavior or remark..." required />
            </div>
            <Button type="submit" className="w-full rounded-xl">Save Behavior Record</Button>
          </form>

          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
            <h3 className="font-display text-base font-bold">Recent Behavior Records</h3>
            {behavior.map((b) => (
              <div key={b.id} className="rounded-xl border border-border p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{b.studentName} • {b.className}</p>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold", b.type === "Positive" ? "bg-kpi-mint text-status-present" : "bg-kpi-peach text-status-leave")}>
                    {b.type}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{b.description}</p>
              </div>
            ))}
          </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}