import { calculateGrade, SCHOOL_SUBJECTS } from "./erp-seed";
import type { QuizAttempt, QuizAttemptAnswer, QuizQuestion } from "./erp-services-data";

export interface GradedQuizSummary {
  score: number;
  total: number;
  pct: number;
  grade: string;
  weakTopics: string[];
  answers: QuizAttemptAnswer[];
}

export interface SubjectMasteryRow {
  subject: string;
  attemptsCount: number;
  firstPct: number | null;
  latestPct: number | null;
  bestPct: number | null;
  deltaPct: number | null;
  weakTopics: string[];
  questionCount: number;
}

export interface WeakTopicPriority {
  topic: string;
  subject: string;
  missCount: number;
}

export interface StudentQuizAnalytics {
  totalAttempts: number;
  subjectsPracticed: number;
  overallAveragePct: number;
  latestPct: number | null;
  overallImprovementDelta: number | null;
  bestSubject: SubjectMasteryRow | null;
  chronologicalAttempts: QuizAttempt[];
  reverseChronologicalAttempts: QuizAttempt[];
  subjectMastery: SubjectMasteryRow[];
  focusTopics: WeakTopicPriority[];
}

/** Filters practice questions by subject, or returns all questions for "All Subjects". */
export function getQuestionsForSubject(questions: QuizQuestion[], subject: string): QuizQuestion[] {
  if (subject === "All") return questions;
  return questions.filter((q) => q.subject === subject);
}

/** Scores a completed quiz submission and collects weak topics from missed or skipped items. */
export function gradeQuizSubmission(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number>,
): GradedQuizSummary {
  const weakTopicSet = new Set<string>();
  const answers: QuizAttemptAnswer[] = [];
  let score = 0;

  for (const question of questions) {
    const picked = selectedAnswers[question.id];
    const selectedIndex = typeof picked === "number" ? picked : null;
    const isCorrect = selectedIndex === question.correctIndex;
    if (isCorrect) {
      score += 1;
    } else if (question.topic) {
      weakTopicSet.add(question.topic);
    }
    answers.push({
      questionId: question.id,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect,
    });
  }

  const total = questions.length;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;

  return {
    score,
    total,
    pct,
    grade: calculateGrade(pct, 100),
    weakTopics: Array.from(weakTopicSet),
    answers,
  };
}

/** Finds the immediately preceding attempt percentage for the same subject, if any. */
export function getPreviousSubjectDelta(
  attempts: QuizAttempt[],
  studentId: string,
  subject: string,
  currentAttemptId?: string,
): { previousPct: number; deltaPct: number } | null {
  const subjectAttempts = attempts.filter(
    (a) => a.studentId === studentId && a.subject === subject && a.id !== currentAttemptId,
  );
  if (subjectAttempts.length === 0) return null;

  const targetIndex = currentAttemptId ? attempts.findIndex((a) => a.id === currentAttemptId) : -1;

  const currentAttempt = currentAttemptId && targetIndex >= 0 ? attempts[targetIndex] : undefined;

  const priorAttempts =
    targetIndex > 0
      ? attempts
          .slice(0, targetIndex)
          .filter((a) => a.studentId === studentId && a.subject === subject)
      : subjectAttempts;

  const previous = priorAttempts[priorAttempts.length - 1];
  if (!previous) return null;
  if (!currentAttempt) {
    return { previousPct: previous.pct, deltaPct: 0 };
  }
  return {
    previousPct: previous.pct,
    deltaPct: currentAttempt.pct - previous.pct,
  };
}

/** Computes aggregate improvement analytics across all school subjects and historical attempts. */
export function buildStudentQuizAnalytics(
  attempts: QuizAttempt[],
  questions: QuizQuestion[],
  studentId: string,
): StudentQuizAnalytics {
  const studentAttempts = attempts.filter((a) => a.studentId === studentId);
  const chronologicalAttempts = [...studentAttempts];
  const reverseChronologicalAttempts = [...studentAttempts].reverse();

  const totalAttempts = chronologicalAttempts.length;
  const overallAveragePct =
    totalAttempts > 0
      ? Math.round(chronologicalAttempts.reduce((sum, a) => sum + a.pct, 0) / totalAttempts)
      : 0;
  const firstAttempt = chronologicalAttempts[0];
  const latestAttempt = chronologicalAttempts[chronologicalAttempts.length - 1];
  const latestPct = latestAttempt ? latestAttempt.pct : null;
  const overallImprovementDelta =
    totalAttempts >= 2 && firstAttempt && latestAttempt
      ? latestAttempt.pct - firstAttempt.pct
      : null;

  const extraSubjects = Array.from(
    new Set([...chronologicalAttempts.map((a) => a.subject), ...questions.map((q) => q.subject)]),
  ).filter((sub) => !(SCHOOL_SUBJECTS as readonly string[]).includes(sub) && sub !== "All");
  const subjectList = [...SCHOOL_SUBJECTS, ...extraSubjects];

  const subjectMastery: SubjectMasteryRow[] = subjectList.map((subject) => {
    const forSub = chronologicalAttempts.filter((a) => a.subject === subject);
    const questionCount = questions.filter((q) => q.subject === subject).length;
    if (forSub.length === 0) {
      return {
        subject,
        attemptsCount: 0,
        firstPct: null,
        latestPct: null,
        bestPct: null,
        deltaPct: null,
        weakTopics: [],
        questionCount,
      };
    }
    const first = forSub[0]!;
    const latest = forSub[forSub.length - 1]!;
    const bestPct = Math.max(...forSub.map((a) => a.pct));
    const latestWeakSet = new Set(latest.weakTopics);
    return {
      subject,
      attemptsCount: forSub.length,
      firstPct: first.pct,
      latestPct: latest.pct,
      bestPct,
      deltaPct: forSub.length >= 2 ? latest.pct - first.pct : null,
      weakTopics: Array.from(latestWeakSet),
      questionCount,
    };
  });

  const practiced = subjectMastery.filter((s) => s.attemptsCount > 0);
  const bestSubject =
    practiced.length > 0
      ? practiced.reduce((best, cur) =>
          (cur.latestPct ?? 0) >= (best.latestPct ?? 0) ? cur : best,
        )
      : null;

  // Build actionable focus topics ordered by miss frequency across latest subject attempts, then history.
  const topicCounts = new Map<string, WeakTopicPriority>();
  for (const attempt of chronologicalAttempts) {
    for (const topic of attempt.weakTopics) {
      const key = `${attempt.subject}::${topic}`;
      const existing = topicCounts.get(key);
      if (existing) {
        existing.missCount += 1;
      } else {
        topicCounts.set(key, {
          topic,
          subject: attempt.subject,
          missCount: 1,
        });
      }
    }
  }
  const focusTopics = Array.from(topicCounts.values()).sort((a, b) => b.missCount - a.missCount);

  return {
    totalAttempts,
    subjectsPracticed: practiced.length,
    overallAveragePct,
    latestPct,
    overallImprovementDelta,
    bestSubject,
    chronologicalAttempts,
    reverseChronologicalAttempts,
    subjectMastery,
    focusTopics,
  };
}
