/**
 * Deducto inquiry engine.
 *
 * One entry point, `askWitness`, grades a free-text question and returns the witness's
 * answer. `AI_ENGINE_MODE` picks the implementation; both return the same
 * `InquiryResponse`, so switching modes needs no UI change.
 */
import type { InquiryCase, Topic } from "@/data/scenarios";

export type EngineMode = "MOCK_ENGINE" | "LIVE_API";

// The cast keeps the declared union type so the LIVE_API branch below still type-checks.
export const AI_ENGINE_MODE: "MOCK_ENGINE" | "LIVE_API" = "MOCK_ENGINE" as EngineMode;

/** Where LIVE_API mode sends questions. Point it at a server endpoint that holds the model key. */
export const LIVE_API_ENDPOINT = "/api/inquiry";

export type QuestionTier = "surface" | "solid" | "super";

export interface StrengthReading {
  tier: QuestionTier;
  /** Energy this question costs: 2, 1 or 0. */
  energyCost: number;
  /** 0-100 quality score, used for the parent report. */
  score: number;
  /** True for answer-seeking questions such as "who did it?". */
  lazy: boolean;
  topicId: string | null;
}

export interface InquiryRequest {
  inquiryCase: InquiryCase;
  question: string;
  /** Ids of clue cards the player already holds. */
  unlockedClueIds: string[];
  /** Number of questions asked before this one; keeps varied replies deterministic. */
  turn: number;
}

export interface InquiryResponse {
  reading: StrengthReading;
  reply: string;
  unlockedClueId: string | null;
  pushback: boolean;
  engine: EngineMode;
}

export const ENERGY_COST: Record<QuestionTier, number> = { surface: 2, solid: 1, super: 0 };

const GENERIC_LAZY_PATTERNS = [
  "\\bwho (did|done|dunnit) (it|this|that)\\b",
  "\\bwho (stole|took|swiped|hid|broke|hacked|cheated)\\b",
  "\\bwho(s| is| was) (the )?(thief|guilty|culprit|cheater|hacker|bad guy)\\b",
  "\\bwhodunn?it\\b",
  "\\b(tell|give|show) me (the |what |who )?(answer|solution|happened|did it)\\b",
  "\\bjust tell me\\b",
  "\\bwhat(s| is| was) the (answer|solution)\\b",
  "\\bwhat (really |actually )?happened\\b",
  "\\b(solve|answer) (it|this)( for me)?\\b",
  "\\bi give up\\b",
];

/** Words that show the player is testing a theory rather than looking something up. */
const REASONING_PATTERN =
  /\b(why|what if|how come|how could|compare|compared|match|matches|matched|different|difference|same|instead|versus|vs|could|would|if|because|possible|does that mean|unless|rather than|or (a|an|was|did|is|were|not)|\w+ enough)\b/;

export function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9: ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function keywordHits(topic: Topic, normalized: string, tokens: string[]): number {
  let hits = 0;
  for (const keyword of topic.keywords) {
    if (keyword.includes(" ")) {
      if (normalized.includes(keyword)) hits += 1;
      continue;
    }
    const matched = tokens.some(
      (token) =>
        token === keyword ||
        token === `${keyword}s` ||
        (keyword.length >= 4 && token.startsWith(keyword)),
    );
    if (matched) hits += 1;
  }
  return hits;
}

function findBestTopic(
  inquiryCase: InquiryCase,
  normalized: string,
  tokens: string[],
  unlockedClueIds: string[],
): { topic: Topic; hits: number } | null {
  let best: { topic: Topic; hits: number; rank: number } | null = null;
  for (const topic of inquiryCase.topics) {
    const hits = keywordHits(topic, normalized, tokens);
    if (hits === 0) continue;
    // On equal hits, prefer a topic whose clue is still locked, then any clue topic.
    const locked = topic.clueId !== undefined && !unlockedClueIds.includes(topic.clueId);
    const rank = hits * 10 + (locked ? 2 : 0) + (topic.clueId !== undefined ? 1 : 0);
    if (!best || rank > best.rank) best = { topic, hits, rank };
  }
  return best ? { topic: best.topic, hits: best.hits } : null;
}

function isLazy(inquiryCase: InquiryCase, normalized: string): boolean {
  return [...GENERIC_LAZY_PATTERNS, ...inquiryCase.lazyPatterns].some((source) =>
    new RegExp(source).test(normalized),
  );
}

/**
 * Grades a question without answering it. Synchronous, so the live strength meter can
 * call it on every keystroke in both engine modes.
 */
