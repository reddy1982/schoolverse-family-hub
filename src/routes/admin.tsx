import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Bell,
  BookMarked,
  BookOpen,
  CreditCard,
  FileCheck2,
  Globe,
  Home,
  Package,
  Palette,
  Plus,
  ReceiptText,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { AdminCircularsPermissionsView, AdminFinanceTransportView } from "@/components/AdminViews";
import { AdminMoreServices, type AdminServiceId } from "@/components/AdminMoreServices";
import { AppShell, type NavItem } from "@/components/AppShell";
import { AttendanceRing } from "@/components/AttendanceRing";
import { ServiceIconGrid, type ServiceIconItem } from "@/components/ServiceIconGrid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatINR } from "@/lib/erp-seed";
import { useErp } from "@/lib/erp-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "School Admin Portal – MERLINFLOW ERP" },
      { name: "description", content: "Manage students, faculty, admissions, fees, attendance, exams, circulars, and role permissions." },
      { property: "og:title", content: "School Admin Portal – MERLINFLOW ERP" },
      { property: "og:description", content: "Responsive Web & Mobile School Admin ERP." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPortal,
});

const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Dashboard", icon: Home },
  { id: "people", label: "People", icon: Users },
  { id: "academics", label: "Att. & Exams", icon: BookOpen },
  { id: "finance", label: "Fees", icon: CreditCard },
  { id: "alerts", label: "All Services", icon: Bell },
];

