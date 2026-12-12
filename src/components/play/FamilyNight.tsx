import { useEffect, useState } from "react";
import { Cpu, ListOrdered, Pause, Play, RotateCcw, ShieldQuestion, Timer, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const HUDDLE_SECONDS = 45;

const ROLES: { id: string; name: string; icon: LucideIcon; job: string; starter: string }[] = [
  {
    id: "skeptic",
    name: "The Skeptic",
    icon: ShieldQuestion,
    job: "Doubt everything. Your job is to ask how we know a clue is really true.",
    starter: "Try: “How do we know that's true — who checked it?”",
  },
  {
    id: "tech",
    name: "The Tech Whiz",
    icon: Cpu,
    job: "Follow the machines. Ask about logs, records, sensors and anything that was measured.",
    starter: "Try: “What does the log show, and does it match what people said?”",
  },
  {
    id: "timeline",
    name: "The Timeline Tracker",
    icon: ListOrdered,
    job: "Put things in order. Ask exactly when each thing happened and what came first.",
    starter: "Try: “What happened right before that, and at what time?”",
  },
];

/** Weekend Family Night: pick who leads the next question, then debate it against a 45-second clock. */
export function FamilyNight() {
  const [activeRole, setActiveRole] = useState("skeptic");
  const [secondsLeft, setSecondsLeft] = useState(HUDDLE_SECONDS);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((seconds) => {
        if (seconds <= 1) {
          setRunning(false);
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const role = ROLES.find((r) => r.id === activeRole) ?? ROLES[0];
  const done = secondsLeft === 0;
  const progress = (secondsLeft / HUDDLE_SECONDS) * 100;

  return (
    <section
      aria-labelledby="family-title"
      className="animate-pop grid gap-5 rounded-3xl border-2 border-amber bg-amber-soft p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto]"
    >
      <div className="min-w-0">
        <h2 id="family-title" className="font-display text-xl font-bold text-amber-ink">
          Weekend Family Night
        </h2>
        <p className="text-sm text-amber-ink">Tap a badge to choose who leads the next question.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {ROLES.map((item) => {
            const active = item.id === activeRole;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveRole(item.id)}
                className={cn(
                  "press flex items-center gap-2.5 rounded-2xl border-2 bg-card px-3 py-2.5 text-left font-display font-bold [--press-color:var(--amber)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-ink",
                  active ? "border-amber-ink text-foreground" : "border-amber text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-full",
                    active ? "bg-amber text-ink" : "bg-amber-soft text-amber-ink",
                  )}
                >
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                {item.name}
              </button>
            );
          })}
        </div>
        {role && (
          <p className="mt-3 text-sm leading-relaxed text-amber-ink" aria-live="polite">
            <strong>{role.name}:</strong> {role.job} <em>{role.starter}</em>
          </p>
        )}
      </div>

      <div className="flex items-center gap-4 rounded-2xl bg-card p-4 lg:w-72">
        <div
          role="timer"
          aria-label="Team Huddle countdown"
          className="relative flex size-20 shrink-0 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(var(--amber) ${progress}%, var(--muted) ${progress}%)`,
          }}
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-card font-mono text-2xl font-semibold tabular-nums">
            {secondsLeft}
          </span>
        </div>
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-display font-bold">
            <Timer className="size-4 shrink-0" aria-hidden="true" />
            Team Huddle
          </p>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {done ? "Time's up — lock in your question!" : running ? "Debate your next question…" : "45 seconds to agree on one question."}
          </p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              disabled={done}
              onClick={() => setRunning((value) => !value)}
              className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-sm font-semibold text-background disabled:opacity-40"
            >
              {running ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
              {running ? "Pause" : secondsLeft < HUDDLE_SECONDS ? "Resume" : "Start huddle"}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(HUDDLE_SECONDS);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm font-semibold"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
