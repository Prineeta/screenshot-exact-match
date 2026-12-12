import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, PartyPopper, X } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SCENARIOS, type Scenario } from "@/data/scenarios";
import { cn } from "@/lib/utils";
import { useDeducto } from "@/state/DeductoProvider";
import { MASTERY_BONUS, START_ENERGY, totalScore, type GameState } from "@/state/gameLogic";

const formatPoints = (value: number) => value.toLocaleString("en-US");

export function VictoryModal({
  open,
  onOpenChange,
  scenario,
  game,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scenario: Scenario;
  game: GameState;
}) {
  const { state, dispatch } = useDeducto();
  const answered = game.sidekick !== "pending";
  const nextScenario =
    SCENARIOS.find((s) => s.id !== scenario.id && !state.games[s.id]?.solved) ??
    SCENARIOS.find((s) => s.id !== scenario.id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-xl overflow-y-auto rounded-3xl border-2 border-foreground p-0 sm:rounded-3xl">
        <div className="bg-gradient-primary rounded-t-[1.35rem] p-6 text-primary-foreground">
          <DialogHeader>
            <p className="eyebrow flex items-center gap-1.5">
              <PartyPopper className="size-4" aria-hidden="true" />
              Case {scenario.caseNumber} solved
            </p>
            <DialogTitle className="font-display text-4xl font-extrabold">Case Closed!</DialogTitle>
            <DialogDescription className="text-base text-primary-foreground">
              {scenario.solution.summary}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="flex flex-col gap-5 px-6 pb-6">
          <dl className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-muted p-3">
              <dt className="eyebrow text-muted-foreground">Final score</dt>
              <dd className="mt-1 font-display text-2xl font-bold tabular-nums" data-testid="final-score">
                {formatPoints(totalScore(game))}
              </dd>
            </div>
            <div className="rounded-2xl bg-muted p-3">
              <dt className="eyebrow text-muted-foreground">Multiplier</dt>
              <dd className="mt-1 font-display text-2xl font-bold tabular-nums">{game.multiplier.toFixed(1)}x</dd>
            </div>
            <div className="rounded-2xl bg-muted p-3">
              <dt className="eyebrow text-muted-foreground">Energy left</dt>
              <dd className="mt-1 font-display text-2xl font-bold tabular-nums">
                {game.energy}/{START_ENERGY}
              </dd>
            </div>
          </dl>

          <section aria-labelledby="sidekick-title" className="rounded-2xl border-2 border-violet bg-violet-soft p-4">
            <h3 id="sidekick-title" className="font-display text-lg font-bold text-violet-ink">
              Rookie Sidekick Check <span className="text-sm font-semibold">· +{MASTERY_BONUS} Mastery Bonus</span>
            </h3>
            <p className="mt-1 font-semibold">Quick check: Why wasn't it {scenario.sidekick.redHerring}?</p>
            <div className="mt-3 flex flex-col gap-2">
              {scenario.sidekick.options.map((option) => {
                const isCorrect = option.id === scenario.sidekick.correctOptionId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={answered}
                    onClick={() => dispatch({ type: "sidekick", scenarioId: scenario.id, correct: isCorrect })}
                    className={cn(
                      "flex items-start gap-2 rounded-xl border-2 bg-card px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet",
                      !answered && "border-border hover:border-violet",
                      answered && isCorrect && "border-emerald bg-emerald-soft text-emerald-ink",
                      answered && !isCorrect && "border-border opacity-60",
                    )}
                  >
                    {answered && isCorrect && <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
                    {option.label}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite">
              {answered && (
                <p className="animate-pop mt-3 flex items-start gap-2 text-sm font-semibold leading-relaxed">
                  {game.sidekick === "correct" ? (
                    <Check className="mt-0.5 size-5 shrink-0 text-emerald-ink" aria-hidden="true" />
                  ) : (
                    <X className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
                  )}
                  <span>
                    {game.sidekick === "correct"
                      ? `+${MASTERY_BONUS} Mastery Bonus! `
                      : "Not this time — no bonus. "}
                    {scenario.sidekick.explanation}
                  </span>
                </p>
              )}
            </div>
          </section>

          <div className="flex flex-col gap-2 sm:flex-row">
            {nextScenario && (
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: "selectScenario", scenarioId: nextScenario.id });
                  onOpenChange(false);
                }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-bold text-primary-foreground"
              >
                Next case
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            )}
            <Link
              to="/parent"
              className="inline-flex flex-1 items-center justify-center rounded-full border-2 border-foreground px-5 py-3 font-bold transition-colors hover:bg-foreground hover:text-background"
            >
              See Parent Report
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
