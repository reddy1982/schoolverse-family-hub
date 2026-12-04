import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  Award,
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  Bus,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Download,
  FileCheck2,
  GraduationCap,
  HelpCircle,
  Home,
  IdCard,
  MessageCircleQuestion,
  MessageSquare,
  Paperclip,
  Settings,
  ShieldAlert,
  Sparkles,
  Upload,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell, type NavItem } from "@/components/AppShell";
import { ServiceIconGrid, type ServiceIconItem } from "@/components/ServiceIconGrid";
import { StudentAnalyticsView } from "@/components/StudentAnalyticsView";
import { StudentBehaviorView } from "@/components/StudentBehaviorView";
import { StudentDashboardCards } from "@/components/StudentDashboardCards";
import { StudentAttendanceView, StudentBusView, StudentFeesView } from "@/components/StudentViews";
import { StudentParentChatView } from "@/components/StudentParentChatView";
import { StudentReportCardsView } from "@/components/StudentReportCardsView";
import { StudentMoreServices, type StudentServiceId } from "@/components/StudentMoreServices";
import { StudentNotificationsView } from "@/components/StudentNotificationsView";
import { StudentProfileView } from "@/components/StudentProfileView";
import { StudentSettingsView } from "@/components/StudentSettingsView";
import { TimetableView } from "@/components/TimetableView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { summarizeAttendance } from "@/lib/attendance-utils";
import { calculateGrade, formatINR, sortNoticesByPriority } from "@/lib/erp-seed";
import type { NotificationTargetTab } from "@/lib/erp-services-data";
import type { NoticePriority } from "@/lib/erp-types";
import { useErp } from "@/lib/erp-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/student")({
  head: () => ({
    meta: [
      { title: "Student & Parent Portal – MERLINFLOW ERP" },
      { name: "description", content: "Track AM/PM attendance, fees, diary, timetable, and report cards." },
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
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "diary", label: "Diary", icon: BookOpen },
  { id: "results", label: "Results", icon: Award },
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "timetable", label: "Timetable", icon: CalendarDays },
  { id: "bus", label: "Live Bus", icon: Bus },
  { id: "fees", label: "Fees & Receipts", icon: CreditCard },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "chat", label: "Parent Chat", icon: MessageSquare },
  { id: "behavior", label: "Behaviour Logs", icon: ShieldAlert },
  { id: "alerts", label: "Notices", icon: Bell },
];

const NOTICE_PRIORITY_BADGE: Record<NoticePriority, { label: string; badge: string; border: string }> = {
  High: {
    label: "High Priority",
    badge: "bg-rose-100 text-rose-800",
    border: "border-l-4 border-l-rose-500",
  },
  Medium: {
    label: "Medium Priority",
    badge: "bg-amber-100 text-amber-800",
    border: "border-l-4 border-l-amber-500",
  },
  Low: {
    label: "Low Priority",
    badge: "bg-sky-100 text-sky-800",
    border: "border-l-4 border-l-sky-500",
  },
};

const SERVICE_TITLES: Record<StudentServiceId, string> = {
  idcard: "Digital QR ID Card",
  assignments: "Assignments & Projects",
  lms: "LMS & Live Learning",
  exams: "Exam Details & Schedule",
  leave: "Leave Request",
  library: "Notes & Library",
  doubts: "Doubt Desk",
  chat: "Parent Chat",
  behavior: "Behaviour Logs",
  quiz: "Practice Quiz",
  hallticket: "Hall Tickets",
  receipts: "Online Receipts",
  feedback: "Feedback & Help",
};

function StudentPortal() {
  const {
    school,
    session,
    students,
    setActiveChild,
    attendance,
    homework,
    toggleStudentHomeworkReview,
    assignmentSubmissions,
    submitAssignmentWork,
    results,
    faMarks,
    timetable,
    notices,
    notifications,
    messages,
    behavior,
  } = useErp();
  const [tab, setTab] = useState("home");
  const [profileSub, setProfileSub] = useState<"profile" | "settings">("profile");
  const [moreSvc, setMoreSvc] = useState<StudentServiceId>("idcard");
  const [noticeFilter, setNoticeFilter] = useState<"All" | NoticePriority>("All");
  const [uploadNotes, setUploadNotes] = useState<Record<string, string>>({});
  const [uploadFiles, setUploadFiles] = useState<Record<string, string>>({});
  const [uploadFileData, setUploadFileData] = useState<
    Record<string, { url: string; mimeType: string }>
  >({});
  const siblings = students.slice(0, 2);
  const activeChild = students.find((s) => s.id === session?.activeChildId) ?? students[0]!;
  const studentVisibleNotices = notices.filter((n) => {
    if (n.className) return n.className === activeChild.className;
    return n.audience === "All" || n.audience === "Parents";
  });
  const prioritizedNotices = sortNoticesByPriority(studentVisibleNotices);
  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;
  const visibleNotices =
    noticeFilter === "All"
      ? prioritizedNotices
      : prioritizedNotices.filter((n) => n.priority === noticeFilter);
  const [serviceBackTab, setServiceBackTab] = useState<"home" | "alerts">("home");
  const openMore = (svc: StudentServiceId, from: "home" | "alerts" = "home") => {
    setMoreSvc(svc);
    setServiceBackTab(from);
    setTab("service");
  };

  const handleNotificationTarget = (target: NotificationTargetTab) => {
    if (
      target === "assignments" ||
      target === "doubts" ||
      target === "library" ||
      target === "leave"
    ) {
      openMore(target);
      return;
    }
    setTab(target);
  };

  const childAttendance = attendance.filter((a) => a.studentId === activeChild.id);
  const term1Summary = summarizeAttendance(
    childAttendance.filter((a) => a.term === "Term 1" || a.term === "Term I"),
  );
  const term2Summary = summarizeAttendance(
    childAttendance.filter((a) => a.term === "Term 2" || a.term === "Term II"),
  );
  const overallSummary = summarizeAttendance(childAttendance);
  const childHomework = homework.filter((h) => h.className === activeChild.className);
  const pendingHw = childHomework.filter((h) => h.reviewStatus === "pending").length;
  const inReviewHw = childHomework.filter((h) => h.reviewStatus === "in_review").length;
  const childResults = results.filter((r) => r.studentId === activeChild.id);
  const childFaMarks = faMarks.filter((m) => m.studentId === activeChild.id);
  const childChatThread = messages.find(
    (m) =>
      m.studentId === activeChild.id ||
      (m.studentName === activeChild.name && m.className === activeChild.className),
  );
  const childChatCount = childChatThread?.messages.length ?? 0;
  const childBehaviorLogs = behavior.filter(
    (b) =>
      b.studentId === activeChild.id ||
      (b.studentName === activeChild.name && b.className === activeChild.className),
  );
  const latestResult = childResults.at(-1) ?? results[0]!;
  const totalMarks = latestResult.subjects.reduce((sum, s) => sum + s.marks, 0);
  const maxMarks = latestResult.subjects.reduce((sum, s) => sum + s.maxMarks, 0);
  const pct = maxMarks > 0 ? ((totalMarks / maxMarks) * 100).toFixed(1) : "0.0";
  const overallGrade = maxMarks > 0 ? calculateGrade(totalMarks, maxMarks) : "—";

  const homeServices: ServiceIconItem[] = [
    { id: "att", label: "AM/PM Attendance", icon: CalendarCheck, tone: "mint", onClick: () => setTab("attendance") },
    { id: "chat", label: "Parent Chat", icon: MessageSquare, tone: "mint", onClick: () => openMore("chat") },
    { id: "behavior", label: "Behaviour Logs", icon: ShieldAlert, tone: "peach", onClick: () => openMore("behavior") },
    { id: "bus", label: "Live Bus GPS", icon: Bus, tone: "sky", onClick: () => setTab("bus") },
    { id: "fees", label: "Fees & Receipts", icon: CreditCard, tone: "peach", onClick: () => setTab("fees") },
    { id: "assignments", label: "Assignments", icon: ClipboardList, tone: "lavender", onClick: () => openMore("assignments") },
    { id: "lms", label: "LMS", icon: GraduationCap, tone: "mint", onClick: () => openMore("lms") },
    { id: "exams", label: "Exam Details", icon: CalendarClock, tone: "sky", onClick: () => openMore("exams") },
    { id: "diary", label: "Homework Diary", icon: BookOpen, tone: "peach", onClick: () => setTab("diary") },
    { id: "results", label: "Report Cards", icon: Award, tone: "mint", onClick: () => setTab("results") },
    { id: "tt", label: "Timetable", icon: CalendarDays, tone: "sky", onClick: () => setTab("timetable") },
    { id: "id", label: "Digital QR ID", icon: IdCard, tone: "lavender", onClick: () => openMore("idcard") },
    { id: "leave", label: "Leave Request", icon: CalendarCheck, tone: "peach", onClick: () => openMore("leave") },
    { id: "lib", label: "Notes & Library", icon: BookMarked, tone: "mint", onClick: () => openMore("library") },
    { id: "doubt", label: "Doubt Desk", icon: MessageCircleQuestion, tone: "sky", onClick: () => openMore("doubts") },
    { id: "quiz", label: "Practice Quiz", icon: Sparkles, tone: "lavender", onClick: () => openMore("quiz") },
    { id: "hall", label: "Hall Tickets", icon: FileCheck2, tone: "peach", onClick: () => openMore("hallticket") },
    { id: "notices", label: "Notice Board", icon: Bell, tone: "sky", onClick: () => setTab("alerts") },
    { id: "receipts", label: "Online Receipts", icon: Download, tone: "lavender", onClick: () => openMore("receipts") },
    { id: "analytics", label: "Analytics", icon: BarChart3, tone: "lavender", onClick: () => setTab("analytics") },
    { id: "profile", label: "My Profile", icon: UserRound, tone: "sky", onClick: () => { setProfileSub("profile"); setTab("profile"); } },
    { id: "settings", label: "Settings", icon: Settings, tone: "mint", onClick: () => { setProfileSub("settings"); setTab("profile"); } },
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
      portalLabel="Student Portal"
      navItems={NAV_ITEMS}
      activeTab={tab}
      onTabChange={setTab}
      headerRight={siblingSwitcher}
      onOpenNotifications={() => setTab("notifications")}
      notificationBadgeCount={unreadNotificationsCount}
    >
      {tab === "home" && (
        <div className="space-y-5">
          {/* Student Banner */}
          <div className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-brand-gold">Academic Year {school.academicYear}</p>
                <h2 className="mt-0.5 font-display text-2xl font-bold">{activeChild.name}</h2>
                <p className="text-xs text-primary-foreground/80">
                  {activeChild.className} &bull; Roll No: {activeChild.rollNo} &bull; Adm: {activeChild.admissionNo}
                </p>
              </div>
              <button
                type="button"
                onClick={() => { setProfileSub("profile"); setTab("profile"); }}
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl bg-white/15 px-3 text-xs font-bold text-white hover:bg-white/25"
              >
                <UserRound className="h-3.5 w-3.5" /> Profile
              </button>
            </div>
          </div>

          {/* 4 Pastel KPI Tiles */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => setTab("attendance")}
              className="rounded-2xl bg-kpi-mint p-4 text-left transition-transform hover:scale-[1.01]"
            >
              <div className="flex items-center justify-between gap-1">
                <p className="text-xs font-semibold text-muted-foreground">Attendance (AM/PM)</p>
                <CalendarCheck className="h-4 w-4 shrink-0 text-status-present" />
              </div>
              <p className="mt-1 font-display text-2xl font-extrabold text-status-present">
                {overallSummary.percentage}%
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                T1: {term1Summary.percentage}% &bull; T2: {term2Summary.percentage}% &rarr;
              </p>
            </button>

            <button
              type="button"
              onClick={() => setTab("fees")}
              className="rounded-2xl bg-kpi-peach p-4 text-left transition-transform hover:scale-[1.01]"
            >
              <div className="flex items-center justify-between gap-1">
                <p className="text-xs font-semibold text-muted-foreground">Pending Fees</p>
                <CreditCard className="h-4 w-4 shrink-0 text-status-leave" />
              </div>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{formatINR(activeChild.feePending)}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Pay &amp; receipts &rarr;</p>
            </button>

            <button
              type="button"
              onClick={() => setTab("diary")}
              className="rounded-2xl bg-kpi-lavender p-4 text-left transition-transform hover:scale-[1.01]"
            >
              <div className="flex items-center justify-between gap-1">
                <p className="text-xs font-semibold text-muted-foreground">Homework Diary</p>
                <BookOpen className="h-4 w-4 shrink-0 text-primary" />
              </div>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{pendingHw} Pending</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {inReviewHw > 0 ? `${inReviewHw} in review →` : "Open diary →"}
              </p>
            </button>

            <button
              type="button"
              onClick={() => openMore("exams")}
              className="rounded-2xl bg-kpi-sky p-4 text-left transition-transform hover:scale-[1.01]"
            >
              <div className="flex items-center justify-between gap-1">
                <p className="text-xs font-semibold text-muted-foreground">Exam Details</p>
                <CalendarClock className="h-4 w-4 shrink-0 text-primary" />
              </div>
              <p className="mt-1 font-display text-2xl font-extrabold text-primary">{pct}%</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Term II &bull; Grade {overallGrade} &rarr;
              </p>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => openMore("chat")}
              className="rounded-2xl border border-border bg-surface p-3.5 text-left transition-colors hover:border-primary/40"
            >
              <div className="flex items-center justify-between gap-1">
                <p className="text-xs font-semibold text-muted-foreground">Parent Chat</p>
                <MessageSquare className="h-4 w-4 shrink-0 text-status-present" />
              </div>
              <p className="mt-1 font-display text-lg font-extrabold text-foreground">
                {childChatCount} {childChatCount === 1 ? "Msg" : "Msgs"}
              </p>
              <p className="mt-0.5 text-[11px] text-primary font-semibold">Chat with teacher &rarr;</p>
            </button>

            <button
              type="button"
              onClick={() => openMore("behavior")}
              className="rounded-2xl border border-border bg-surface p-3.5 text-left transition-colors hover:border-primary/40"
            >
              <div className="flex items-center justify-between gap-1">
                <p className="text-xs font-semibold text-muted-foreground">Behaviour Logs</p>
                <ShieldAlert className="h-4 w-4 shrink-0 text-status-leave" />
              </div>
              <p className="mt-1 font-display text-lg font-extrabold text-foreground">
                {childBehaviorLogs.length} {childBehaviorLogs.length === 1 ? "Log" : "Logs"}
              </p>
              <p className="mt-0.5 text-[11px] text-primary font-semibold">View ratings &rarr;</p>
            </button>
          </div>

          <ServiceIconGrid title="All Student & Parent Services" subtitle="Tap any icon to open instantly" items={homeServices} />

          <StudentDashboardCards
            student={activeChild}
            latestPct={pct}
            latestGrade={overallGrade}
            onOpenAssignments={() => openMore("assignments")}
            onOpenLms={() => openMore("lms")}
            onOpenQuiz={() => openMore("quiz")}
            onOpenResults={() => setTab("results")}
            onOpenHallTicket={() => openMore("hallticket")}
          />

          {/* Today's Timetable & Latest Notices */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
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
                {prioritizedNotices.slice(0, 3).map((n) => (
                  <div
                    key={n.id}
                    className={cn(
                      "rounded-xl border border-border p-3",
                      NOTICE_PRIORITY_BADGE[n.priority].border,
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
                            NOTICE_PRIORITY_BADGE[n.priority].badge,
                          )}
                        >
                          {n.priority}
                        </span>
                        <p className="truncate text-sm font-semibold">{n.title}</p>
                      </div>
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

      {tab === "attendance" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">AM/PM Attendance</h2>
              <p className="text-xs text-muted-foreground">{activeChild.name} &bull; {activeChild.className}</p>
            </div>
          </div>
          <StudentAttendanceView student={activeChild} />
        </div>
      )}

      {tab === "diary" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">Diary &amp; Homework — {activeChild.className}</h2>
              <p className="text-xs text-muted-foreground">
                {activeChild.className} &bull; {pendingHw} pending{inReviewHw > 0 ? ` • ${inReviewHw} sent for review` : ""}
              </p>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {childHomework.map((hw) => {
              const isDone = hw.reviewStatus === "done";
              const isInReview = hw.reviewStatus === "in_review";
              const sub = assignmentSubmissions.find(
                (s) => s.assignmentId === hw.id && s.studentId === activeChild.id,
              );
              return (
                <div key={hw.id} className="rounded-2xl border border-border bg-surface p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-kpi-lavender px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {hw.subject}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        isDone
                          ? "bg-kpi-mint text-status-present"
                          : isInReview
                            ? "bg-kpi-peach text-status-leave"
                            : "text-status-absent",
                      )}
                    >
                      {isDone ? "Done • Verified" : isInReview ? "Sent for Review" : `Due ${hw.dueDate}`}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold">{hw.title}</h3>
                    {(hw.unit || hw.topic) && (
                      <p className="text-xs font-medium text-primary mt-0.5">
                        {[hw.unit, hw.topic].filter(Boolean).join(" • ")}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">{hw.description}</p>
                  </div>

                  {sub && (
                    <div className="rounded-xl bg-secondary/50 p-2.5 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Paperclip className="h-3 w-3 text-primary" />
                          {sub.attachmentName}
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-bold capitalize",
                            sub.status === "approved"
                              ? "bg-kpi-mint text-status-present"
                              : sub.status === "rejected"
                                ? "bg-destructive/10 text-destructive"
                                : "bg-kpi-peach text-status-leave",
                          )}
                        >
                          {sub.status}
                        </span>
                      </div>
                      {sub.facultyRemark && (
                        <p className="text-[11px] text-muted-foreground">Faculty: {sub.facultyRemark}</p>
                      )}
                    </div>
                  )}

                  {(!sub || sub.status === "rejected") && (
                    <div className="space-y-2 border-t border-border pt-2.5">
                      <Input
                        aria-label={`Work note for ${hw.title}`}
                        value={uploadNotes[hw.id] ?? ""}
                        onChange={(e) => setUploadNotes((p) => ({ ...p, [hw.id]: e.target.value }))}
                        placeholder="Add short note about your work..."
                        className="h-9 text-xs"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium hover:bg-accent">
                          <Paperclip className="h-3.5 w-3.5 text-primary" />
                          <span>{uploadFiles[hw.id] || "Attach File"}</span>
                          <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setUploadFiles((p) => ({ ...p, [hw.id]: file.name }));
                              const mimeType =
                                file.type ||
                                (file.name.toLowerCase().endsWith(".pdf")
                                  ? "application/pdf"
                                  : "application/octet-stream");
                              if (
                                file.size <= 1_500_000 &&
                                typeof FileReader !== "undefined"
                              ) {
                                const reader = new FileReader();
                                reader.onload = () => {
                                  if (typeof reader.result === "string") {
                                    setUploadFileData((p) => ({
                                      ...p,
                                      [hw.id]: { url: reader.result as string, mimeType },
                                    }));
                                  }
                                };
                                reader.readAsDataURL(file);
                              } else if (
                                typeof URL !== "undefined" &&
                                typeof URL.createObjectURL === "function"
                              ) {
                                const objUrl = URL.createObjectURL(file);
                                setUploadFileData((p) => ({
                                  ...p,
                                  [hw.id]: { url: objUrl, mimeType },
                                }));
                              }
                            }}
                          />
                        </label>
                        <Button
                          size="sm"
                          onClick={() => {
                            const fileMeta = uploadFileData[hw.id];
                            submitAssignmentWork({
                              assignmentId: hw.id,
                              studentId: activeChild.id,
                              workNote: uploadNotes[hw.id] ?? "",
                              attachmentName:
                                uploadFiles[hw.id] ??
                                `${activeChild.name.split(" ")[0]?.toLowerCase()}_work.pdf`,
                              ...(fileMeta
                                ? {
                                    attachmentUrl: fileMeta.url,
                                    attachmentType: fileMeta.mimeType,
                                  }
                                : {}),
                            });
                            toast.success(`Uploaded work for ${hw.title}`);
                          }}
                        >
                          <Upload className="mr-1 h-3.5 w-3.5" />
                          {sub?.status === "rejected" ? "Reupload Work" : "Upload Work"}
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-xs text-muted-foreground">By {hw.assignedBy}</span>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-kpi-mint px-3 py-1.5 text-xs font-bold text-status-present">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Done
                      </span>
                    ) : (
                      <label
                        className={cn(
                          "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                          isInReview
                            ? "border-status-leave/40 bg-kpi-peach/60 text-foreground"
                            : "border-border bg-background text-foreground hover:bg-accent",
                        )}
                      >
                        <Switch
                          checked={isInReview}
                          aria-label={`Send ${hw.title} for teacher review`}
                          onCheckedChange={() => {
                            toggleStudentHomeworkReview(hw.id);
                            toast.success(
                              isInReview
                                ? "Withdrawn from teacher review"
                                : "Sent to teacher for review!",
                            );
                          }}
                        />
                        <span>{isInReview ? "Sent for Review" : "Send for Review"}</span>
                      </label>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "bus" && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setTab("home")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </button>
          <StudentBusView student={activeChild} />
        </div>
      )}

      {tab === "results" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground">
              4 Formative &amp; 2 Summative Reports
            </span>
            <button
              type="button"
              onClick={() => setTab("analytics")}
              className="inline-flex min-h-8 items-center gap-1 rounded-full bg-secondary px-3 text-xs font-bold text-primary hover:bg-primary/10"
            >
              <BarChart3 className="h-3.5 w-3.5" /> Compare Analytics &rarr;
            </button>
          </div>
          <StudentReportCardsView student={activeChild} />

          {childFaMarks.length > 0 && (
            <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
              <h4 className="font-display text-base font-bold">Formative Assessments (Term I / II &bull; FA 1 – FA 4)</h4>
              <div className="divide-y divide-border rounded-xl border border-border">
                {childFaMarks.map((m) => (
                  <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
                    <div>
                      <p className="font-semibold">{m.subject}</p>
                      <p className="text-xs text-muted-foreground">{m.term} &bull; {m.fa}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold">{m.marks} / {m.maxMarks}</span>
                      <span className="w-8 rounded-md bg-kpi-sky py-0.5 text-center text-xs font-bold text-primary">
                        {m.grade}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "timetable" && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setTab("home")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </button>
          <TimetableView fixedClass={activeChild.className} />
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
        </div>
      )}

      {tab === "fees" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setTab("home")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
            </button>
            <h2 className="font-display text-base font-bold">Fees &amp; Online Receipts</h2>
          </div>
          <StudentFeesView student={activeChild} />
        </div>
      )}

      {tab === "service" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setTab(serviceBackTab)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to {serviceBackTab === "home" ? "Home" : "Notices"}
            </button>
            <h2 className="font-display text-base font-bold">{SERVICE_TITLES[moreSvc]}</h2>
          </div>
          <StudentMoreServices
            student={activeChild}
            activeService={moreSvc}
            onServiceChange={setMoreSvc}
            hideTabs
          />
        </div>
      )}

      {tab === "alerts" && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setTab("home")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </button>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold">School Notices &amp; Circulars</h2>
              <p className="text-xs text-muted-foreground">
                Ordered by priority: High &rarr; Medium &rarr; Low
              </p>
            </div>
            <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-primary">
              {visibleNotices.length} {visibleNotices.length === 1 ? "Notice" : "Notices"}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter notices by priority">
            {(["All", "High", "Medium", "Low"] as const).map((tier) => {
              const count =
                tier === "All"
                  ? prioritizedNotices.length
                  : prioritizedNotices.filter((n) => n.priority === tier).length;
              const selected = noticeFilter === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setNoticeFilter(tier)}
                  className={cn(
                    "min-h-9 rounded-full border px-3 text-xs font-bold transition",
                    selected
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-surface text-foreground hover:bg-muted",
                  )}
                >
                  {tier === "All" ? "All" : `${tier} Priority`} ({count})
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {visibleNotices.map((n) => {
              const meta = NOTICE_PRIORITY_BADGE[n.priority];
              return (
                <div
                  key={n.id}
                  className={cn(
                    "rounded-2xl border border-border bg-surface p-4 space-y-2 shadow-2xs",
                    meta.border,
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold",
                          meta.badge,
                        )}
                      >
                        {meta.label}
                      </span>
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                        {n.category}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">{n.date}</span>
                  </div>
                  <h3 className="font-display text-base font-bold">{n.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{n.body}</p>
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Audience: {n.audience}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "notifications" && (
        <StudentNotificationsView
          onBackHome={() => setTab("home")}
          onNavigateTarget={handleNotificationTarget}
        />
      )}

      {tab === "analytics" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setTab("home")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
            </button>
            <h2 className="font-display text-base font-bold">Student Analytics</h2>
          </div>
          <StudentAnalyticsView
            student={activeChild}
            onOpenQuiz={() => openMore("quiz")}
            onOpenDoubts={() => openMore("doubts")}
            onOpenReports={() => setTab("results")}
          />
        </div>
      )}

      {tab === "chat" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setTab("home")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
            </button>
            <h2 className="font-display text-base font-bold">Parent Chat</h2>
          </div>
          <StudentParentChatView student={activeChild} />
        </div>
      )}

      {tab === "behavior" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setTab("home")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
            </button>
            <h2 className="font-display text-base font-bold">Behaviour Logs</h2>
          </div>
          <StudentBehaviorView student={activeChild} />
        </div>
      )}

      {tab === "profile" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setTab("home")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
            </button>
            <h2 className="font-display text-base font-bold">
              {profileSub === "profile" ? "Student Profile" : "Settings"}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Profile and settings"
            className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-white p-1.5 shadow-sm"
          >
            <button
              type="button"
              role="tab"
              aria-selected={profileSub === "profile"}
              onClick={() => setProfileSub("profile")}
              className={cn(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition",
                profileSub === "profile"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-foreground/75 hover:bg-muted",
              )}
            >
              <UserRound className="h-4 w-4 shrink-0" />
              <span>My Profile</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={profileSub === "settings"}
              onClick={() => setProfileSub("settings")}
              className={cn(
                "flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition",
                profileSub === "settings"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-foreground/75 hover:bg-muted",
              )}
            >
              <Settings className="h-4 w-4 shrink-0" />
              <span>Settings</span>
            </button>
          </div>

          {profileSub === "profile" ? (
            <StudentProfileView
              student={activeChild}
              onOpenIdCard={() => openMore("idcard")}
              onOpenFees={() => setTab("fees")}
            />
          ) : (
            <StudentSettingsView />
          )}
        </div>
      )}
    </AppShell>
  );
}
