import { useState } from "react";
import { ChevronDown, Gavel, Trophy } from "lucide-react";

import type { Scenario } from "@/data/scenarios";
import { cn } from "@/lib/utils";
import { useDeducto } from "@/state/DeductoProvider";
import {
  checkAccusation,
  gateWarning,
  heldClueIds,
  MIN_NEW_CLUES_TO_ACCUSE,
  totalScore,
  type GameState,
} from "@/state/gameLogic";

interface Feedback {
  kind: "blocked" | "wrong" | "incomplete";
  text: string;
  /** Changes on every attempt so the shake animation replays. */
  attempt: number;
}

function GateSelect({
  id,
  label,
  value,
  onChange,
  options,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { id: string; label: string }[];
  disabled: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow text-muted-foreground">
        {label}
      </label>
      <div className="relative mt-1">
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none truncate rounded-xl border-2 border-border bg-background py-2.5 pl-3 pr-9 text-sm font-semibold focus:border-primary focus:outline-hidden disabled:opacity-60"
        >
          <option value="">Choose…</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      </div>
    </div>
  );
}

export function SolutionGate({
  scenario,
  game,
  onShowResults,
}: {
  scenario: Scenario;
  game: GameState;
  onShowResults: () => void;
}) {
  const { dispatch } = useDeducto();
  const [suspectId, setSuspectId] = useState("");
  const [methodId, setMethodId] = useState("");
  const [proofClueId, setProofClueId] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const held = heldClueIds(scenario, game);
  const proofOptions = scenario.clues
    .filter((clue) => held.includes(clue.id))
    .map((clue) => ({ id: clue.id, label: `Clue #${clue.slot} — ${clue.title}` }));
  const gateOpen = game.unlocked.length >= MIN_NEW_CLUES_TO_ACCUSE;

  function submit() {
    const attempt = (feedback?.attempt ?? 0) + 1;
    const warning = gateWarning(game);
    if (warning) {
      dispatch({ type: "blockedGuess" });
      setFeedback({ kind: "blocked", text: warning, attempt });
      return;
    }
    if (!suspectId || !methodId || !proofClueId) {
      setFeedback({ kind: "incomplete", text: "Fill in all three parts of your accusation first.", attempt });
      return;
    }
    const result = checkAccusation(scenario, { suspectId, methodId, proofClueId });
    if (result.correct) {
      setFeedback(null);
      dispatch({ type: "solve", scenarioId: scenario.id });
      onShowResults();
      return;
    }
    const off = [
      result.suspectOk ? null : "the suspect or cause",
      result.methodOk ? null : "how it happened",
      result.proofOk ? null : "your proof clue",
    ].filter((part): part is string => part !== null);
    dispatch({ type: "wrongGuess", scenarioId: scenario.id });
    setFeedback({
      kind: "wrong",
      text: `Not quite, Detective. The evidence doesn't back up ${off.join(" and ")}. Re-read your clues and try again. (-100 points)`,
      attempt,
    });
  }

  if (game.solved) {
    return (
      <section aria-labelledby="gate-title" className="rounded-3xl border-2 border-emerald bg-emerald-soft p-5 text-emerald-ink">
        <h2 id="gate-title" className="flex items-center gap-2 text-xl font-bold">
          <Trophy className="size-6" aria-hidden="true" />
          Case Closed
        </h2>
        <p className="mt-2 text-sm leading-relaxed">{scenario.solution.summary}</p>
        <p className="mt-3 font-display text-3xl font-bold tabular-nums">{totalScore(game).toLocaleString("en-US")} pts</p>
        <button
          type="button"
          onClick={onShowResults}
          className="mt-3 inline-flex items-center justify-center rounded-full bg-emerald-ink px-4 py-2 text-sm font-bold text-emerald-soft"
        >
          View results
        </button>
      </section>
    );
  }

  return (
    <section aria-labelledby="gate-title" className="rounded-3xl border border-border bg-card p-5 shadow-card">
      <p className="eyebrow text-primary">The Solution Gate</p>
      <h2 id="gate-title" className="mt-1 text-xl font-bold">
        Solve the Mystery
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">No guessing! Link your answer to a clue that proves it.</p>

      <div className="mt-3 flex items-center gap-2" data-testid="gate-progress">
        {Array.from({ length: MIN_NEW_CLUES_TO_ACCUSE }, (_, index) => (
          <span
            key={index}
            className={cn("h-2 flex-1 rounded-full", index < game.unlocked.length ? "bg-emerald" : "bg-muted")}
          />
        ))}
        <span className={cn("text-xs font-bold", gateOpen ? "text-emerald-ink" : "text-muted-foreground")}>
          {gateOpen ? "Gate open" : `${game.unlocked.length} of ${MIN_NEW_CLUES_TO_ACCUSE} new clues`}
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <GateSelect id="gate-suspect" label="Suspect / Cause" value={suspectId} onChange={setSuspectId} options={scenario.solution.suspects} disabled={false} />
        <GateSelect id="gate-method" label="How It Happened" value={methodId} onChange={setMethodId} options={scenario.solution.methods} disabled={false} />
        <GateSelect id="gate-proof" label="Key Proof Clue" value={proofClueId} onChange={setProofClueId} options={proofOptions} disabled={false} />
      </div>

      <button
        type="button"
        onClick={submit}
        className="press mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 font-display text-lg font-bold text-primary-foreground [--press-color:var(--secondary-foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Gavel className="size-5" aria-hidden="true" />
        Make Accusation
      </button>

      <div aria-live="assertive">
        {feedback && !(feedback.kind === "blocked" && gateOpen) && (
          <p
            key={feedback.attempt}
            role="alert"
            className={cn(
              "animate-shake mt-3 rounded-2xl border-2 p-3 text-sm font-semibold leading-relaxed",
              feedback.kind === "wrong"
                ? "border-destructive bg-background text-destructive"
                : "border-amber bg-amber-soft text-amber-ink",
            )}
          >
            {feedback.text}
          </p>
        )}
      </div>
    </section>
  );
}