function AdminPortal() {
  const { school, students, staff, admissions, results, libraryBooks, addStudent, addAdmission, advanceAdmissionStage } = useErp();
  const [tab, setTab] = useState("home");
  const [peopleSub, setPeopleSub] = useState<"students" | "staff" | "admissions">("students");
  const [moreSvc, setMoreSvc] = useState<AdminServiceId>("branding");
  const openMore = (svc: AdminServiceId) => { setMoreSvc(svc); setTab("alerts"); };
  const [query, setQuery] = useState("");
  const [newStuName, setNewStuName] = useState("");
  const [newStuClass, setNewStuClass] = useState("Class X - A");
  const [newEnqName, setNewEnqName] = useState("");
  const [newEnqParent, setNewEnqParent] = useState("");

  const pendingLibReviews = libraryBooks.filter((b) => Boolean(b.pendingAction)).length;
  const totalCollected = students.reduce((s, x) => s + x.feePaid, 0);
  const totalPending = students.reduce((s, x) => s + x.feePending, 0);
  const filteredStudents = students.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()) || s.admissionNo.toLowerCase().includes(query.toLowerCase()));
  const filteredStaff = staff.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()) || s.subject.toLowerCase().includes(query.toLowerCase()));

  const adminServices: ServiceIconItem[] = [
    { id: "stu", label: "Students", icon: Users, tone: "mint", onClick: () => { setTab("people"); setPeopleSub("students"); } },
    { id: "stf", label: "Faculty & HR", icon: Wallet, tone: "peach", onClick: () => { setTab("people"); setPeopleSub("staff"); } },
    { id: "adm", label: "Admissions", icon: UserPlus, tone: "sky", onClick: () => { setTab("people"); setPeopleSub("admissions"); } },
    { id: "fee", label: "Fees & Dues", icon: CreditCard, tone: "lavender", onClick: () => setTab("finance") },
    { id: "att", label: "Attendance", icon: BookOpen, tone: "sky", onClick: () => setTab("academics") },
    { id: "brand", label: "White-Label", icon: Palette, tone: "lavender", onClick: () => openMore("branding") },
    { id: "exp", label: "Accounts", icon: ReceiptText, tone: "peach", onClick: () => openMore("expenses") },
    {
      id: "lib",
      label: pendingLibReviews > 0 ? `Librarian (${pendingLibReviews})` : "Librarian Desk",
      icon: BookMarked,
      tone: "mint",
      onClick: () => openMore("library"),
    },
    { id: "inv", label: "Inventory", icon: Package, tone: "sky", onClick: () => openMore("inventory") },
    { id: "tc", label: "TC & Hall Tickets", icon: FileCheck2, tone: "lavender", onClick: () => openMore("tc") },
    { id: "cms", label: "Website CMS", icon: Globe, tone: "peach", onClick: () => openMore("cms") },
    { id: "acad", label: "Academic Setup", icon: BookOpen, tone: "mint", onClick: () => openMore("academic") },
    { id: "circ", label: "Circulars", icon: Bell, tone: "sky", onClick: () => setTab("alerts") },
    { id: "payroll", label: "Payroll & Leaves", icon: Wallet, tone: "lavender", onClick: () => openMore("payroll") },
    { id: "audit", label: "Audit & Backup", icon: ShieldCheck, tone: "peach", onClick: () => openMore("audit") },
  ];

  const handleAddStudent = (e: FormEvent) => {
    e.preventDefault();
    if (!newStuName.trim()) return;
    addStudent({
      admissionNo: `A${1030 + students.length}`,
      name: newStuName.trim(),
      className: newStuClass,
      rollNo: students.length + 1,
      parentName: "Parent Guardian",
      parentPhone: "+91 98000 12345",
      bloodGroup: "O+",
      busRouteId: "bus-1",
      feePending: 50000,
    });
    setNewStuName("");
    toast.success("New student enrolled!");
  };

  const handleAddEnquiry = (e: FormEvent) => {
    e.preventDefault();
    if (!newEnqName.trim() || !newEnqParent.trim()) return;
    addAdmission({
      studentName: newEnqName.trim(),
      applyingClass: "Class IV",
      parentName: newEnqParent.trim(),
      phone: "+91 98765 00112",
    });
    setNewEnqName("");
    setNewEnqParent("");
    toast.success("Admission enquiry added!");
  };

  return (
    <AppShell
      portalLabel="Admin Portal"
      navItems={NAV_ITEMS}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === "home" && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-primary p-5 text-primary-foreground">
            <p className="text-xs font-medium text-brand-gold">Academic Year {school.academicYear} • {school.code}</p>
            <h2 className="mt-0.5 font-display text-2xl font-bold">School Admin</h2>
            <p className="text-xs text-primary-foreground/80">Manage students, faculty, admissions, fees, and circulars in one place.</p>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <button type="button" onClick={() => { setTab("people"); setPeopleSub("students"); }} className="rounded-2xl bg-kpi-mint p-4 text-left">
              <p className="text-xs font-semibold text-muted-foreground">Students</p>
              <p className="mt-1 font-display text-2xl font-extrabold">{students.length}</p>
              <p className="text-[11px] text-muted-foreground">Classes I – X</p>
            </button>
            <button type="button" onClick={() => { setTab("people"); setPeopleSub("staff"); }} className="rounded-2xl bg-kpi-peach p-4 text-left">
              <p className="text-xs font-semibold text-muted-foreground">Faculty & Staff</p>
              <p className="mt-1 font-display text-2xl font-extrabold">{staff.length}</p>
              <p className="text-[11px] text-muted-foreground">Active payroll</p>
            </button>
            <button type="button" onClick={() => setTab("finance")} className="rounded-2xl bg-kpi-lavender p-4 text-left">
              <p className="text-xs font-semibold text-muted-foreground">Fee Collected</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-status-present">{formatINR(totalCollected)}</p>
              <p className="text-[11px] text-muted-foreground">View receipts →</p>
            </button>
            <button type="button" onClick={() => setTab("finance")} className="rounded-2xl bg-kpi-sky p-4 text-left">
              <p className="text-xs font-semibold text-muted-foreground">Pending Fees</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-status-absent">{formatINR(totalPending)}</p>
              <p className="text-[11px] text-muted-foreground">Collect now →</p>
            </button>
          </div>

          <ServiceIconGrid title="All Admin Services" subtitle="Executive school operations at one tap" items={adminServices} />

          <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
            <div className="rounded-2xl border border-border bg-surface p-5">
              <AttendanceRing percentage={92} present={2226} absent={146} leave={48} subtitle="School-wide AM/PM" />
            </div>
            <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">Admissions Pipeline (2026–27)</h3>
                <button type="button" onClick={() => { setTab("people"); setPeopleSub("admissions"); }} className="text-xs font-semibold text-primary">
                  Manage
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {(["Enquiry", "Application", "Shortlisted", "Admitted"] as const).map((stage) => (
                  <div key={stage} className="rounded-xl bg-secondary/70 p-3 text-center">
                    <p className="font-display text-xl font-bold text-primary">
                      {admissions.filter((a) => a.stage === stage).length}
                    </p>
                    <p className="text-xs font-medium text-muted-foreground">{stage}</p>
                  </div>
                ))}
              </div>
              <div className="divide-y divide-border pt-1">
                {admissions.slice(0, 3).map((a) => (
                  <div key={a.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <p className="font-semibold">{a.studentName} • {a.applyingClass}</p>
                      <p className="text-xs text-muted-foreground">{a.parentName} • {a.phone}</p>
                    </div>
                    <span className="rounded-full bg-kpi-sky px-2.5 py-0.5 text-xs font-semibold text-primary">{a.stage}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "people" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {(["students", "staff", "admissions"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPeopleSub(s)}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-semibold capitalize",
                    peopleSub === s ? "bg-primary text-primary-foreground" : "bg-surface border border-border",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input aria-label="Search students or staff" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or ID..." className="pl-9" />
            </div>
          </div>

          {peopleSub === "students" && (
            <div className="space-y-4">
              <form onSubmit={handleAddStudent} className="flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-4">
                <Input aria-label="New student full name" value={newStuName} onChange={(e) => setNewStuName(e.target.value)} placeholder="New student full name" className="flex-1 min-w-[180px]" required />
                <Input aria-label="New student class" value={newStuClass} onChange={(e) => setNewStuClass(e.target.value)} placeholder="Class" className="w-36" />
                <Button type="submit"><UserPlus className="mr-1.5 h-4 w-4" /> Add Student</Button>
              </form>
              <div className="grid gap-3 md:grid-cols-2">
                {filteredStudents.map((s) => (
                  <div key={s.id} className="flex items-center justify-between rounded-2xl border border-border bg-surface p-4">
                    <div>
                      <p className="font-display text-sm font-bold">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.className} • Adm: {s.admissionNo} • {s.parentPhone}</p>
                    </div>
                    <span className="rounded-full bg-kpi-mint px-2.5 py-0.5 text-xs font-bold text-status-present">
                      {s.attendancePct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {peopleSub === "staff" && (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredStaff.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-2xl border border-border bg-surface p-4">
                  <div>
                    <p className="font-display text-sm font-bold">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.subject} • {m.empId} • {m.category}</p>
                  </div>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", m.status === "Present" ? "bg-kpi-mint text-status-present" : "bg-kpi-peach text-status-leave")}>
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {peopleSub === "admissions" && (
            <div className="space-y-4">
              <form onSubmit={handleAddEnquiry} className="flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-4">
                <Input aria-label="Applicant student name" value={newEnqName} onChange={(e) => setNewEnqName(e.target.value)} placeholder="Applicant student name" className="flex-1 min-w-[160px]" required />
                <Input aria-label="Applicant parent name" value={newEnqParent} onChange={(e) => setNewEnqParent(e.target.value)} placeholder="Parent name" className="flex-1 min-w-[160px]" required />
                <Button type="submit"><Plus className="mr-1.5 h-4 w-4" /> New Enquiry</Button>
              </form>
              <div className="grid gap-3 md:grid-cols-2">
                {admissions.map((a) => (
                  <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface p-4">
                    <div>
                      <p className="font-display text-sm font-bold">{a.studentName} ({a.applyingClass})</p>
                      <p className="text-xs text-muted-foreground">{a.parentName} • {a.phone}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-kpi-sky px-2.5 py-0.5 text-xs font-semibold text-primary">{a.stage}</span>
                      {a.stage !== "Admitted" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            advanceAdmissionStage(a.id);
                            toast.success(`Advanced ${a.studentName} to next admission stage`);
                          }}
                        >
                          Advance
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "academics" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <h3 className="mb-3 font-display text-base font-bold">School-Wide Attendance Overview</h3>
            <AttendanceRing percentage={92} present={2226} absent={146} leave={48} subtitle="Today AM & PM" />
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h3 className="font-display text-base font-bold">Examinations & Published Results</h3>
            {results.map((r) => {
              const stu = students.find((s) => s.id === r.studentId);
              const total = r.subjects.reduce((acc, s) => acc + s.marks, 0);
              const max = r.subjects.reduce((acc, s) => acc + s.maxMarks, 0);
              return (
                <div key={r.id} className="flex items-center justify-between rounded-xl border border-border p-3.5">
                  <div>
                    <p className="text-sm font-semibold">{stu?.name ?? r.studentId} • {r.term}</p>
                    <p className="text-xs text-muted-foreground">{stu?.className}</p>
                  </div>
                  <span className="rounded-full bg-kpi-mint px-3 py-1 text-xs font-bold text-status-present">
                    {total}/{max} (Published)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "finance" && <AdminFinanceTransportView />}
      {tab === "alerts" && (
        <div className="space-y-6">
          <AdminMoreServices activeService={moreSvc} onServiceChange={setMoreSvc} />
          <AdminCircularsPermissionsView />
        </div>
      )}
    </AppShell>
  );
}