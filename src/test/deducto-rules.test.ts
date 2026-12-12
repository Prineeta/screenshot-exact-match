import { describe, expect, it } from "vitest";

import { buildMysteryPreview } from "@/data/adaptivePreview";
import { MINI_PUZZLE, SCENARIOS, getScenario } from "@/data/scenarios";
import { computeParentReport, EMPTY_SESSION } from "@/lib/parentMetrics";
import { gradeQuestion, runMockEngine } from "@/services/inquiryEngine";
import {
  applyAnswer,
  applyHint,
  checkAccusation,
  computeCaseScore,
  createGame,
  gateWarning,
  totalScore,
} from "@/state/gameLogic";

const ask = (id: string, question: string, unlockedClueIds: string[] = []) =>
  runMockEngine({ inquiryCase: getScenario(id), question, unlockedClueIds, turn: 0 });

describe("question grading", () => {
  it("charges 2 Energy and pushes back on answer-seeking questions", () => {
    for (const question of ["Who did it?", "Tell me the answer", "who stole the trophy"]) {
      const result = ask("trophy", question);
      expect(result.reading.energyCost).toBe(2);
      expect(result.pushback).toBe(true);
      expect(result.unlockedClueId).toBeNull();
    }
  });

  it("charges 1 Energy for a specific fact check and 0 for a theory-testing question", () => {
    expect(gradeQuestion(getScenario("mars"), "How much power do the grow-lights draw overnight?").energyCost).toBe(1);
    expect(
      gradeQuestion(getScenario("mars"), "Why would the heater run all night if the thermostat is low?").energyCost,
    ).toBe(0);
  });

  it("grades the landing-page jellyfish samples as the brief describes", () => {
    const weak = runMockEngine({ inquiryCase: MINI_PUZZLE, question: "Who stole the jellyfish?", unlockedClueIds: [], turn: 0 });
    expect(weak.reading.tier).toBe("surface");
    expect(weak.reading.energyCost).toBe(2);
    const strong = runMockEngine({
      inquiryCase: MINI_PUZZLE,
      question: "Was the water filter pipe wide enough for a jellyfish to slip through?",
      unlockedClueIds: [],
      turn: 0,
    });
    expect(strong.reading.tier).toBe("super");
    expect(strong.reading.energyCost).toBe(0);
    expect(strong.unlockedClueId).toBe("jelly-1");
  });

  it("gives every case one weak chip that gets pushback and two strong chips that unlock different clues", () => {
    for (const scenario of SCENARIOS) {
      const weak = scenario.chips.filter((c) => c.kind === "weak");
      const strong = scenario.chips.filter((c) => c.kind === "strong");
      expect(weak).toHaveLength(1);
      expect(strong).toHaveLength(2);
      for (const chip of weak) expect(ask(scenario.id, chip.text).pushback).toBe(true);
      const unlocked = strong.map((chip) => ask(scenario.id, chip.text).unlockedClueId);
      expect(unlocked.every((id) => id !== null)).toBe(true);
      expect(new Set(unlocked).size).toBe(2);
    }
  });

  it("lets every locked clue in every case be unlocked by some question", () => {
    for (const scenario of SCENARIOS) {
      const locked = scenario.clues.filter((c) => !c.starter).map((c) => c.id);
      expect(locked).toHaveLength(3);
      for (const id of locked) expect(scenario.topics.some((t) => t.clueId === id)).toBe(true);
      expect(scenario.solution.proofClueIds.every((id) => locked.includes(id))).toBe(true);
    }
  });
});

