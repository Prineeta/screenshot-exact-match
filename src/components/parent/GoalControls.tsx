import { useState } from "react";
import { Clock, Wand2 } from "lucide-react";

import { Switch } from "@/components/ui/switch";
import { buildMysteryPreview, DEFAULT_GOALS, LEARNING_GOALS, type GoalSettings } from "@/data/adaptivePreview";
import { cn } from "@/lib/utils";

/** Parent learning goals and the live preview of tomorrow's mystery they produce. */
export function GoalControls({ childName }: { childName: string }) {
  const [goals, setGoals] = useState<GoalSettings>(DEFAULT_GOALS);
  const preview = buildMysteryPreview(goals);
  const activeCount = LEARNING_GOALS.filter((goal) => goals[goal.id]).length;

  return (
    <section aria-labelledby="goals-title" className="rounded-3xl border border-border bg-card p-5 shadow-card sm:p-7">
      <p className="eyebrow text-primary">Adaptive learning goals</p>
      <h2 id="goals-title" className="mt-1 text-2xl font-bold">
        Steer what {childName} practises next
      </h2>
      <p className="mt-1 text-muted-foreground">Switch a goal on or off and tomorrow's mystery is rebuilt around it.</p>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <ul className="flex flex-col gap-3">
          {LEARNING_GOALS.map((goal) => {
            const on = goals[goal.id];
            const inputId = `goal-${goal.id}`;
            return (
              <li
                key={goal.id}
                className={cn(
                  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border-2 p-4 transition-colors",
                  on ? "border-primary bg-secondary" : "border-border bg-background",
                )}
              >
                <div className="min-w-0">
                  <label htmlFor={inputId} className="font-display text-lg font-bold">
                    {goal.label}
                  </label>
                  <p className="mt-0.5 text-sm text-muted-foreground">{goal.description}</p>
                </div>
                <Switch
                  id={inputId}
                  checked={on}
                  onCheckedChange={(checked) => setGoals((current) => ({ ...current, [goal.id]: checked }))}
                  className="h-7 w-12 [&>span]:size-6 [&>span]:data-[state=checked]:translate-x-5"
                />
              </li>
            );
          })}
        </ul>

        <div aria-live="polite" className="rounded-2xl bg-ink bg-dots p-5 text-ink-foreground" data-testid="mystery-preview">
          <p className="eyebrow flex items-center gap-1.5 text-amber">
            <Wand2 className="size-3.5" aria-hidden="true" />
            Tomorrow's Auto-Generated Mystery Preview
          </p>
          <div key={preview.title} className="animate-pop">
            <h3 className="mt-2 text-2xl font-bold">{preview.title}</h3>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
              <span>{preview.world}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden="true" />
                {preview.length}
              </span>
              <span>
                {activeCount} of {LEARNING_GOALS.length} goals active
              </span>
            </p>
            <p className="mt-3 leading-relaxed">{preview.premise}</p>
            <p className="eyebrow mt-4 text-ink-muted">Built into this case</p>
            <ul className="mt-1.5 flex flex-col gap-1.5 text-sm">
              {preview.builtIn.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber" aria-hidden="true" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
