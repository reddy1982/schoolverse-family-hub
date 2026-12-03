import { useState, type FormEvent } from "react";
import {
  BookMarked,
  FileCheck2,
  Globe,
  Package,
  Palette,
  ReceiptText,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { formatINR } from "@/lib/erp-seed";
import {
  AUDIT_LOGS,
  INITIAL_EXPENSES,
  INITIAL_INVENTORY,
  type ExpenseEntry,
} from "@/lib/erp-services-data";
import { useErp } from "@/lib/erp-store";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { cn } from "@/lib/utils";

export type AdminServiceId = "branding" | "academic" | "payroll" | "expenses" | "library" | "inventory" | "tc" | "cms" | "audit";

export function AdminMoreServices({
  activeService = "branding",
  onServiceChange,
}: {
  activeService?: AdminServiceId;
  onServiceChange?: (id: AdminServiceId) => void;
}) {
  const {
    school,
    students,
    leaves,
    updateLeaveStatus,
    libraryBooks,
    reviewLibraryBookRequest,
    librarianUpdateBook,
  } = useErp();
  const pendingLibraryReviews = libraryBooks.filter((b) => Boolean(b.pendingAction));
  const sortedLibraryBooks = [...libraryBooks].sort(
    (a, b) => Number(Boolean(b.pendingAction)) - Number(Boolean(a.pendingAction)),
  );
  const [localActive, setLocalActive] = useState<AdminServiceId>(activeService);
  const active = onServiceChange ? activeService : localActive;
  const setActive = (id: AdminServiceId) => {
    setLocalActive(id);
    onServiceChange?.(id);
  };
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(INITIAL_EXPENSES);
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [expTitle, setExpTitle] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [cmsHero, setCmsHero] = useState(`Welcome to ${school.name} — Admissions Open 2026–27`);
  const [tcStudent, setTcStudent] = useState(students[0]?.name ?? "Aditya Rao");

  const services: { id: AdminServiceId; label: string; icon: typeof Palette }[] = [
    { id: "branding", label: "White-Label", icon: Palette },
    { id: "academic", label: "Academic Setup", icon: BookMarked },
    { id: "payroll", label: "HR & Payroll", icon: Wallet },
    { id: "expenses", label: "Accounts & Dues", icon: ReceiptText },
    {
      id: "library",
      label: pendingLibraryReviews.length > 0 ? `Librarian (${pendingLibraryReviews.length})` : "Librarian Desk",
      icon: BookMarked,
    },
    { id: "inventory", label: "Inventory", icon: Package },
    { id: "tc", label: "TC & Hall Tickets", icon: FileCheck2 },
    { id: "cms", label: "Website CMS", icon: Globe },
    { id: "audit", label: "Audit & Backup", icon: ShieldAlert },
  ];

  const handleAddExpense = (e: FormEvent) => {
    e.preventDefault();
    const amt = Number(expAmount);
    if (!expTitle.trim() || Number.isNaN(amt) || amt <= 0) return;
    setExpenses((p) => [{ id: `exp-${Date.now()}`, title: expTitle.trim(), category: "Utilities", amount: amt, date: "02 Dec 2026", type: "Expense" }, ...p]);
    setExpTitle("");
    setExpAmount("");
    toast.success("Expense recorded in ledger");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {services.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(s.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors",
                active === s.id ? "bg-primary text-primary-foreground" : "border border-border bg-surface text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5" /> {s.label}
            </button>
          );
        })}
      </div>

      {active === "branding" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
          <h3 className="font-display text-base font-bold">Tenant White-Label Configuration</h3>
          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            <div className="rounded-xl bg-secondary/60 p-3"><p className="text-xs text-muted-foreground">School Name</p><p className="font-bold">{school.name}</p></div>
            <div className="rounded-xl bg-secondary/60 p-3"><p className="text-xs text-muted-foreground">School Code & Subdomain</p><p className="font-bold">{school.code} • {school.shortName.toLowerCase()}.merlinflow.com</p></div>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["merlin", "oakridge", "sunrise"] as const).map((t) => (
              <Button
                key={t}
                size="sm"
                variant="outline"
                onClick={() => {
                  document.documentElement.setAttribute("data-school-theme", t);
                  toast.success(`Live theme switched to ${t}`);
                }}
              >
                Preview {t} theme
              </Button>
            ))}
          </div>
        </div>
      )}

      {active === "academic" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-bold">Academic Year, Classes & Promotion Setup</h3>
            <Button size="sm" onClick={() => toast.success("Grade promotion rules saved for AY 2026–27")}>
              Save Promotion Rules
            </Button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3 text-sm">
            <div className="rounded-xl bg-kpi-sky p-3"><p className="text-xs text-muted-foreground">Grades Active</p><p className="font-bold">Nursery – Class X</p></div>
            <div className="rounded-xl bg-kpi-mint p-3"><p className="text-xs text-muted-foreground">Total Sections</p><p className="font-bold">34 Sections (A, B, C)</p></div>
            <div className="rounded-xl bg-kpi-lavender p-3"><p className="text-xs text-muted-foreground">Passing Criteria</p><p className="font-bold">35% + 75% Attendance</p></div>
          </div>
        </div>
      )}

      {active === "payroll" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2">
            <h3 className="font-display text-base font-bold">Monthly Payroll Summary</h3>
            <p className="font-display text-2xl font-bold text-primary">₹18,60,000</p>
            <p className="text-xs text-muted-foreground">186 Staff • Nov 2026 Salary Disbursed</p>
            <Button size="sm" onClick={() => toast.success("All 186 payslips generated & emailed")}>Generate Monthly Payslips</Button>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
            <h3 className="font-display text-base font-bold">Staff & Student Leave Approvals</h3>
            {leaves.map((l) => (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3 text-sm">
                <div className="space-y-0.5">
                  <p className="font-semibold">{l.applicant} ({l.role})</p>
                  <p className="text-xs text-muted-foreground">
                    {l.type} • Start: {l.fromDate} • Return: {l.returnDate}
                  </p>
                  <p className="text-xs text-muted-foreground">{l.reason}</p>
                  {l.proofName && (
                    <span className="inline-block rounded bg-secondary px-2 py-0.5 text-[11px] font-medium text-primary">
                      Proof: {l.proofName}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {l.status === "Pending" ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          updateLeaveStatus(l.id, "Rejected");
                          toast.info(`Rejected leave for ${l.applicant}`);
                        }}
                      >
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          updateLeaveStatus(l.id, "Approved");
                          toast.success(`Approved leave for ${l.applicant}`);
                        }}
                      >
                        Approve
                      </Button>
                    </>
                  ) : (
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-bold",
                        l.status === "Approved"
                          ? "bg-kpi-mint text-status-present"
                          : "bg-destructive/10 text-status-absent",
                      )}
                    >
                      {l.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "expenses" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <form onSubmit={handleAddExpense} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h3 className="font-display text-base font-bold">Record Daily Expense</h3>
            <Input aria-label="Expense description" value={expTitle} onChange={(e) => setExpTitle(e.target.value)} placeholder="Expense description" required />
            <Input aria-label="Expense amount in rupees" type="number" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} placeholder="Amount (₹)" required />
            <Button type="submit" className="w-full rounded-xl">Add to Accounts Ledger</Button>
          </form>
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold">Expense Ledger & Dues</h3>
              <Button size="sm" variant="outline" onClick={() => toast.success("WhatsApp fee reminders queued for pending dues")}>Remind Defaulters</Button>
            </div>
            {expenses.map((e) => (
              <div key={e.id} className="flex justify-between rounded-xl border border-border p-3 text-sm">
                <div><p className="font-semibold">{e.title}</p><p className="text-xs text-muted-foreground">{e.category} • {e.date}</p></div>
                <span className="font-bold text-destructive">{formatINR(e.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "library" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold">Librarian Desk &amp; Book Approvals</h3>
              <p className="text-xs text-muted-foreground">
                Review and accept student book take and return submissions
              </p>
            </div>
            {pendingLibraryReviews.length > 0 && (
              <span className="rounded-full bg-kpi-sky px-3 py-1 text-xs font-bold text-primary">
                {pendingLibraryReviews.length} Under Review
              </span>
            )}
          </div>
          {sortedLibraryBooks.map((b) => (
            <div
              key={b.id}
              className={cn(
                "flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3.5 text-sm",
                b.pendingAction ? "border-primary/40 bg-kpi-sky/25" : "border-border",
              )}
            >
              <div className="space-y-0.5">
                <p className="font-semibold">{b.title}</p>
                <p className="text-xs text-muted-foreground">
                  ISBN {b.isbn} • {b.issuedTo ? `Issued to ${b.issuedTo} (Due ${b.dueDate})` : "In Shelf"}
                </p>
                {b.pendingAction && (
                  <p className="text-xs font-semibold text-primary">
                    {b.pendingAction === "take"
                      ? `Request: Take Book by ${b.requestedBy} (Due ${b.requestedDueDate})`
                      : `Request: Book Submitted by ${b.requestedBy}`}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {b.pendingAction ? (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        reviewLibraryBookRequest(b.id, "reject");
                        toast.info(`Rejected ${b.pendingAction} request for "${b.title}"`);
                      }}
                    >
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        const actionLabel = b.pendingAction === "take" ? "Take approved" : "Return accepted";
                        reviewLibraryBookRequest(b.id, "accept");
                        toast.success(`${actionLabel}: "${b.title}"`);
                      }}
                    >
                      {b.pendingAction === "take" ? "Accept Take" : "Accept Return"}
                    </Button>
                  </>
                ) : (
                  <>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-bold",
                        b.fine > 0
                          ? "bg-destructive/10 text-destructive"
                          : b.status === "Issued"
                            ? "bg-kpi-peach text-status-leave"
                            : "bg-kpi-mint text-status-present",
                      )}
                    >
                      {b.fine > 0 ? `Fine ₹${b.fine}` : b.status === "Issued" ? "Taken" : "Available"}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (b.status === "Issued") {
                          librarianUpdateBook(b.id, { status: "Available", fine: 0 });
                          toast.success(`Marked "${b.title}" as Returned`);
                        } else {
                          librarianUpdateBook(b.id, {
                            status: "Issued",
                            issuedTo: "Aditya Rao",
                            dueDate: "18 Dec 2026",
                            fine: 0,
                          });
                          toast.success(`Issued "${b.title}" to Aditya Rao`);
                        }
                      }}
                    >
                      {b.status === "Issued" ? "Mark Returned" : "Issue Book"}
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {active === "inventory" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
          <h3 className="font-display text-base font-bold">Campus Inventory & Assets</h3>
          {inventory.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3 text-sm">
              <div><p className="font-semibold">{item.name}</p><p className="text-xs text-muted-foreground">{item.category}</p></div>
              <div className="flex items-center gap-2">
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", item.stock < item.minStock ? "bg-destructive/10 text-destructive" : "bg-kpi-mint text-status-present")}>
                  {item.stock} {item.unit} {item.stock < item.minStock ? "(Low)" : ""}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setInventory((prev) => prev.map((x) => (x.id === item.id ? { ...x, stock: x.stock + 10 } : x)));
                    toast.success(`Restocked +10 ${item.unit} of ${item.name}`);
                  }}
                >
                  +10 Restock
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {active === "tc" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-3 max-w-lg">
          <h3 className="font-display text-base font-bold">Transfer Certificate (TC) & Hall Tickets</h3>
          <select aria-label="Select student for Transfer Certificate" value={tcStudent} onChange={(e) => setTcStudent(e.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
            {students.map((s) => <option key={s.id} value={s.name}>{s.name} ({s.className})</option>)}
          </select>
          <div className="flex gap-2">
            <Button onClick={() => { toast.success(`Transfer Certificate generated for ${tcStudent}`); window.print(); }}>Generate TC PDF</Button>
            <Button variant="outline" onClick={() => toast.success("Batch Hall Tickets exported for Class X")}>Batch Hall Tickets</Button>
          </div>
        </div>
      )}

      {active === "cms" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-3 max-w-xl">
          <h3 className="font-display text-base font-bold">Public School Website CMS</h3>
          <Input aria-label="Public website headline" value={cmsHero} onChange={(e) => setCmsHero(e.target.value)} />
          <Button onClick={() => toast.success("Public school website updated!")}>Publish Website Changes</Button>
        </div>
      )}

      {active === "audit" && (
        <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Security Audit Logs & Daily Backups</h3>
            <Button size="sm" variant="outline" onClick={() => toast.success("Encrypted database backup snapshot triggered")}>Backup Now</Button>
          </div>
          {AUDIT_LOGS.map((log) => (
            <div key={log.id} className="flex justify-between rounded-xl border border-border p-3 text-xs">
              <div><p className="font-semibold text-sm">{log.action}</p><p className="text-muted-foreground">{log.actor} • IP {log.ip}</p></div>
              <span className="text-muted-foreground">{log.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}