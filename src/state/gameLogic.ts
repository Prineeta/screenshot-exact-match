/** Pure game rules for the Kid's Play Console. No React here, so every rule is testable. */
import type { Scenario } from "@/data/scenarios";
import type { InquiryResponse, QuestionTier } from "@/services/inquiryEngine";

export const START_ENERGY = 10;
export const START_MULTIPLIER = 3;
export const HINT_MULTIPLIER = 1.5;
export const MIN_NEW_CLUES_TO_ACCUSE = 2;
export const MASTERY_BONUS = 500;

export interface ChatMessage {
  id: number;
  from: "witness" | "kid" | "system";
  text: string;
  tier?: QuestionTier;
  energyCost?: number;
  pushback?: boolean;
  unlockedClueId?: string;
}

export type SidekickStatus = "pending" | "correct" | "wrong";

export interface GameState {
  scenarioId: string;
  energy: number;
  multiplier: number;
  hintUsed: boolean;
  hintText: string | null;
  /** Clue ids earned by asking, in the order they were unlocked. Starter clues are not listed. */
  unlocked: string[];
  lastUnlocked: string | null;
  messages: ChatMessage[];
  questionsAsked: number;
  wrongGuesses: number;
  solved: boolean;
  /** Score before the Mastery Bonus. */
  caseScore: number | null;
  sidekick: SidekickStatus;
}

export function createGame(scenario: Scenario): GameState {
  return {
    scenarioId: scenario.id,
    energy: START_ENERGY,
    multiplier: START_MULTIPLIER,
    hintUsed: false,
    hintText: null,
    unlocked: [],
    lastUnlocked: null,
    messages: [{ id: 0, from: "witness", text: scenario.opening }],
    questionsAsked: 0,
    wrongGuesses: 0,
    solved: false,
    caseScore: null,
    sidekick: "pending",
  };
}

/** Clue ids the player holds: the starters plus everything unlocked. */
export function heldClueIds(scenario: Scenario, game: GameState): string[] {
  return [...scenario.clues.filter((c) => c.starter).map((c) => c.id), ...game.unlocked];
}

export interface AnswerOutcome {
  game: GameState;
  /** False when the player could not afford the question. */
  accepted: boolean;
}

export function applyAnswer(game: GameState, question: string, response: InquiryResponse): AnswerOutcome {
  const nextId = game.messages.length;
  const cost = response.reading.energyCost;
  const kidMessage: ChatMessage = {
    id: nextId,
    from: "kid",
    text: question,
    tier: response.reading.tier,
    energyCost: cost,
  };

  if (cost > game.energy) {
    return {
      accepted: false,
      game: {
        ...game,
        lastUnlocked: null,
        messages: [
          ...game.messages,
          kidMessage,
          {
            id: nextId + 1,
            from: "system",
            text: `Not enough Energy for that one — it costs ${cost} and you have ${game.energy}. Super Detective questions are free: try a “why”, “what if” or “compare” question about one exact thing.`,
          },
        ],
      },
    };
  }

  const clueId = response.unlockedClueId;
  const isNewClue = clueId !== null && !game.unlocked.includes(clueId);
  const witnessMessage: ChatMessage = {
    id: nextId + 1,
    from: "witness",
    text: response.reply,
    pushback: response.pushback,
    ...(isNewClue && clueId !== null ? { unlockedClueId: clueId } : {}),
  };

  return {
    accepted: true,
    game: {
      ...game,
      energy: game.energy - cost,
      unlocked: isNewClue && clueId !== null ? [...game.unlocked, clueId] : game.unlocked,
      lastUnlocked: isNewClue ? clueId : null,
      questionsAsked: game.questionsAsked + 1,
      messages: [...game.messages, kidMessage, witnessMessage],
    },
  };
}

export function applyHint(game: GameState, scenario: Scenario): GameState {
  const nextLocked = scenario.clues.find((c) => !c.starter && !game.unlocked.includes(c.id));
  const hintText =
    nextLocked?.nudge ??
    "You have every clue. Line them up: which one explains HOW it happened? That's your key proof.";
  return { ...game, hintUsed: true, multiplier: HINT_MULTIPLIER, hintText };
}

/** How many more clues the player must unlock before the Solution Gate opens. 0 means open. */
export function cluesStillNeeded(game: GameState): number {
  return Math.max(0, MIN_NEW_CLUES_TO_ACCUSE - game.unlocked.length);
}

export function gateWarning(game: GameState): string | null {
  const needed = cluesStillNeeded(game);
  if (needed === 0) return null;
  return `Hold on, Detective! You need at least ${needed} more ${needed === 1 ? "clue" : "clues"} before making an accusation.`;
}

export interface Accusation {
  suspectId: string;
  methodId: string;
  proofClueId: string;
}

export interface AccusationResult {
  correct: boolean;
  suspectOk: boolean;
  methodOk: boolean;
  proofOk: boolean;
}

export function checkAccusation(scenario: Scenario, accusation: Accusation): AccusationResult {
  const suspectOk = accusation.suspectId === scenario.solution.correctSuspectId;
  const methodOk = accusation.methodId === scenario.solution.correctMethodId;
  const proofOk = scenario.solution.proofClueIds.includes(accusation.proofClueId);
  return { correct: suspectOk && methodOk && proofOk, suspectOk, methodOk, proofOk };
}

export function computeCaseScore(game: Pick<GameState, "energy" | "unlocked" | "wrongGuesses" | "multiplier">): number {
  const base = Math.max(500, 1000 + game.energy * 100 + game.unlocked.length * 150 - game.wrongGuesses * 100);
  return Math.round(base * game.multiplier);
}

export function totalScore(game: GameState): number {
  return (game.caseScore ?? 0) + (game.sidekick === "correct" ? MASTERY_BONUS : 0);
}
