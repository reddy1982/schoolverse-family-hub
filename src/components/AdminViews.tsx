import { useState, type FormEvent } from "react";
import { Bus, CreditCard, Megaphone, Plus, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { FEE_STRUCTURE, formatINR } from "@/lib/erp-seed";
import { useErp } from "@/lib/erp-store";
import type { FeeReceipt, NoticeItem, RolePermission } from "@/lib/erp-types";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";

export function AdminFeesView() {
  const { students, receipts, payFee } = useErp();
  const [selectedStudent, setSelectedStudent] = useState(students[0]?.id ?? "stu-1");
  const [amount, setAmount] = useState("5000");
  const [mode, setMode] = useState<FeeReceipt["mode"]>("UPI");

  const handleCollect = (e: FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (Number.isNaN(num) || num <= 0) {
      toast.error("Enter a valid fee amount");
      return;
    }
    const rec = payFee(selectedStudent, num, mode);
    toast.success(`Collected ${formatINR(num)} • Receipt #${rec.receiptNo}`);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <h3 className="font-display text-base font-bold flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-primary" /> Fee Structure (Class I – X)
        </h3>
        <div className="divide-y divide-border">
          {FEE_STRUCTURE.map((f) => (
            <div key={f.label} className="flex justify-between py-2 text-sm">
              <span className="text-muted-foreground">{f.label}</span>
              <span className="font-semibold">{formatINR(f.amount)}</span>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleCollect} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <h3 className="font-display text-base font-bold">Collect Fee & Issue Receipt</h3>
        <div className="space-y-1">
          <Label htmlFor="fee-stu">Student</Label>
          <select
            id="fee-stu"
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.className}) — Pending {formatINR(s.feePending)}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor="fee-amt">Amount (₹)</Label>
            <Input id="fee-amt" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="fee-mode">Mode</Label>
            <select
              id="fee-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as FeeReceipt["mode"])}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Net Banking">Net Banking</option>
            </select>
          </div>
        </div>
        <Button type="submit" className="w-full rounded-xl">Collect Payment ({receipts.length} receipts issued)</Button>
      </form>
    </div>
  );
}

export function AdminTransportView() {
  const { busRoutes } = useErp();

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
      <h3 className="font-display text-base font-bold flex items-center gap-2">
        <Bus className="h-4 w-4 text-primary" /> Bus & Transport Fleet ({busRoutes.length} Active Routes)
      </h3>
      <div className="grid gap-3 md:grid-cols-2">
        {busRoutes.map((route) => (
          <div key={route.id} className="rounded-xl border border-border p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="font-display text-sm font-bold">{route.routeNo} • {route.vehicleNo}</p>
              <span className="rounded-full bg-kpi-mint px-2.5 py-0.5 text-[11px] font-bold text-status-present">
                {route.studentsCount} Students
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{route.name}</p>
            <p className="text-xs">Driver: <span className="font-semibold">{route.driverName}</span> ({route.driverPhone})</p>
            <p className="text-xs text-primary font-medium">Current Stop: {route.currentStop} • ETA {route.etaMinutes}m</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCircularsPermissionsView() {
  const { notices, addNotice, permissions, togglePermission } = useErp();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<NoticeItem["audience"]>("All");

  const handlePublish = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    addNotice({
      title: title.trim(),
      body: body.trim(),
      audience,
      category: "Event",
      publishedBy: "School Administration",
      senderRole: "Admin",
      priority: "Normal",
    });
    setTitle("");
    setBody("");
    toast.success(`Circular broadcast to ${audience}`);
  };

  const permKeys: { key: keyof Omit<RolePermission, "role">; label: string }[] = [
    { key: "attendance", label: "Attendance" },
    { key: "fees", label: "Fees" },
    { key: "exams", label: "Exams" },
    { key: "transport", label: "Bus" },
    { key: "circulars", label: "Circulars" },
    { key: "admissions", label: "Admissions" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={handlePublish} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
          <h3 className="font-display text-base font-bold flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-primary" /> Broadcast Notification / Circular
          </h3>
          <div className="space-y-1">
            <Label htmlFor="not-title">Circular Title</Label>
            <Input id="not-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Winter Vacation Notice" required />
          </div>
          <div className="space-y-1">
            <Label htmlFor="not-body">Message</Label>
            <Input id="not-body" value={body} onChange={(e) => setBody(e.target.value)} placeholder="Short circular details..." required />
          </div>
          <div className="space-y-1">
            <Label htmlFor="not-aud">Audience</Label>
            <select
              id="not-aud"
              value={audience}
              onChange={(e) => setAudience(e.target.value as NoticeItem["audience"])}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="All">All (Parents & Faculty)</option>
              <option value="Parents">Parents & Students</option>
              <option value="Faculty">Faculty Only</option>
            </select>
          </div>
          <Button type="submit" className="w-full rounded-xl">
            <Plus className="mr-1.5 h-4 w-4" /> Send Circular
          </Button>
        </form>

        <div className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
          <h3 className="font-display text-base font-bold">Recent Circulars ({notices.length})</h3>
          {notices.slice(0, 4).map((n) => (
            <div key={n.id} className="rounded-xl border border-border p-3">
              <div className="flex justify-between text-xs font-semibold text-primary">
                <span>{n.audience}</span>
                <span className="text-muted-foreground">{n.date}</span>
              </div>
              <p className="text-sm font-semibold">{n.title}</p>
              <p className="text-xs text-muted-foreground">{n.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 space-y-3 overflow-x-auto">
        <h3 className="font-display text-base font-bold flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" /> Role Permissions Matrix
        </h3>
        <table className="w-full min-w-[540px] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs text-muted-foreground">
              <th className="py-2 pr-4 font-semibold">Role</th>
              {permKeys.map((p) => (
                <th key={p.key} className="py-2 px-2 text-center font-semibold">{p.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {permissions.map((row) => (
              <tr key={row.role}>
                <td className="py-3 pr-4 font-semibold">{row.role}</td>
                {permKeys.map((p) => (
                  <td key={p.key} className="py-3 px-2 text-center">
                    <Switch
                      checked={row[p.key]}
                      aria-label={`${row.role} ${p.label}`}
                      onCheckedChange={() => {
                        togglePermission(row.role, p.key);
                        toast.info(`Updated ${p.label} permission for ${row.role}`);
                      }}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}