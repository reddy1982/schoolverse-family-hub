import { describe, expect, it } from "vitest";
import { INITIAL_QUIZ_ATTEMPTS, PRACTICE_QUIZ } from "../lib/erp-services-data";
import {
  buildStudentQuizAnalytics,
  getPreviousSubjectDelta,
  getQuestionsForSubject,
  gradeQuizSubmission,
} from "../lib/quiz-utils";

describe("quiz-utils", () => {
  it("filters questions per subject and returns all for All", () => {
    const maths = getQuestionsForSubject(PRACTICE_QUIZ, "Maths");
    expect(maths.length).toBeGreaterThanOrEqual(3);
    expect(maths.every((q) => q.subject === "Maths")).toBe(true);

    const telugu = getQuestionsForSubject(PRACTICE_QUIZ, "Telugu");
    expect(telugu.length).toBeGreaterThanOrEqual(3);

    const all = getQuestionsForSubject(PRACTICE_QUIZ, "All");
    expect(all.length).toBe(PRACTICE_QUIZ.length);
  });

  it("grades a submission and captures weak topics for wrong/unanswered items", () => {
    const maths = getQuestionsForSubject(PRACTICE_QUIZ, "Maths");
    const first = maths[0]!;
    const second = maths[1]!;
    const third = maths[2]!;
    const result = gradeQuizSubmission(maths, {
      [first.id]: first.correctIndex,
      [second.id]: (second.correctIndex + 1) % second.options.length,
      // third intentionally unanswered
    });

    expect(result.score).toBe(1);
    expect(result.total).toBe(3);
    expect(result.pct).toBe(33);
    expect(result.weakTopics).toEqual([second.topic, third.topic]);
    expect(result.answers).toHaveLength(3);
  });

  it("computes previous-attempt improvement delta for the same subject", () => {
    const delta = getPreviousSubjectDelta(INITIAL_QUIZ_ATTEMPTS, "stu-1", "Maths", "qa-3");
    expect(delta).toEqual({ previousPct: 33, deltaPct: 34 });

    const firstEver = getPreviousSubjectDelta(INITIAL_QUIZ_ATTEMPTS, "stu-1", "Science", "qa-2");
    expect(firstEver).toBeNull();
  });

  it("aggregates student mastery, overall trend, and focus topics across 7 subjects", () => {
    const analytics = buildStudentQuizAnalytics(INITIAL_QUIZ_ATTEMPTS, PRACTICE_QUIZ, "stu-1");

    expect(analytics.totalAttempts).toBe(4);
    expect(analytics.subjectsPracticed).toBe(3);
    expect(analytics.overallAveragePct).toBe(67);
    expect(analytics.overallImprovementDelta).toBe(67); // 33% -> 100%
    expect(analytics.subjectMastery).toHaveLength(7);

    const mathsRow = analytics.subjectMastery.find((s) => s.subject === "Maths");
    expect(mathsRow).toMatchObject({
      attemptsCount: 2,
      firstPct: 33,
      latestPct: 67,
      deltaPct: 34,
    });
    expect(analytics.focusTopics[0]).toMatchObject({
      subject: "Maths",
      topic: "Coordinate Geometry",
      missCount: 2,
    });
  });
});
