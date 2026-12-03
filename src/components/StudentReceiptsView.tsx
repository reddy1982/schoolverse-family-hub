import { CheckCircle2, Download, FileText, Printer, Receipt, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/erp-seed";
import { useErp } from "@/lib/erp-store";
import type { FeeReceipt, StudentProfile } from "@/lib/erp-types";
import { cn } from "@/lib/utils";

type ModeFilter = "All" | FeeReceipt["mode"];

export function StudentReceiptsView({ student }: { student: StudentProfile }) {
  const { school, receipts } = useErp();

  const studentReceipts = receipts.filter((r) => r.studentId === student.id);
  const [modeFilter, setModeFilter] = useState<ModeFilter>("All");
  const [selectedId, setSelectedId] = useState<string>(studentReceipts[0]?.id ?? "");

  const visibleReceipts =
    modeFilter === "All" ? studentReceipts : studentReceipts.filter((r) => r.mode === modeFilter);

  const activeReceipt =
    studentReceipts.find((r) => r.id === selectedId) ??
    visibleReceipts[0] ??
    studentReceipts[0] ??
    null;

  const totalReceiptAmount = studentReceipts.reduce((sum, r) => sum + r.amount, 0);

  return (
    <div className="space-y-4">
      {/* Verified Receipts Summary Header */}
      <div className="rounded-2xl bg-primary p-4 text-primary-foreground shadow-sm space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-gold">
            <ShieldCheck className="h-4 w-4" /> Official Digital Receipts
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
            {studentReceipts.length} Verified
          </span>
        </div>
        <p className="font-display text-2xl font-black">{formatINR(totalReceiptAmount)}</p>
        <p className="text-xs text-primary-foreground/80">
          {student.name} &bull; {student.className} &bull; Adm {student.admissionNo}
        </p>
      </div>

      {/* Selected Printable Official Receipt Card */}
      {activeReceipt && (
        <div className="rounded-2xl border-2 border-emerald-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-border pb-3">
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                {school.name} &bull; Fee Receipt
              </p>
              <p className="font-display text-base font-black text-foreground">
                #{activeReceipt.receiptNo}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" /> {activeReceipt.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-slate-50 p-2.5">
              <span className="text-muted-foreground">Installment / Particular</span>
              <p className="mt-0.5 font-bold text-foreground">{activeReceipt.title}</p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 p-2.5">
              <span className="text-emerald-800">Amount Paid</span>
              <p className="mt-0.5 font-display text-sm font-black text-emerald-700">
                {formatINR(activeReceipt.amount)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-2.5">
              <span className="text-muted-foreground">Payment Date</span>
              <p className="mt-0.5 font-bold text-foreground">{activeReceipt.date}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-2.5">
              <span className="text-muted-foreground">Payment Mode</span>
              <p className="mt-0.5 font-bold text-foreground">{activeReceipt.mode}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
              className="min-h-10 rounded-xl text-xs font-bold"
            >
              <Printer className="mr-1.5 h-3.5 w-3.5" /> Print Receipt
            </Button>
            <Button
              type="button"
              onClick={() => toast.success(`Saved PDF receipt #${activeReceipt.receiptNo}`)}
              className="min-h-10 rounded-xl text-xs font-bold"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" /> Download PDF
            </Button>
          </div>
        </div>
      )}

      {/* Filter & Receipt List */}
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 font-display text-base font-bold">
            <Receipt className="h-4 w-4 text-primary" /> All Fee Receipts
          </h3>
          <span className="text-xs font-semibold text-muted-foreground">Tap any row to view</span>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter receipts by mode">
          {(["All", "UPI", "Net Banking", "Card"] as const).map((mode) => {
            const count =
              mode === "All"
                ? studentReceipts.length
                : studentReceipts.filter((r) => r.mode === mode).length;
            const active = modeFilter === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => setModeFilter(mode)}
                className={cn(
                  "min-h-9 rounded-full border px-3 text-xs font-bold transition",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted",
                )}
              >
                {mode} ({count})
              </button>
            );
          })}
        </div>

        {visibleReceipts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
            No {modeFilter} receipts found.
          </p>
        ) : (
          <div className="space-y-2">
            {visibleReceipts.map((r) => {
              const selected = activeReceipt?.id === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedId(r.id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left transition",
                    selected
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border bg-background hover:bg-muted/60",
                  )}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="truncate text-sm font-bold text-foreground">{r.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      #{r.receiptNo} &bull; {r.date} &bull; {r.mode}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-sm font-black text-emerald-700">
                      {formatINR(r.amount)}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary">
                      <FileText className="h-3 w-3" /> {selected ? "Viewing" : "Open"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
