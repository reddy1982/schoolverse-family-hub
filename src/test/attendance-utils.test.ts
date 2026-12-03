import { describe, expect, it } from "vitest";
import {
  calculateThresholdPlan,
  getAttendanceTermForDate,
  simulateProjectedAttendance,
  summarizeAttendance,
} from "@/lib/attendance-utils";
import type { DailyAttendanceEntry } from "@/lib/erp-types";

describe("attendance-utils", () => {
  it("classifies Jun-Oct as Term 1 and Nov-Mar as Term 2", () => {
    expect(getAttendanceTermForDate("2026-07-15")).toBe("Term 1");
    expect(getAttendanceTermForDate("2026-10-22")).toBe("Term 1");
    expect(getAttendanceTermForDate("2026-11-21")).toBe("Term 2");
    expect(getAttendanceTermForDate("2026-12-02")).toBe("Term 2");
  });

  it("summarizes present, absent, leave sessions and percentage", () => {
    const records: DailyAttendanceEntry[] = [
      {
        id: "1",
        studentId: "stu-1",
        date: "2026-12-02",
        term: "Term 2",
        am: "present",
        pm: "present",
      },
      {
        id: "2",
        studentId: "stu-1",
        date: "2026-12-01",
        term: "Term 2",
        am: "present",
        pm: "leave",
      },
      {
        id: "3",
        studentId: "stu-1",
        date: "2026-11-30",
        term: "Term 2",
        am: "absent",
        pm: "absent",
      },
    ];
    const summary = summarizeAttendance(records);
    expect(summary.present).toBe(3);
    expect(summary.absent).toBe(2);
    expect(summary.leave).toBe(1);
    expect(summary.totalSessions).toBe(6);
    expect(summary.percentage).toBe(50);
  });

  it("calculates exact sessions and days needed when below threshold", () => {
    // 13 / 20 = 65%, target 75% => (13 + 8) / (20 + 8) = 21 / 28 = 75%
    const plan = calculateThresholdPlan(13, 20, 75);
    expect(plan.isOnTrack).toBe(false);
    expect(plan.sessionsNeeded).toBe(8);
    expect(plan.daysNeeded).toBe(4);
  });

  it("calculates safe miss margin when at or above threshold", () => {
    // 27 / 30 = 90%, target 75% => 27 / (30 + 6) = 27 / 36 = 75%
    const plan = calculateThresholdPlan(27, 30, 75);
    expect(plan.isOnTrack).toBe(true);
    expect(plan.safeMissSessions).toBe(6);
    expect(plan.safeMissDays).toBe(3);
  });

  it("handles 100% target gracefully after missed sessions", () => {
    const plan = calculateThresholdPlan(9, 10, 100);
    expect(plan.isOnTrack).toBe(false);
    expect(plan.sessionsNeeded).toBeNull();
    expect(plan.daysNeeded).toBeNull();
  });

  it("simulates projected attendance with upcoming attended and missed days", () => {
    // 13/20 + 4 days (8 present sessions) => 21/28 = 75%
    const sim = simulateProjectedAttendance(13, 20, 4, 0, 75);
    expect(sim.nextPresent).toBe(21);
    expect(sim.nextTotal).toBe(28);
    expect(sim.projectedPct).toBe(75);
    expect(sim.meetsTarget).toBe(true);
  });
});
