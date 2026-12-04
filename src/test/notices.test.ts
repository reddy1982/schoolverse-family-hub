import { describe, expect, it } from "vitest";
import { INITIAL_NOTICES, sortNoticesByPriority } from "../lib/erp-seed";

describe("sortNoticesByPriority", () => {
  it("orders notices strictly from High -> Medium -> Low priority", () => {
    const sorted = sortNoticesByPriority(INITIAL_NOTICES);
    const priorities = sorted.map((n) => n.priority);

    expect(priorities).toEqual(["High", "High", "Medium", "Low"]);
  });
});
