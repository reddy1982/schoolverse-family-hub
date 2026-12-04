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
  Paperclip,
  Sparkles,
  Upload,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell, type NavItem } from "@/components/AppShell";
import { ServiceIconGrid, type ServiceIconItem } from "@/components/ServiceIconGrid";
import { StudentAttendanceView, StudentBusView, StudentFeesView } from "@/components/StudentViews";
import { StudentMoreServices } from "@/components/StudentMoreServices";
import { TimetableView } from "@/components/TimetableView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  { id: "diary", label: "Diary", icon: BookOpen },
  { id: "results", label: "Results", icon: Award },
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "alerts", label: "Services", icon: Bell },
  { id: "timetable", label: "Timetable", icon: CalendarDays },
  { id: "bus", label: "Live Bus", icon: Bus },
  { id: "fees", label: "Fees", icon: CreditCard },
  { id: "idcard", label: "Digital QR ID", icon: IdCard },
  { id: "leave", label: "Leave Request", icon: CalendarCheck },
  { id: "library", label: "Notes & Library", icon: BookMarked },
  { id: "doubts", label: "Doubt Desk", icon: MessageCircleQuestion },
  { id: "quiz", label: "Practice Quiz", icon: Sparkles },
  { id: "hallticket", label: "Hall Tickets", icon: FileCheck2 },
  { id: "notices", label: "Notice Board", icon: Bell },
  { id: "feedback", label: "Feedback & Help", icon: HelpCircle },
];

