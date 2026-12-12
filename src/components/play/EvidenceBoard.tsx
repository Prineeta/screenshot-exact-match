import { Lock, Sparkles } from "lucide-react";

import type { Scenario } from "@/data/scenarios";
import { cn } from "@/lib/utils";
import type { GameState } from "@/state/gameLogic";

export function EvidenceBoard({ scenario, game }: { scenario: Scenario; game: GameState }) {
  const lockedCount = scenario.clues.filter((c) => !c.starter).length;

  return (
    <section aria-labelledby="evidence-title" className="rounded-3xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="evidence-title" className="text-xl font-bold">
          Evidence Board
        </h2>
        <p className="text-sm font-semibold text-muted-foreground" data-testid="clue-count">
          {game.unlocked.length} / {lockedCount} unlocked
        </p>
      </div>
      <ul className="mt-3 flex flex-col gap-2.5">
        {scenario.clues.map((clue) => {
          const held = clue.starter || game.unlocked.includes(clue.id);
          if (!held) {
            return (
              <li
                key={`${clue.id}-locked`}
                className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-border bg-muted px-3.5 py-3 text-muted-foreground"
              >
                <Lock className="size-5 shrink-0" aria-hidden="true" />
                <span className="font-display font-bold">Clue #{clue.slot}</span>
                <span className="ml-auto text-xs">Locked — ask a sharp question</span>
              </li>
            );
          }
          const fresh = game.lastUnlocked === clue.id;
          return (
            <li
              key={clue.id}
              data-testid={`clue-${clue.slot}`}
              className={cn(
                "relative rounded-2xl border-2 px-3.5 py-3",
                clue.starter ? "border-border bg-background" : "border-skin bg-skin-soft",
                fresh && "animate-clue-flip",
              )}
            >
              {fresh && (
                <>
                  <Sparkles className="animate-sparkle pointer-events-none absolute -right-2 -top-3 size-8 text-amber" aria-hidden="true" />
                  <Sparkles className="animate-sparkle pointer-events-none absolute -left-2 bottom-0 size-6 text-violet" aria-hidden="true" />
                </>
              )}
              <p className="eyebrow text-muted-foreground">
                Clue #{clue.slot} · {clue.starter ? "Starter" : "Unlocked"}
              </p>
              <p className="mt-0.5 font-display font-bold">{clue.title}</p>
              <p className="mt-0.5 text-sm leading-relaxed">{clue.detail}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
