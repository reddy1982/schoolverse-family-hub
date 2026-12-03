import { describe, expect, it } from "vitest";
import {
  calculateTermFeeBreakdown,
  getFeeInstallmentPresets,
  validateFeeAmount,
} from "../lib/fee-utils";

describe("fee-utils", () => {
  it("splits annual fee into First Term Half and Second Term Half accurately", () => {
    const aditya = calculateTermFeeBreakdown(45000, 5000);
    expect(aditya).toEqual({
      totalAnnual: 50000,
      firstTermTotal: 25000,
      secondTermTotal: 25000,
      firstTermPaid: 25000,
      firstTermPending: 0,
      secondTermPaid: 20000,
      secondTermPending: 5000,
    });

    const unpaid = calculateTermFeeBreakdown(0, 50000);
    expect(unpaid).toEqual({
      totalAnnual: 50000,
      firstTermTotal: 25000,
      secondTermTotal: 25000,
      firstTermPaid: 0,
      firstTermPending: 25000,
      secondTermPaid: 0,
      secondTermPending: 25000,
    });
  });

  it("generates First Term Half vs Full Pending presets for partial and full balances", () => {
    const unpaidPresets = getFeeInstallmentPresets(0, 50000);
    expect(unpaidPresets.map((p) => [p.id, p.amount])).toEqual([
      ["first-term", 25000],
      ["full", 50000],
    ]);

    const secondTermPresets = getFeeInstallmentPresets(45000, 5000);
    expect(secondTermPresets.map((p) => [p.id, p.amount])).toEqual([
      ["half-pending", 2500],
      ["full", 5000],
    ]);
  });

  it("validates custom editable rupee amounts within pending balance", () => {
    expect(validateFeeAmount("2500", 5000)).toEqual({ valid: true, amount: 2500 });
    expect(validateFeeAmount("0", 5000)).toEqual({
      valid: false,
      error: "Amount must be at least ₹1.",
    });
    expect(validateFeeAmount("6000", 5000)).toEqual({
      valid: false,
      error: "Amount cannot exceed pending balance (₹5,000).",
    });
  });
});