export function gradeQuestion(
  inquiryCase: InquiryCase,
  question: string,
  unlockedClueIds: string[] = [],
): StrengthReading {
  const normalized = normalizeQuestion(question);
  const tokens = normalized.split(" ").filter(Boolean);

  if (isLazy(inquiryCase, normalized)) {
    return { tier: "surface", energyCost: ENERGY_COST.surface, score: 8, lazy: true, topicId: null };
  }

  const match = findBestTopic(inquiryCase, normalized, tokens, unlockedClueIds);
  const reasoning = REASONING_PATTERN.test(normalized);
  const words = tokens.length;

  if (!match || words < 4) {
    const score = 20 + (match ? 15 : 0) + (reasoning ? 10 : 0);
    return {
      tier: "surface",
      energyCost: ENERGY_COST.surface,
      score,
      lazy: false,
      topicId: match?.topic.id ?? null,
    };
  }

  if (reasoning && words >= 6) {
    const score = Math.min(100, Math.round(84 + match.hits * 4 + Math.min(words, 16) / 2));
    return { tier: "super", energyCost: ENERGY_COST.super, score, lazy: false, topicId: match.topic.id };
  }

  const score = Math.min(79, 55 + match.hits * 6 + Math.min(words, 12));
  return { tier: "solid", energyCost: ENERGY_COST.solid, score, lazy: false, topicId: match.topic.id };
}

function pick(lines: string[], turn: number, fallback: string): string {
  if (lines.length === 0) return fallback;
  return lines[turn % lines.length] ?? fallback;
}

/** Deterministic keyword and intent-scoring engine. Same input, same output. */
export function runMockEngine(request: InquiryRequest): InquiryResponse {
  const { inquiryCase, question, unlockedClueIds, turn } = request;
  const reading = gradeQuestion(inquiryCase, question, unlockedClueIds);
  const base = { reading, engine: "MOCK_ENGINE" as const };

  if (reading.lazy) {
    return {
      ...base,
      reply: pick(inquiryCase.pushbacks, turn, "I can't just tell you that. Ask about one thing you can check."),
      unlockedClueId: null,
      pushback: true,
    };
  }

  const topic = inquiryCase.topics.find((t) => t.id === reading.topicId);
  if (!topic) {
    return {
      ...base,
      reply: pick(inquiryCase.fallbacks, turn, "I'm not sure what you mean. Ask about something in the case."),
      unlockedClueId: null,
      pushback: false,
    };
  }

  if (reading.tier === "surface") {
    return { ...base, reply: topic.vagueReply, unlockedClueId: null, pushback: false };
  }

  const clueIsNew = topic.clueId !== undefined && !unlockedClueIds.includes(topic.clueId);
  if (topic.clueId !== undefined && !clueIsNew) {
    return {
      ...base,
      reply: `You already have that on your Evidence Board. ${topic.reply}`,
      unlockedClueId: null,
      pushback: false,
    };
  }

  return {
    ...base,
    reply: topic.reply,
    unlockedClueId: clueIsNew && topic.clueId !== undefined ? topic.clueId : null,
    pushback: false,
  };
}

export class InquiryEngineError extends Error {}

const TIERS: QuestionTier[] = ["surface", "solid", "super"];

/** Checks a LIVE_API payload so a bad model reply can never corrupt game state. */
function parseLiveResponse(payload: unknown, clueIds: string[]): InquiryResponse {
  if (typeof payload !== "object" || payload === null) {
    throw new InquiryEngineError("The inquiry service sent an unreadable reply.");
  }
  const data = payload as Record<string, unknown>;
  const tier = data["tier"];
  const reply = data["reply"];
  if (typeof reply !== "string" || typeof tier !== "string" || !TIERS.includes(tier as QuestionTier)) {
    throw new InquiryEngineError("The inquiry service sent an incomplete reply.");
  }
  const safeTier = tier as QuestionTier;
  const rawScore = typeof data["score"] === "number" ? data["score"] : 50;
  const rawClue = data["unlockedClueId"];
  return {
    reading: {
      tier: safeTier,
      // Costs come from the game rules, never from the model.
      energyCost: ENERGY_COST[safeTier],
      score: Math.max(0, Math.min(100, Math.round(rawScore))),
      lazy: data["pushback"] === true,
      topicId: null,
    },
    reply,
    unlockedClueId: typeof rawClue === "string" && clueIds.includes(rawClue) ? rawClue : null,
    pushback: data["pushback"] === true,
    engine: "LIVE_API",
  };
}

/**
 * LIVE_API mode: posts the question to `LIVE_API_ENDPOINT`. That endpoint (not built yet)
 * should call the model with the case file as system context and return JSON shaped as
 * `{ tier, score, reply, unlockedClueId, pushback }`.
 */
async function runLiveApi(request: InquiryRequest): Promise<InquiryResponse> {
  const { inquiryCase, question, unlockedClueIds, turn } = request;
  let response: Response;
  try {
    response = await fetch(LIVE_API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caseId: inquiryCase.id, question, unlockedClueIds, turn }),
    });
  } catch {
    throw new InquiryEngineError("Could not reach the inquiry service.");
  }
  if (!response.ok) {
    throw new InquiryEngineError(`The inquiry service answered with status ${response.status}.`);
  }
  const lockedClueIds = inquiryCase.clues
    .map((clue) => clue.id)
    .filter((id) => !unlockedClueIds.includes(id));
  return parseLiveResponse(await response.json(), lockedClueIds);
}

/** Ask the witness a question. The only function UI code needs to call. */
export async function askWitness(request: InquiryRequest): Promise<InquiryResponse> {
  switch (AI_ENGINE_MODE) {
    case "MOCK_ENGINE":
      return runMockEngine(request);
    case "LIVE_API":
      return runLiveApi(request);
  }
}
