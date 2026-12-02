import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Award,
  Bell,
  BookMarked,
  BookOpen,
  Bus,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Download,
  FileCheck2,
  HelpCircle,
  Home,
  IdCard,
  MessageCircleQuestion,
  Sparkles,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell, type NavItem } from "@/components/AppShell";
import { ServiceIconGrid, type ServiceIconItem } from "@/components/ServiceIconGrid";
import { StudentAttendanceView, StudentBusView, StudentFeesView } from "@/components/StudentViews";
import { StudentMoreServices, type StudentServiceId } from "@/components/StudentMoreServices";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/erp-seed";
import { useErp } from "@/lib/erp-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/student")({
  head: () => ({
    meta: [
      { title: "Student & Parent Portal – MERLINFLOW ERP" },
      { name: "description", content: "Track AM/PM attendance, live bus location, fees, diary, timetable, and report cards." },
      { property: "og:title", content: "Student & Parent Portal – MERLINFLOW ERP" },
      { property: "og:description", content: "Student & Parent mobile and web portal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StudentPortal,
});

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "academics", label: "Diary & Exams", icon: BookOpen },
  { id: "timetable", label: "Timetable", icon: CalendarDays },
  { id: "bus", label: "Bus & Fees", icon: Bus },
  { id: "alerts", label: "Services", icon: Bell },
];

function StudentPortal() {
  const { school, session, students, setActiveChild, homework, toggleHomework, results, timetable, notices } = useErp();
  const [tab, setTab] = useState("home");
  const [subView, setSubView] = useState<"diary" | "results" | "attendance">("diary");
  const [busFeeTab, setBusFeeTab] = useState<"bus" | "fees">("bus");
  const [moreSvc, setMoreSvc] = useState<StudentServiceId>("idcard");
  const openMore = (svc: StudentServiceId) => { setMoreSvc(svc); setTab("alerts"); };

  const siblings = students.filter((s) => s.parentName === "Rao K. (Father)");
  const activeChild =
    siblings.find((s) => s.id === session?.activeChildId) ?? siblings[0] ?? students[0]!;
  const childHomework = homework.filter((h) => h.className === activeChild.className);
  const pendingHw = childHomework.filter((h) => !h.completed).length;
  const childResult = results.find((r) => r.studentId === activeChild.id) ?? results[0]!;
  const totalMarks = childResult.subjects.reduce((sum, s) => sum + s.marks, 0);
  const maxMarks = childResult.subjects.reduce((sum, s) => sum + s.maxMarks, 0);
  const pct = maxMarks > 0 ? ((totalMarks / maxMarks) * 100).toFixed(1) : "0.0";

  const homeServices: ServiceIconItem[] = [
    { id: "att", label: "AM/PM Attendance", icon: CalendarCheck, tone: "mint", onClick: () => { setTab("academics"); setSubView("attendance"); } },
    { id: "bus", label: "Live Bus GPS", icon: Bus, tone: "sky", onClick: () => { setTab("bus"); setBusFeeTab("bus"); } },
    { id: "fees", label: "Fees & Receipts", icon: CreditCard, tone: "peach", onClick: () => { setTab("bus"); setBusFeeTab("fees"); } },
    { id: "diary", label: "Homework Diary", icon: BookOpen, tone: "lavender", onClick: () => { setTab("academics"); setSubView("diary"); } },
    { id: "results", label: "Report Cards", icon: Award, tone: "mint", onClick: () => { setTab("academics"); setSubView("results"); } },
    { id: "tt", label: "Timetable", icon: CalendarDays, tone: "sky", onClick: () => setTab("timetable") },
    { id: "id", label: "Digital QR ID", icon: IdCard, tone: "lavender", onClick: () => openMore("idcard") },
    { id: "leave", label: "Leave Request", icon: CalendarCheck, tone: "peach", onClick: () => openMore("leave") },
    { id: "lib", label: "Notes & Library", icon: BookMarked, tone: "mint", onClick: () => openMore("library") },
    { id: "doubt", label: "Doubt Desk", icon: MessageCircleQuestion, tone: "sky", onClick: () => openMore("doubts") },
    { id: "quiz", label: "Practice Quiz", icon: Sparkles, tone: "lavender", onClick: () => openMore("quiz") },
    { id: "hall", label: "Hall Tickets", icon: FileCheck2, tone: "peach", onClick: () => openMore("hallticket") },
    { id: "notices", label: "Notice Board", icon: Bell, tone: "sky", onClick: () => setTab("alerts") },
    { id: "siblings", label: "Sibling Switcher", icon: Users, tone: "mint", onClick: () => toast.info("Use the top-right sibling toggle to switch children") },
    { id: "receipts", label: "Online Receipts", icon: Download, tone: "lavender", onClick: () => { setTab("bus"); setBusFeeTab("fees"); } },
    { id: "feedback", label: "Feedback & Help", icon: HelpCircle, tone: "peach", onClick: () => openMore("feedback") },
  ];

  const siblingSwitcher = (
    <div className="flex items-center gap-1 rounded-full bg-primary-foreground/15 p-1 lg:bg-secondary">
      {siblings.map((child) => {
        const selected = child.id === activeChild.id;
        return (
          <button
            key={child.id}
            type="button"
            onClick={() => {
              setActiveChild(child.id);
              toast.info(`Switched to ${child.name} (${child.className})`);
            }}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-semibold transition-colors",
              selected
                ? "bg-brand-gold text-brand-gold-foreground shadow-sm"
                : "text-primary-foreground/85 lg:text-muted-foreground",
            )}
          >
            {child.name.split(" ")[0]}
          </button>
        );
      })}
    </div>
  );

  return (
    <AppShell
      portalLabel="Student / Parent Portal"
      navItems={NAV_ITEMS}
      activeTab={tab}
      onTabChange={setTab}
      headerRight={siblingSwitcher}
    >
      {tab === "home" && (
        <div className="space-y-5">
          {/* Greeting + Academic Banner */}
          <div className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-brand-gold">Academic Year {school.academicYear}</p>
                <h2 className="mt-0.5 font-display text-2xl font-bold">{activeChild.name}</h2>
                <p className="text-xs text-primary-foreground/80">
                  {activeChild.className} • Roll No: {activeChild.rollNo} • Adm: {activeChild.admissionNo}
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl bg-primary-foreground/12 px-3 py-2 text-xs font-medium">
                <Users className="h-4 w-4 text-brand-gold" />
                <span>{siblings.length} Siblings Linked</span>
              </div>
            </div>
          </div>

          {/* 4 Pastel KPI Tiles */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => { setTab("academics"); setSubView("attendance"); }}
              className="rounded-2xl bg-kpi-mint p-4 text-left transition-transform hover:scale-[1.01]"
            >
              <p className="text-xs font-semibold text-muted-foreground">Attendance (AM/PM)</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-status-present">{activeChild.attendancePct}%</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">View AM & PM log →</p>
            </button>

            <button
              type="button"
              onClick={() => { setTab("bus"); setBusFeeTab("fees"); }}
              className="rounded-2xl bg-kpi-peach p-4 text-left transition-transform hover:scale-[1.01]"
            >
              <p className="text-xs font-semibold text-muted-foreground">Pending Fees</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{formatINR(activeChild.feePending)}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Pay & receipts →</p>
            </button>

            <button
              type="button"
              onClick={() => { setTab("academics"); setSubView("diary"); }}
              className="rounded-2xl bg-kpi-lavender p-4 text-left transition-transform hover:scale-[1.01]"
            >
              <p className="text-xs font-semibold text-muted-foreground">Homework Diary</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{pendingHw} Pending</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Open diary →</p>
            </button>

            <button
              type="button"
              onClick={() => { setTab("bus"); setBusFeeTab("bus"); }}
              className="rounded-2xl bg-kpi-sky p-4 text-left transition-transform hover:scale-[1.01]"
            >
              <p className="text-xs font-semibold text-muted-foreground">Live School Bus</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-primary">7 mins</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Track Route 04 →</p>
            </button>
          </div>

          <ServiceIconGrid title="All Student & Parent Services" subtitle="Tap any icon to open instantly" items={homeServices} />

          {/* Today's Timetable & Latest Notices */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">Today's Timetable</h3>
                <button type="button" onClick={() => setTab("timetable")} className="text-xs font-semibold text-primary">
                  View All
                </button>
              </div>
              <div className="space-y-2">
                {timetable.slice(0, 3).map((slot) => (
                  <div key={slot.id} className="flex items-center justify-between rounded-xl bg-secondary/60 px-3.5 py-2.5">
                    <div>
                      <p className="text-sm font-semibold">{slot.subject}</p>
                      <p className="text-xs text-muted-foreground">{slot.time} • {slot.room}</p>
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">{slot.teacher}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">School Notice Board</h3>
                <button type="button" onClick={() => setTab("alerts")} className="text-xs font-semibold text-primary">
                  All Notices
                </button>
              </div>
              <div className="space-y-2.5">
                {notices.slice(0, 3).map((n) => (
                  <div key={n.id} className="rounded-xl border border-border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{n.title}</p>
                      <span className="text-[11px] text-muted-foreground">{n.date}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "academics" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {([
              { id: "diary", label: "Diary & Homework" },
              { id: "results", label: "Exam Results & Report Card" },
              { id: "attendance", label: "AM/PM Attendance" },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubView(item.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-xs font-semibold transition-colors",
                  subView === item.id ? "bg-primary text-primary-foreground" : "bg-surface border border-border text-foreground",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {subView === "diary" && (
            <div className="grid gap-3 md:grid-cols-2">
              {childHomework.map((hw) => (
                <div key={hw.id} className="rounded-2xl border border-border bg-surface p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-kpi-lavender px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {hw.subject}
                    </span>
                    <span className={cn("text-xs font-semibold", hw.completed ? "text-status-present" : "text-status-absent")}>
                      {hw.completed ? "Completed" : `Due ${hw.dueDate}`}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold">{hw.title}</h3>
                  <p className="text-xs text-muted-foreground">{hw.description}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-muted-foreground">By {hw.assignedBy}</span>
                    <Button
                      size="sm"
                      variant={hw.completed ? "outline" : "default"}
                      onClick={() => {
                        toggleHomework(hw.id);
                        toast.success(hw.completed ? "Marked as pending" : "Homework marked completed!");
                      }}
                    >
                      <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                      {hw.completed ? "Done" : "Mark Done"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {subView === "results" && (
            <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold">{childResult.term} — Report Card</h3>
                  <p className="text-xs text-muted-foreground">{activeChild.name} • {activeChild.className}</p>
                </div>
                <Button size="sm" onClick={() => window.print()}>
                  <Download className="mr-1.5 h-4 w-4" /> Print Report Card
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-kpi-peach p-3 text-center">
                  <p className="text-xs text-muted-foreground">Total Marks</p>
                  <p className="font-display text-xl font-bold">{totalMarks} / {maxMarks}</p>
                </div>
                <div className="rounded-xl bg-kpi-sky p-3 text-center">
                  <p className="text-xs text-muted-foreground">Percentage</p>
                  <p className="font-display text-xl font-bold text-primary">{pct}%</p>
                </div>
                <div className="rounded-xl bg-kpi-mint p-3 text-center">
                  <p className="text-xs text-muted-foreground">Overall Grade</p>
                  <p className="font-display text-xl font-bold text-status-present flex items-center justify-center gap-1">
                    <Award className="h-4 w-4" /> A+
                  </p>
                </div>
              </div>
              <div className="divide-y divide-border rounded-xl border border-border">
                {childResult.subjects.map((sub) => (
                  <div key={sub.subject} className="flex items-center justify-between px-4 py-2.5 text-sm">
                    <span className="font-medium">{sub.subject}</span>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold">{sub.marks} / {sub.maxMarks}</span>
                      <span className="w-8 rounded-md bg-kpi-mint py-0.5 text-center text-xs font-bold text-status-present">
                        {sub.grade}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {subView === "attendance" && <StudentAttendanceView student={activeChild} />}
        </div>
      )}

      {tab === "timetable" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <h2 className="font-display text-lg font-bold">Class Timetable — {activeChild.className}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {timetable.map((slot) => (
              <div
                key={slot.id}
                className={cn(
                  "rounded-2xl p-4 flex items-center justify-between",
                  slot.tone === "sky" ? "bg-kpi-sky" : slot.tone === "mint" ? "bg-kpi-mint" : slot.tone === "lavender" ? "bg-kpi-lavender" : "bg-kpi-peach",
                )}
              >
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">{slot.day} • {slot.time}</p>
                  <p className="mt-0.5 font-display text-base font-bold">{slot.subject}</p>
                  <p className="text-xs text-muted-foreground">{slot.teacher}</p>
                </div>
                <span className="rounded-lg bg-surface/80 px-2.5 py-1 text-xs font-semibold">{slot.room}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "bus" && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setBusFeeTab("bus")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold",
                busFeeTab === "bus" ? "bg-primary text-primary-foreground" : "bg-surface border border-border",
              )}
            >
              <Bus className="h-3.5 w-3.5" /> Live Bus Tracking
            </button>
            <button
              type="button"
              onClick={() => setBusFeeTab("fees")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold",
                busFeeTab === "fees" ? "bg-primary text-primary-foreground" : "bg-surface border border-border",
              )}
            >
              <CreditCard className="h-3.5 w-3.5" /> Fees & Receipts
            </button>
          </div>
          {busFeeTab === "bus" ? <StudentBusView student={activeChild} /> : <StudentFeesView student={activeChild} />}
        </div>
      )}

      {tab === "alerts" && (
        <div className="space-y-6">
          <StudentMoreServices student={activeChild} activeService={moreSvc} onServiceChange={setMoreSvc} />
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold">School Notice Board & Circulars</h2>
            {notices.map((n) => (
              <div key={n.id} className="rounded-2xl border border-border bg-surface p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                    {n.category}
                  </span>
                  <span className="text-xs text-muted-foreground">{n.date}</span>
                </div>
                <h3 className="font-display text-base font-bold">{n.title}</h3>
                <p className="text-sm text-muted-foreground">{n.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}