function StudentPortal() {
  const {
    school,
    session,
    students,
    setActiveChild,
    homework,
    toggleHomework,
    assignmentSubmissions,
    submitAssignmentWork,
    results,
    faMarks,
    timetable,
    notices,
  } = useErp();

  const [tab, setTab] = useState("home");
  const [uploadNotes, setUploadNotes] = useState<Record<string, string>>({});
  const [uploadFiles, setUploadFiles] = useState<Record<string, string>>({});
  const [uploadFileData, setUploadFileData] = useState<
    Record<string, { url: string; mimeType: string }>
  >({});

  const siblings = students.filter((s) => s.parentName === "Rao K. (Father)");
  const activeChild =
    siblings.find((s) => s.id === session?.activeChildId) ?? siblings[0] ?? students[0]!;
  const childHomework = homework.filter((h) => h.className === activeChild.className);
  const pendingHw = childHomework.filter((h) => !h.completed).length;
  const childResult = results.find((r) => r.studentId === activeChild.id) ?? results[0]!;
  const childFaMarks = faMarks.filter((m) => m.studentId === activeChild.id);
  const totalMarks = childResult.subjects.reduce((sum, s) => sum + s.marks, 0);
  const maxMarks = childResult.subjects.reduce((sum, s) => sum + s.maxMarks, 0);
  const pct = maxMarks > 0 ? ((totalMarks / maxMarks) * 100).toFixed(1) : "0.0";

  const homeServices: ServiceIconItem[] = [
    { id: "att", label: "AM/PM Attendance", icon: CalendarCheck, tone: "mint", onClick: () => setTab("attendance") },
    { id: "bus", label: "Live Bus GPS", icon: Bus, tone: "sky", onClick: () => setTab("bus") },
    { id: "fees", label: "Fees & Receipts", icon: CreditCard, tone: "peach", onClick: () => setTab("fees") },
    { id: "diary", label: "Homework Diary", icon: BookOpen, tone: "lavender", onClick: () => setTab("diary") },
    { id: "results", label: "Report Cards", icon: Award, tone: "mint", onClick: () => setTab("results") },
    { id: "tt", label: "Timetable", icon: CalendarDays, tone: "sky", onClick: () => setTab("timetable") },
    { id: "id", label: "Digital QR ID", icon: IdCard, tone: "lavender", onClick: () => setTab("idcard") },
    { id: "leave", label: "Leave Request", icon: CalendarCheck, tone: "peach", onClick: () => setTab("leave") },
    { id: "lib", label: "Notes & Library", icon: BookMarked, tone: "mint", onClick: () => setTab("library") },
    { id: "doubt", label: "Doubt Desk", icon: MessageCircleQuestion, tone: "sky", onClick: () => setTab("doubts") },
    { id: "quiz", label: "Practice Quiz", icon: Sparkles, tone: "lavender", onClick: () => setTab("quiz") },
    { id: "hall", label: "Hall Tickets", icon: FileCheck2, tone: "peach", onClick: () => setTab("hallticket") },
    { id: "notices", label: "Notice Board", icon: Bell, tone: "sky", onClick: () => setTab("notices") },
    { id: "siblings", label: "Sibling Switcher", icon: Users, tone: "mint", onClick: () => toast.info("Use the top-right sibling toggle to switch children") },
    { id: "receipts", label: "Online Receipts", icon: Download, tone: "lavender", onClick: () => setTab("fees") },
    { id: "feedback", label: "Feedback & Help", icon: HelpCircle, tone: "peach", onClick: () => setTab("feedback") },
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
              onClick={() => setTab("attendance")}
              className="rounded-2xl bg-kpi-mint p-4 text-left transition-transform hover:scale-[1.01]"
            >
              <p className="text-xs font-semibold text-muted-foreground">Attendance (AM/PM)</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-status-present">{activeChild.attendancePct}%</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">View AM & PM log →</p>
            </button>

            <button
              type="button"
              onClick={() => setTab("fees")}
              className="rounded-2xl bg-kpi-peach p-4 text-left transition-transform hover:scale-[1.01]"
            >
              <p className="text-xs font-semibold text-muted-foreground">Pending Fees</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{formatINR(activeChild.feePending)}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Pay & receipts →</p>
            </button>

            <button
              type="button"
              onClick={() => setTab("diary")}
              className="rounded-2xl bg-kpi-lavender p-4 text-left transition-transform hover:scale-[1.01]"
            >
              <p className="text-xs font-semibold text-muted-foreground">Homework Diary</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">{pendingHw} Pending</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Open diary →</p>
            </button>

            <button
              type="button"
              onClick={() => setTab("bus")}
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

      {tab === "diary" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Homework & Assignments — {activeChild.className}</h2>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {childHomework.map((hw) => {
              const sub = assignmentSubmissions.find(
                (s) => s.assignmentId === hw.id && s.studentId === activeChild.id,
              );
              return (
                <div key={hw.id} className="rounded-2xl border border-border bg-surface p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-kpi-lavender px-2.5 py-0.5 text-xs font-semibold text-primary">
                      {hw.subject}
                    </span>
                    <span className={cn("text-xs font-semibold", hw.completed ? "text-status-present" : "text-status-absent")}>
                      {hw.completed ? "Completed" : `Due ${hw.dueDate}`}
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
              );
            })}
          </div>
        </div>
      )}

      {tab === "results" && (
        <div className="space-y-4">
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

          {childFaMarks.length > 0 && (
            <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
              <h4 className="font-display text-base font-bold">Formative Assessments (Term I / II • FA 1 – FA 4)</h4>
              <div className="divide-y divide-border rounded-xl border border-border">
                {childFaMarks.map((m) => (
                  <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
                    <div>
                      <p className="font-semibold">{m.subject}</p>
                      <p className="text-xs text-muted-foreground">{m.term} • {m.fa}</p>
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

      {tab === "attendance" && <StudentAttendanceView student={activeChild} />}

      {tab === "timetable" && <TimetableView fixedClass={activeChild.className} />}

      {tab === "bus" && <StudentBusView student={activeChild} />}

      {tab === "fees" && <StudentFeesView student={activeChild} />}

      {tab === "idcard" && <StudentMoreServices student={activeChild} activeService="idcard" hideNav />}

      {tab === "leave" && <StudentMoreServices student={activeChild} activeService="leave" hideNav />}

      {tab === "library" && <StudentMoreServices student={activeChild} activeService="library" hideNav />}

      {tab === "doubts" && <StudentMoreServices student={activeChild} activeService="doubts" hideNav />}

      {tab === "quiz" && <StudentMoreServices student={activeChild} activeService="quiz" hideNav />}

      {tab === "hallticket" && <StudentMoreServices student={activeChild} activeService="hallticket" hideNav />}

      {tab === "feedback" && <StudentMoreServices student={activeChild} activeService="feedback" hideNav />}

      {tab === "notices" && (
        <div className="space-y-3">
          <div>
            <h2 className="font-display text-lg font-bold">School Notice Board &amp; Circulars</h2>
            <p className="text-xs text-muted-foreground">
              Showing general parent circulars and notices specific to {activeChild.className}.
            </p>
          </div>
          {notices
            .filter((n) => {
              if (n.className) return n.className === activeChild.className;
              return n.audience === "All" || n.audience === "Parents";
            })
            .map((n) => (
              <div key={n.id} className="rounded-2xl border border-border bg-surface p-4 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                      {n.category}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        n.className
                          ? "bg-kpi-mint text-status-present"
                          : "bg-kpi-sky text-primary",
                      )}
                    >
                      {n.className ? `${n.className} Class Notice` : "School Admin"}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">{n.date}</span>
                </div>
                <h3 className="font-display text-base font-bold">{n.title}</h3>
                <p className="text-sm text-muted-foreground">{n.body}</p>
                {n.publishedBy && (
                  <p className="text-[11px] text-muted-foreground">Published by {n.publishedBy}</p>
                )}
              </div>
            ))}
        </div>
      )}

      {tab === "alerts" && (
        <ServiceIconGrid
          title="All Student & Parent Services"
          subtitle="Tap any module to open it separately"
          items={homeServices}
        />
      )}
    </AppShell>
  );
}
