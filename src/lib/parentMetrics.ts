/**
 * Turns what happened in the Kid's Play Console into the numbers on the Parent Dashboard.
 * The baseline is Maya's (demo) history; live play shifts it.
 */
import type { QuestionTier } from "@/services/inquiryEngine";

export interface LoggedQuestion {
  text: string;
  tier: QuestionTier;
  score: number;
  caseTitle: string;
}

export interface SolvedCase {
  scenarioId: string;
  usedHint: boolean;
  score: number;
}

export interface SessionLog {
  questions: LoggedQuestion[];
  solved: SolvedCase[];
  blockedGuesses: number;
  wrongGuesses: number;
  sidekickCorrect: number;
  sidekickWrong: number;
}

export const EMPTY_SESSION: SessionLog = {
  questions: [],
  solved: [],
  blockedGuesses: 0,
  wrongGuesses: 0,
  sidekickCorrect: 0,
  sidekickWrong: 0,
};

export const BASELINE = {
  childName: "Maya",
  childAge: 11,
  precision: 84,
  patience: 91,
  falseClues: 78,
  independence: 88,
  mysteriesThisWeek: 4,
  deepQuestioningJump: 22,
  /** Past questions and solves the baseline stands for, so a few live ones nudge rather than swing it. */
  priorQuestions: 20,
  priorSolved: 8,
  priorSolvedWithoutHint: 7,
  bestQuestion: {
    text: "If the lights were off all night, what else could still be using power when it gets cold?",
    caseTitle: "The Mars Greenhouse Power Drain",
    score: 96,
  },
} as const;

/** Five earlier weeks; the sixth point is always the current value. */
const HISTORY = {
  precision: [61, 66, 70, 75, 80],
  patience: [70, 74, 80, 84, 88],
  falseClues: [55, 60, 64, 70, 74],
  independence: [62, 68, 75, 80, 85],
};

export interface ParentReport {
  hasLiveData: boolean;
  precision: number;
  patience: number;
  falseClues: number;
  independence: number;
  mysteriesThisWeek: number;
  deepQuestioningJump: number;
  bestQuestion: { text: string; caseTitle: string; score: number; live: boolean };
  trend: { week: string; precision: number; patience: number; falseClues: number; independence: number }[];
  questionsToday: number;
  superQuestionsToday: number;
}

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

export function computeParentReport(session: SessionLog): ParentReport {
  const n = session.questions.length;
  const scoreSum = session.questions.reduce((sum, q) => sum + q.score, 0);
  const precision = clamp((BASELINE.precision * BASELINE.priorQuestions + scoreSum) / (BASELINE.priorQuestions + n));

  // Guessing early or wrongly costs patience; a solved case with neither earns a point.
  const patientSolves = session.blockedGuesses + session.wrongGuesses === 0 ? session.solved.length : 0;
  const patience = clamp(BASELINE.patience - session.blockedGuesses * 3 - session.wrongGuesses * 2 + patientSolves);

  const falseClues = clamp(BASELINE.falseClues + session.sidekickCorrect * 3 - session.sidekickWrong * 2);

  const solvedNoHint = session.solved.filter((s) => !s.usedHint).length;
  const independence = clamp(
    ((BASELINE.priorSolvedWithoutHint + solvedNoHint) / (BASELINE.priorSolved + session.solved.length)) * 100,
  );

  const superQuestions = session.questions.filter((q) => q.tier === "super").length;
  const top = session.questions.reduce<LoggedQuestion | null>(
    (best, q) => (q.tier !== "surface" && (!best || q.score > best.score) ? q : best),
    null,
  );

  const weeks = ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5"];
  const trend = weeks.map((week, i) => ({
    week,
    precision: HISTORY.precision[i] ?? 0,
    patience: HISTORY.patience[i] ?? 0,
    falseClues: HISTORY.falseClues[i] ?? 0,
    independence: HISTORY.independence[i] ?? 0,
  }));
  trend.push({ week: "This week", precision, patience, falseClues, independence });

  return {
    hasLiveData: n > 0 || session.solved.length > 0 || session.blockedGuesses > 0,
    precision,
    patience,
    falseClues,
    independence,
    mysteriesThisWeek: BASELINE.mysteriesThisWeek + session.solved.length,
    deepQuestioningJump: BASELINE.deepQuestioningJump + superQuestions,
    bestQuestion: top
      ? { text: top.text, caseTitle: top.caseTitle, score: top.score, live: true }
      : { ...BASELINE.bestQuestion, live: false },
    trend,
    questionsToday: n,
    superQuestionsToday: superQuestions,
  };
}