describe("game rules", () => {
  const scenario = getScenario("trophy");

  it("starts at 10 Energy and 3.0x, and a nudge drops the multiplier to 1.5x", () => {
    const game = createGame(scenario);
    expect(game.energy).toBe(10);
    expect(game.multiplier).toBe(3);
    expect(applyHint(game, scenario).multiplier).toBe(1.5);
  });

  it("blocks an accusation until 2 new clues are unlocked", () => {
    let game = createGame(scenario);
    expect(gateWarning(game)).toBe(
      "Hold on, Detective! You need at least 2 more clues before making an accusation.",
    );
    for (const chip of scenario.chips.filter((c) => c.kind === "strong")) {
      game = applyAnswer(game, chip.text, ask("trophy", chip.text, game.unlocked)).game;
    }
    expect(game.unlocked).toHaveLength(2);
    expect(gateWarning(game)).toBeNull();
  });

  it("spends Energy by question strength and refuses a question the player cannot afford", () => {
    let game = createGame(scenario);
    game = applyAnswer(game, "Who stole the trophy?", ask("trophy", "Who stole the trophy?")).game;
    expect(game.energy).toBe(8);
    const broke = { ...game, energy: 1 };
    const outcome = applyAnswer(broke, "Who did it?", ask("trophy", "Who did it?"));
    expect(outcome.accepted).toBe(false);
    expect(outcome.game.energy).toBe(1);
  });

  it("accepts only the true cause, method and a real proof clue", () => {
    expect(checkAccusation(scenario, { suspectId: "bob", methodId: "leak", proofClueId: "trophy-4" }).correct).toBe(true);
    expect(checkAccusation(scenario, { suspectId: "leo", methodId: "prank", proofClueId: "trophy-4" }).correct).toBe(false);
    expect(checkAccusation(scenario, { suspectId: "bob", methodId: "leak", proofClueId: "trophy-1" }).proofOk).toBe(false);
  });

  it("multiplies the case score and adds a +500 Mastery Bonus for the Sidekick Check", () => {
    const game = { ...createGame(scenario), energy: 8, unlocked: ["trophy-3", "trophy-4"] };
    const caseScore = computeCaseScore(game);
    expect(caseScore).toBe((1000 + 800 + 300) * 3);
    expect(computeCaseScore({ ...game, multiplier: 1.5 })).toBe(caseScore / 2);
    const solved = { ...game, solved: true, caseScore };
    expect(totalScore({ ...solved, sidekick: "correct" }) - totalScore({ ...solved, sidekick: "wrong" })).toBe(500);
  });
});

describe("parent report", () => {
  it("shows the baseline numbers before any play", () => {
    const report = computeParentReport(EMPTY_SESSION);
    expect([report.precision, report.patience, report.falseClues, report.independence]).toEqual([84, 91, 78, 88]);
    expect(report.mysteriesThisWeek).toBe(4);
    expect(report.deepQuestioningJump).toBe(22);
    expect(report.bestQuestion.live).toBe(false);
    expect(report.trend).toHaveLength(6);
  });

  it("quotes the highest-scoring question from the live session and reacts to play", () => {
    const report = computeParentReport({
      ...EMPTY_SESSION,
      questions: [
        { text: "Who did it?", tier: "surface", score: 8, caseTitle: "A" },
        { text: "Why would the heater run if the thermostat is low?", tier: "super", score: 97, caseTitle: "B" },
      ],
      solved: [{ scenarioId: "mars", usedHint: true, score: 3000 }],
      blockedGuesses: 1,
      sidekickCorrect: 1,
    });
    expect(report.bestQuestion).toMatchObject({ text: "Why would the heater run if the thermostat is low?", live: true });
    expect(report.mysteriesThisWeek).toBe(5);
    expect(report.patience).toBe(88);
    expect(report.falseClues).toBe(81);
    expect(report.independence).toBe(78);
  });

  it("changes tomorrow's mystery when a learning goal is toggled", () => {
    const on = buildMysteryPreview({ misinformation: true, oneVariable: false, causeEffect: false });
    const off = buildMysteryPreview({ misinformation: false, oneVariable: false, causeEffect: false });
    expect(on.title).not.toBe(off.title);
    expect(on.builtIn).toHaveLength(1);
  });
});
