import { describe, expect, it } from "vitest";
import { INITIAL_RESULTS } from "../lib/erp-seed";
import { buildStudentPerformanceAnalytics } from "../lib/analytics-utils";

describe("analytics-utils", () => {
  it("computes FA1..SA2 exam progression and Term 1 vs Term 2 comparison", () => {
    const analytics = buildStudentPerformanceAnalytics(INITIAL_RESULTS, "stu-1");

    expect(analytics.examTimeline.map((e) => e.examCode)).toEqual([
      "FA1",
      "FA2",
      "SA1",
      "FA3",
      "FA4",
      "SA2",
    ]);
    expect(analytics.subjectComparisons).toHaveLength(7);
    expect(analytics.term2AvgPct).toBeGreaterThanOrEqual(analytics.term1AvgPct);
    expect(analytics.examGrowthPct).toBeGreaterThan(0);
    expect(analytics.strongestSubject?.subject).toBe("Maths");
  });
});
