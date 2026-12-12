import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";

import { DEFAULT_SCENARIO_ID, SCENARIOS, getScenario, type SkinId } from "@/data/scenarios";
import { EMPTY_SESSION, type SessionLog } from "@/lib/parentMetrics";
import type { InquiryResponse } from "@/services/inquiryEngine";
import {
  applyAnswer,
  applyHint,
  computeCaseScore,
  createGame,
  type GameState,
} from "@/state/gameLogic";

export type PlayMode = "solo" | "family";

interface DeductoState {
  activeScenarioId: string;
  skin: SkinId;
  mode: PlayMode;
  /** Bumped on every case restart so per-case form state resets. */
  resetCount: number;
  games: Record<string, GameState>;
  /** Everything the Parent Dashboard reads from live play. */
  session: SessionLog;
}

type Action =
  | { type: "selectScenario"; scenarioId: string }
  | { type: "setSkin"; skin: SkinId }
  | { type: "setMode"; mode: PlayMode }
  | { type: "answer"; scenarioId: string; question: string; response: InquiryResponse }
  | { type: "hint"; scenarioId: string }
  | { type: "blockedGuess" }
  | { type: "wrongGuess"; scenarioId: string }
  | { type: "solve"; scenarioId: string }
  | { type: "sidekick"; scenarioId: string; correct: boolean }
  | { type: "reset"; scenarioId: string };

function initialState(): DeductoState {
  const games: Record<string, GameState> = {};
  for (const scenario of SCENARIOS) games[scenario.id] = createGame(scenario);
  return {
    activeScenarioId: DEFAULT_SCENARIO_ID,
    skin: getScenario(DEFAULT_SCENARIO_ID).skin,
    mode: "solo",
    resetCount: 0,
    games,
    session: EMPTY_SESSION,
  };
}

function reducer(state: DeductoState, action: Action): DeductoState {
  const withGame = (scenarioId: string, update: (game: GameState) => GameState): DeductoState => {
    const current = state.games[scenarioId] ?? createGame(getScenario(scenarioId));
    return { ...state, games: { ...state.games, [scenarioId]: update(current) } };
  };

  switch (action.type) {
    case "selectScenario":
      return { ...state, activeScenarioId: action.scenarioId, skin: getScenario(action.scenarioId).skin };
    case "setSkin":
      return { ...state, skin: action.skin };
    case "setMode":
      return { ...state, mode: action.mode };
    case "answer": {
      const scenario = getScenario(action.scenarioId);
      const current = state.games[action.scenarioId] ?? createGame(scenario);
      const outcome = applyAnswer(current, action.question, action.response);
      const session = outcome.accepted
        ? {
            ...state.session,
            questions: [
              ...state.session.questions,
              {
                text: action.question,
                tier: action.response.reading.tier,
                score: action.response.reading.score,
                caseTitle: scenario.title,
              },
            ],
          }
        : state.session;
      return { ...state, session, games: { ...state.games, [action.scenarioId]: outcome.game } };
    }
    case "hint":
      return withGame(action.scenarioId, (game) => applyHint(game, getScenario(action.scenarioId)));
    case "blockedGuess":
      return { ...state, session: { ...state.session, blockedGuesses: state.session.blockedGuesses + 1 } };
    case "wrongGuess":
      return {
        ...withGame(action.scenarioId, (game) => ({ ...game, wrongGuesses: game.wrongGuesses + 1 })),
        session: { ...state.session, wrongGuesses: state.session.wrongGuesses + 1 },
      };
    case "solve": {
      const current = state.games[action.scenarioId];
      if (!current || current.solved) return state;
      const caseScore = computeCaseScore(current);
      return {
        ...state,
        games: { ...state.games, [action.scenarioId]: { ...current, solved: true, caseScore, lastUnlocked: null } },
        session: {
          ...state.session,
          solved: [...state.session.solved, { scenarioId: action.scenarioId, usedHint: current.hintUsed, score: caseScore }],
        },
      };
    }
    case "sidekick": {
      const current = state.games[action.scenarioId];
      if (!current || current.sidekick !== "pending") return state;
      return {
        ...state,
        games: {
          ...state.games,
          [action.scenarioId]: { ...current, sidekick: action.correct ? "correct" : "wrong" },
        },
        session: {
          ...state.session,
          sidekickCorrect: state.session.sidekickCorrect + (action.correct ? 1 : 0),
          sidekickWrong: state.session.sidekickWrong + (action.correct ? 0 : 1),
        },
      };
    }
    case "reset":
      return {
        ...withGame(action.scenarioId, () => createGame(getScenario(action.scenarioId))),
        resetCount: state.resetCount + 1,
      };
  }
}

interface DeductoContextValue {
  state: DeductoState;
  dispatch: (action: Action) => void;
}

const DeductoContext = createContext<DeductoContextValue | null>(null);

/** Holds the game in progress and the session log, so both survive switching tabs. */
export function DeductoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <DeductoContext.Provider value={value}>{children}</DeductoContext.Provider>;
}

export function useDeducto(): DeductoContextValue {
  const context = useContext(DeductoContext);
  if (!context) throw new Error("useDeducto must be used inside DeductoProvider");
  return context;
}
