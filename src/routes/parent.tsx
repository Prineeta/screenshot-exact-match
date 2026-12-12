import { createFileRoute, ClientOnly, Link } from "@tanstack/react-router";
import { HandHelping, Hourglass, Lightbulb, Radio, ScanEye, Target, TrendingUp, Utensils, type LucideIcon } from "lucide-react";

import { GrowthTrend, SkillRadar } from "@/components/parent/CognitiveCharts";
import { GoalControls } from "@/components/parent/GoalControls";
import { BASELINE, computeParentReport } from "@/lib/parentMetrics";
import { useDeducto } from "@/state/DeductoProvider";

const description =
  "The Deducto parent dashboard: a weekly Brain Pulse digest, four cognitive health metrics and learning goals that shape tomorrow's mystery.";

export const Route = createFileRoute("/parent")({
  head: () => ({
    meta: [
      { title: "Parent Dashboard — Deducto" },
      { name: "description", content: description },
      { property: "og:title", content: "Parent Dashboard — Deducto" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ParentDashboard,
});

/** One dinner prompt per case, used once that case has been solved in this session. */
const DINNER_PROMPTS: Record<string, string> = {
  trophy: "“Everyone at school was sure the trophy was stolen. What made you think it might not be a theft at all?”",
  mars: "“The lights and the solar panels both looked guilty. How did you prove it wasn't them?”",
  cheat: "“If a video looks real, how could you check when it was really made?”",
};
const DEFAULT_DINNER_PROMPT = "“What's one question you asked this week that changed what you thought was true?”";

function ChartFallback() {
  return <div className="h-full w-full animate-pulse rounded-2xl bg-muted" aria-hidden="true" />;
}

function ParentDashboard() {
  const { state } = useDeducto();
  const report = computeParentReport(state.session);
  const { childName, childAge } = BASELINE;
  const lastSolved = state.session.solved.at(-1);
  const dinnerPrompt = (lastSolved ? DINNER_PROMPTS[lastSolved.scenarioId] : undefined) ?? DEFAULT_DINNER_PROMPT;

  const metrics: { label: string; value: string; raw: number; note: string; icon: LucideIcon; bar: string }[] = [
    { label: "Question Precision", value: `${report.precision}/100`, raw: report.precision, note: "Asking targeted vs. vague questions.", icon: Target, bar: "bg-primary" },
    { label: "Patience Before Guessing", value: `${report.patience}/100`, raw: report.patience, note: "Gathering proof instead of jumping to conclusions.", icon: Hourglass, bar: "bg-emerald" },
    { label: "Spotting False Clues", value: `${report.falseClues}/100`, raw: report.falseClues, note: "Catching red herrings and timeline tricks.", icon: ScanEye, bar: "bg-amber" },
    { label: "No-Hint Independence", value: `${report.independence}%`, raw: report.independence, note: "Solved without using the Nudge button.", icon: HandHelping, bar: "bg-cyan" },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
        <div className="min-w-0">
          <p className="eyebrow text-primary">Parent Command Center</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
            {childName}, Age {childAge}
          </h1>
        </div>
        <p
          data-testid="live-status"
          className={
            report.hasLiveData
              ? "inline-flex items-center gap-1.5 rounded-full bg-emerald-soft px-3 py-1.5 text-sm font-bold text-emerald-ink"
              : "inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm font-semibold text-muted-foreground"
          }
        >
          <Radio className="size-4 shrink-0" aria-hidden="true" />
          {report.hasLiveData ? `Updated live · ${report.questionsToday} questions today` : "Sample week"}
        </p>
      </header>

      {!report.hasLiveData && (
        <p className="rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          These numbers are {childName}'s sample week.{" "}
          <Link to="/play" className="font-bold text-primary underline underline-offset-4">
            Play a case in the Kid's Play Console
          </Link>{" "}
          and this report updates with what just happened.
        </p>
      )}

      <section aria-labelledby="pulse-title" className="overflow-hidden rounded-3xl bg-ink bg-dots text-ink-foreground shadow-lift">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <p className="eyebrow text-amber">Sunday “Brain Pulse” Digest</p>
            <h2 id="pulse-title" className="mt-3 text-3xl font-bold leading-tight sm:text-4xl" data-testid="pulse-headline">
              {childName}'s Deep Questioning jumped{" "}
              <span className="text-emerald">+{report.deepQuestioningJump}%</span> this week across{" "}
              {report.mysteriesThisWeek} mysteries.
            </h2>
            <p className="mt-4 flex items-center gap-2 text-ink-muted">
              <TrendingUp className="size-5 shrink-0 text-emerald" aria-hidden="true" />
              She is asking more “why” and “what if” questions and fewer “just tell me” ones.
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <section aria-labelledby="learning-highlight-title" className="rounded-2xl border border-ink-line bg-ink-raised p-5" data-testid="learning-highlight">
              <p className="eyebrow flex items-center gap-1.5 text-ink-muted">
                <Lightbulb className="size-3.5" aria-hidden="true" />
                Critical Thinking Milestone
              </p>
              <h3 id="learning-highlight-title" className="mt-2 font-display text-xl font-semibold leading-snug">
                Building patience before decisions.
              </h3>
              <p className="mt-2 text-sm text-ink-muted">
                Learning to gather proof, question assumptions, and think things through instead of rushing to an answer.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-emerald-soft px-3 py-1.5 text-emerald-ink">Patience · {report.patience}/100</span>
                <span className="rounded-full bg-amber-soft px-3 py-1.5 text-amber-ink">Solved without hints · {report.independence}%</span>
              </div>
            </section>
            <div className="rounded-2xl bg-amber p-5 text-ink">
              <p className="eyebrow flex items-center gap-1.5">
                <Utensils className="size-3.5" aria-hidden="true" />
                Dinner-table conversation starter
              </p>
              <p className="mt-1.5 font-semibold leading-relaxed">Ask {childName} tonight: {dinnerPrompt}</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="metrics-title" className="flex flex-col gap-4">
        <div>
          <p className="eyebrow text-primary">Cognitive health</p>
          <h2 id="metrics-title" className="mt-1 text-2xl font-bold">
            Four thinking habits, measured every case
          </h2>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <li key={metric.label} className="rounded-3xl border border-border bg-card p-5 shadow-card">
              <p className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <metric.icon className="size-4 shrink-0" aria-hidden="true" />
                {metric.label}
              </p>
              <p className="mt-2 font-display text-4xl font-bold tabular-nums" data-testid={`metric-${metric.label}`}>
                {metric.value}
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div className={`h-full rounded-full ${metric.bar}`} style={{ width: `${metric.raw}%` }} />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{metric.note}</p>
            </li>
          ))}
        </ul>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <figure className="rounded-3xl border border-border bg-card p-5 shadow-card">
            <figcaption className="font-display text-lg font-bold">Skill shape: now vs. 6 weeks ago</figcaption>
            <div className="mt-2 h-72">
              <ClientOnly fallback={<ChartFallback />}>
                <SkillRadar report={report} />
              </ClientOnly>
            </div>
          </figure>
          <figure className="rounded-3xl border border-border bg-card p-5 shadow-card">
            <figcaption className="font-display text-lg font-bold">6-week growth trend</figcaption>
            <div className="mt-2 h-72">
              <ClientOnly fallback={<ChartFallback />}>
                <GrowthTrend report={report} />
              </ClientOnly>
            </div>
          </figure>
        </div>
      </section>

      <GoalControls childName={childName} />
    </div>
  );
}
