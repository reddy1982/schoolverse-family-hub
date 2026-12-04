import { useState } from "react";
import {
  Bus,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileText,
  MapPin,
  Phone,
  Receipt,
} from "lucide-react";
import { toast } from "sonner";
import { FEE_STRUCTURE, formatINR, resolveTermFromDate } from "@/lib/erp-seed";
import { useErp } from "@/lib/erp-store";
import type { FeeReceipt, StudentProfile } from "@/lib/erp-types";
import { AttendanceRing } from "./AttendanceRing";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

export function StudentAttendanceView({ student }: { student: StudentProfile }) {
  const { attendance } = useErp();
  const records = attendance.filter((a) => a.studentId === student.id);
  const present = records.reduce((acc, r) => acc + (r.am === "present" ? 1 : 0) + (r.pm === "present" ? 1 : 0), 0);
  const absent = records.reduce((acc, r) => acc + (r.am === "absent" ? 1 : 0) + (r.pm === "absent" ? 1 : 0), 0);
  const leave = records.reduce((acc, r) => acc + (r.am === "leave" ? 1 : 0) + (r.pm === "leave" ? 1 : 0), 0);

  const badgeClass = (s: string) =>
    s === "present"
      ? "bg-kpi-mint text-status-present"
      : s === "absent"
        ? "bg-destructive/10 text-status-absent"
        : "bg-kpi-peach text-status-leave";

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="rounded-2xl border border-border bg-surface p-5">
        <AttendanceRing
          percentage={student.attendancePct}
          present={present}
          absent={absent}
          leave={leave}
          subtitle="AM & PM Sessions"
        />
      </div>
      <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold">Twice-Daily Attendance Log</h3>
          <span className="text-xs font-medium text-muted-foreground">Morning (AM) • Afternoon (PM)</span>
        </div>
        <div className="divide-y divide-border">
          {records.map((rec) => {
            const term = rec.term ?? resolveTermFromDate(rec.date);
            return (
              <div key={rec.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">{rec.date}</span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary">
                    {term}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", badgeClass(rec.am))}>
                    AM: {rec.am}
                  </span>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", badgeClass(rec.pm))}>
                    PM: {rec.pm}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function StudentBusView({ student }: { student: StudentProfile }) {
  const { busRoutes } = useErp();
  const route = busRoutes.find((r) => r.id === student.busRouteId) ?? busRoutes[0]!;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Bus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold">{route.routeNo} • {route.vehicleNo}</h3>
              <p className="text-xs text-muted-foreground">{route.name}</p>
            </div>
          </div>
          <span className="rounded-full bg-kpi-mint px-3 py-1 text-xs font-bold text-status-present">
            Live • {route.speedKmh} km/h
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl bg-secondary/70 p-3.5">
          <div>
            <p className="text-xs text-muted-foreground">Current Location</p>
            <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold">
              <MapPin className="h-3.5 w-3.5 text-primary" /> {route.currentStop}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Estimated Arrival</p>
            <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-status-present">
              <Clock className="h-3.5 w-3.5" /> {route.etaMinutes} mins away
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border p-3">
          <div>
            <p className="text-sm font-semibold">{route.driverName}</p>
            <p className="text-xs text-muted-foreground">Driver • Attendant: {route.attendantName}</p>
          </div>
          <a
            href={`tel:${route.driverPhone}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
          >
            <Phone className="h-3.5 w-3.5" /> Call
          </a>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <h3 className="font-display text-base font-bold">Live Stop Progress</h3>
        <ol className="space-y-3">
          {route.stops.map((stop) => (
            <li key={stop.name} className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "h-3 w-3 rounded-full",
                    stop.status === "passed"
                      ? "bg-status-present"
                      : stop.status === "current"
                        ? "bg-brand-gold ring-4 ring-brand-gold/30"
                        : "bg-muted-foreground/30",
                  )}
                />
                <div>
                  <p className="text-sm font-semibold">{stop.name}</p>
                  <p className="text-xs capitalize text-muted-foreground">{stop.status}</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-muted-foreground">{stop.time}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function StudentFeesView({ student }: { student: StudentProfile }) {
  const { receipts, payFee } = useErp();
  const [mode, setMode] = useState<FeeReceipt["mode"]>("UPI");
  const [activeReceipt, setActiveReceipt] = useState<FeeReceipt | null>(null);
  const studentReceipts = receipts.filter((r) => r.studentId === student.id);

  const handlePay = () => {
    if (student.feePending <= 0) return;
    const created = payFee(student.id, student.feePending, mode);
    setActiveReceipt(created);
    toast.success(`Payment of ${formatINR(created.amount)} successful! Receipt ${created.receiptNo} generated.`);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
        <div className="rounded-xl bg-primary p-4 text-primary-foreground">
          <p className="text-xs text-primary-foreground/75">Annual Total Fee (AY 2026–27)</p>
          <p className="mt-1 font-display text-2xl font-bold">{formatINR(student.feePaid + student.feePending)}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-primary-foreground/12 px-3 py-2">
              <span className="text-primary-foreground/75">Paid</span>
              <p className="font-bold">{formatINR(student.feePaid)}</p>
            </div>
            <div className="rounded-lg bg-brand-gold/20 px-3 py-2">
              <span className="text-primary-foreground/90">Pending</span>
              <p className="font-bold text-brand-gold">{formatINR(student.feePending)}</p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-display text-sm font-bold">Fee Breakdown</h4>
          {FEE_STRUCTURE.map((f) => (
            <div key={f.label} className="flex justify-between text-sm">
              <span className="text-muted-foreground">{f.label}</span>
              <span className="font-semibold">{formatINR(f.amount)}</span>
            </div>
          ))}
        </div>

        {student.feePending > 0 ? (
          <div className="space-y-3 border-t border-border pt-3">
            <div className="grid grid-cols-3 gap-2">
              {(["UPI", "Card", "Net Banking"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={cn(
                    "rounded-lg border py-2 text-xs font-semibold",
                    mode === m ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background",
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
            <Button
              onClick={handlePay}
              className="h-11 w-full rounded-xl bg-brand-gold text-brand-gold-foreground hover:bg-brand-gold/90 font-bold"
            >
              <CreditCard className="mr-2 h-4 w-4" /> Pay {formatINR(student.feePending)} Now
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-xl bg-kpi-mint px-3.5 py-2.5 text-sm font-semibold text-status-present">
            <CheckCircle2 className="h-4 w-4" /> All fees cleared for this academic year!
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
        <h3 className="font-display text-base font-bold">Payment History & Online Receipts</h3>
        {activeReceipt && (
          <div className="rounded-xl border-2 border-status-present/40 bg-kpi-mint/60 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-status-present">
                <Receipt className="h-4 w-4" /> Receipt #{activeReceipt.receiptNo}
              </span>
              <Button size="sm" variant="outline" onClick={() => window.print()}>
                <Download className="mr-1.5 h-3.5 w-3.5" /> Print
              </Button>
            </div>
            <p className="text-sm font-semibold">{activeReceipt.title} — {formatINR(activeReceipt.amount)}</p>
            <p className="text-xs text-muted-foreground">Paid via {activeReceipt.mode} on {activeReceipt.date}</p>
          </div>
        )}
        <div className="space-y-2">
          {studentReceipts.map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-xl border border-border p-3">
              <div>
                <p className="text-sm font-semibold">{r.title}</p>
                <p className="text-xs text-muted-foreground">{r.receiptNo} • {r.date} • {r.mode}</p>
              </div>
              <div className="text-right">
                <p className="font-display text-sm font-bold text-status-present">{formatINR(r.amount)}</p>
                <button
                  type="button"
                  onClick={() => setActiveReceipt(r)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <FileText className="h-3 w-3" /> Receipt
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}