import { BrainCircuit, Lightbulb, Zap } from "lucide-react";

import type { Scenario } from "@/data/scenarios";
import { cn } from "@/lib/utils";
import { useDeducto } from "@/state/DeductoProvider";
import { START_ENERGY, type GameState } from "@/state/gameLogic";

export function BriefingPanel({ scenario, game }: { scenario: Scenario; game: GameState }) {
  const { dispatch } = useDeducto();
  const lowEnergy = game.energy <= 3;

  return (
    <section aria-labelledby="briefing-title" className="rounded-3xl border border-border bg-card p-5 shadow-card">
      <p className="eyebrow text-skin-ink">
        Case {scenario.caseNumber} · {scenario.themeLabel}
      </p>
      <h2 id="briefing-title" className="mt-1 text-2xl font-bold leading-tight">
        {scenario.title}
      </h2>
      <h3 className="eyebrow mt-4 text-muted-foreground">The mystery</h3>
      <p className="mt-1.5 leading-relaxed">{scenario.setup.join(" ")}</p>

      <div className="mt-5 grid gap-3">
        <div className="rounded-2xl border border-border bg-background p-3">
          <p className="eyebrow flex items-center gap-1 text-muted-foreground">
            <Zap className="size-3.5" aria-hidden="true" />
            Energy
          </p>
          <p className="mt-1 font-display text-xl font-bold tabular-nums" data-testid="energy-readout">
            {game.energy} / {START_ENERGY} <span className="text-sm font-semibold text-muted-foreground">Energy</span>
          </p>
          <div
            role="meter"
            aria-label="Energy"
            aria-valuemin={0}
            aria-valuemax={START_ENERGY}
            aria-valuenow={game.energy}
            className="mt-2 flex gap-0.5"
          >
            {Array.from({ length: START_ENERGY }, (_, index) => (
              <span
                key={index}
                className={cn(
                  "h-5 flex-1 rounded-[3px] transition-colors duration-300",
                  index < game.energy ? (lowEnergy ? "bg-amber" : "bg-emerald") : "bg-muted",
                )}
              />
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-background p-3">
          <p className="eyebrow flex items-center gap-1 text-muted-foreground">
            <BrainCircuit className="size-3.5" aria-hidden="true" />
            Score multiplier
          </p>
          <p className="mt-1 font-display text-xl font-bold tabular-nums" data-testid="multiplier-readout">
            {game.multiplier.toFixed(1)}x <span className="text-sm font-semibold text-muted-foreground">Brain Power</span>
          </p>
          <p className="mt-1 text-xs leading-snug text-muted-foreground">
            {game.hintUsed ? "Nudge used — still a solid score." : "Stays at 3.0x if you never ask for a nudge."}
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={game.solved}
        onClick={() => dispatch({ type: "hint", scenarioId: scenario.id })}
        className="press mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-amber bg-amber-soft px-4 py-2.5 font-display font-bold text-amber-ink [--press-color:var(--amber)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-ink disabled:opacity-50"
      >
        <Lightbulb className="size-5" aria-hidden="true" />
        Need a Nudge?
        {!game.hintUsed && <span className="text-xs font-semibold opacity-80">(drops to 1.5x)</span>}
      </button>
      <div aria-live="polite">
        {game.hintText && (
          <p className="animate-pop mt-3 rounded-2xl bg-amber-soft p-3 text-sm leading-relaxed text-amber-ink">
            <strong>Nudge:</strong> {game.hintText}
          </p>
        )}
      </div>
    </section>
  );
}
