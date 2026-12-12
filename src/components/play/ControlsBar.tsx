import { ChevronDown, RotateCcw, User, Users } from "lucide-react";

import { SCENARIOS, type SkinId } from "@/data/scenarios";
import { SKIN_ORDER, SKINS } from "@/lib/skins";
import { cn } from "@/lib/utils";
import { useDeducto, type PlayMode } from "@/state/DeductoProvider";

const MODES: { id: PlayMode; label: string; icon: typeof User }[] = [
  { id: "solo", label: "Solo Detective", icon: User },
  { id: "family", label: "Weekend Family Night", icon: Users },
];

export function ControlsBar() {
  const { state, dispatch } = useDeducto();

  return (
    <div className="grid gap-4 rounded-3xl border border-border bg-card p-4 shadow-card lg:grid-cols-[minmax(0,1.1fr)_auto_auto] lg:items-end">
      <div className="min-w-0">
        <label htmlFor="case-select" className="eyebrow text-muted-foreground">
          Choose your case
        </label>
        <div className="mt-1.5 flex gap-2">
          <div className="relative min-w-0 flex-1">
            <select
              id="case-select"
              value={state.activeScenarioId}
              onChange={(event) => dispatch({ type: "selectScenario", scenarioId: event.target.value })}
              className="w-full appearance-none truncate rounded-xl border-2 border-foreground bg-background py-2.5 pl-3.5 pr-10 font-display text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {SCENARIOS.map((scenario) => (
                <option key={scenario.id} value={scenario.id}>
                  Case {scenario.caseNumber}: {scenario.title}
                  {state.games[scenario.id]?.solved ? " ✓" : ""}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={() => dispatch({ type: "reset", scenarioId: state.activeScenarioId })}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-border px-3 text-sm font-semibold text-muted-foreground transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Restart case</span>
            <span className="sr-only sm:hidden">Restart case</span>
          </button>
        </div>
      </div>

      <fieldset className="min-w-0">
        <legend className="eyebrow text-muted-foreground">Theme skin</legend>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {SKIN_ORDER.map((id: SkinId) => {
            const skin = SKINS[id];
            const active = state.skin === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => dispatch({ type: "setSkin", skin: id })}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  active
                    ? "border-skin bg-skin-soft text-skin-ink"
                    : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
                )}
              >
                <skin.icon className="size-4" aria-hidden="true" />
                {skin.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="min-w-0">
        <legend className="eyebrow text-muted-foreground">Mode</legend>
        <div className="mt-1.5 grid w-full grid-cols-2 rounded-3xl bg-muted p-1 sm:inline-flex sm:w-auto sm:rounded-full">
          {MODES.map((mode) => {
            const active = state.mode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                onClick={() => dispatch({ type: "setMode", mode: mode.id })}
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-left text-sm font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  active ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <mode.icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
