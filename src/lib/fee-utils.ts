export interface TermFeeBreakdown {
  totalAnnual: number;
  firstTermTotal: number;
  secondTermTotal: number;
  firstTermPaid: number;
  firstTermPending: number;
  secondTermPaid: number;
  secondTermPending: number;
}

export interface FeeInstallmentPreset {
  id: "first-term" | "half-pending" | "full";
  label: string;
  sublabel: string;
  amount: number;
  receiptTitle: string;
}

export type FeeValidationResult = { valid: true; amount: number } | { valid: false; error: string };

/** Splits total annual fee cleanly into First Term Half (50%) and Second Term Half (50%). */
export function calculateTermFeeBreakdown(feePaid: number, feePending: number): TermFeeBreakdown {
  const safePaid = Math.max(0, Math.round(feePaid));
  const safePending = Math.max(0, Math.round(feePending));
  const totalAnnual = safePaid + safePending;
  const firstTermTotal = Math.round(totalAnnual / 2);
  const secondTermTotal = totalAnnual - firstTermTotal;

  const firstTermPaid = Math.min(safePaid, firstTermTotal);
  const firstTermPending = Math.max(0, firstTermTotal - firstTermPaid);

  const secondTermPaid = Math.max(0, safePaid - firstTermTotal);
  const secondTermPending = Math.max(0, safePending - firstTermPending);

  return {
    totalAnnual,
    firstTermTotal,
    secondTermTotal,
    firstTermPaid,
    firstTermPending,
    secondTermPaid,
    secondTermPending,
  };
}

/** Builds mobile installment options so parents can pay first-half/50% now and remaining balance later. */
export function getFeeInstallmentPresets(
  feePaid: number,
  feePending: number,
): FeeInstallmentPreset[] {
  const safePending = Math.max(0, Math.round(feePending));
  if (safePending <= 0) return [];

  const breakdown = calculateTermFeeBreakdown(feePaid, safePending);
  const presets: FeeInstallmentPreset[] = [];

  if (breakdown.firstTermPending > 0 && breakdown.firstTermPending < safePending) {
    const remainingLater = safePending - breakdown.firstTermPending;
    presets.push({
      id: "first-term",
      label: "First Term Half",
      sublabel: `₹${remainingLater.toLocaleString("en-IN")} 2nd half later`,
      amount: breakdown.firstTermPending,
      receiptTitle: "First Term Fee Installment",
    });
  } else if (safePending > 1) {
    const halfAmount = Math.ceil(safePending / 2);
    const remainingLater = safePending - halfAmount;
    presets.push({
      id: "half-pending",
      label: "First Half (50%)",
      sublabel: `₹${remainingLater.toLocaleString("en-IN")} second half later`,
      amount: halfAmount,
      receiptTitle: "Part Payment (First Half Installment)",
    });
  }

  presets.push({
    id: "full",
    label: "Full Pending",
    sublabel: "Clear remaining balance",
    amount: safePending,
    receiptTitle:
      breakdown.firstTermPending === 0 ? "Second Term Balance Fee" : "Full Pending Fee Clearance",
  });

  return presets;
}

/** Validates an editable payment amount between ₹1 and the student's pending balance. */
export function validateFeeAmount(rawAmount: string, maxPending: number): FeeValidationResult {
  const trimmed = rawAmount.trim();
  if (!trimmed) {
    return { valid: false, error: "Enter an amount to pay." };
  }
  const parsed = Math.round(Number(trimmed));
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return { valid: false, error: "Amount must be at least ₹1." };
  }
  if (parsed > maxPending) {
    return {
      valid: false,
      error: `Amount cannot exceed pending balance (₹${maxPending.toLocaleString("en-IN")}).`,
    };
  }
  return { valid: true, amount: parsed };
}
