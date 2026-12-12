import { useState, type FormEvent } from "react";
import { LockOpen, Send, Sparkles } from "lucide-react";

import { LANDING_CONTENT } from "@/config/landingContent";
import { MINI_PUZZLE } from "@/data/scenarios";
import { TIER_META } from "@/lib/tiers";
import { cn } from "@/lib/utils";
import { askWitness, type InquiryResponse } from "@/services/inquiryEngine";

const copy = LANDING_CONTENT.tester;

function resultLabel(response: InquiryResponse): string {
  if (response.reading.tier === "super") {
    return response.unlockedClueId ? copy.results.superWithClue : copy.results.super;
  }
  return copy.results[response.reading.tier];
}

/** Landing-page widget: grade a question about the jellyfish puzzle with the real engine. */
export function QuestionTester() {
  const [draft, setDraft] = useState("");
  const [asked, setAsked] = useState<string | null>(null);
  const [result, setResult] = useState<InquiryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [turn, setTurn] = useState(0);

  async function grade(question: string) {
    const text = question.trim();
    if (!text) return;
    setError(null);
    try {
      const response = await askWitness({ inquiryCase: MINI_PUZZLE, question: text, unlockedClueIds: [], turn });
      setAsked(text);
      setResult(response);
      setTurn((t) => t + 1);
    } catch {
      setResult(null);
      setError("The grader could not be reached. Please try again.");
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void grade(draft);
    setDraft("");
  }

  const clue = result?.unlockedClueId
    ? MINI_PUZZLE.clues.find((c) => c.id === result.unlockedClueId)
    : undefined;
  const tier = result ? TIER_META[result.reading.tier] : null;

  return (
    <section
      aria-labelledby="tester-title"
      className="relative overflow-hidden rounded-3xl bg-ink bg-dots p-5 text-ink-foreground shadow-lift sm:p-7"
    >
      <p className="eyebrow text-amber">{copy.eyebrow}</p>
      <h2 id="tester-title" className="mt-1 text-2xl font-bold">
        {copy.title}
      </h2>

      <p className="mt-4 rounded-2xl border border-ink-line bg-ink-raised p-4 text-[0.95rem] leading-relaxed">
        <span className="eyebrow mb-1 block text-ink-muted">Mini mystery</span>
        {copy.puzzle}
      </p>

      <p className="eyebrow mt-5 text-ink-muted">{copy.sampleLabel}</p>
      <div className="mt-2 flex flex-col gap-2">
        {[copy.weakSample, copy.strongSample].map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => void grade(sample)}
            className={cn(
              "rounded-xl border border-ink-line bg-ink-raised px-3.5 py-2.5 text-left text-sm font-medium transition-colors hover:border-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber",
              asked === sample && "border-ink-foreground",
            )}
          >
            “{sample}”
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="mt-4">
        <label htmlFor="tester-input" className="eyebrow text-ink-muted">
          {copy.inputLabel}
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="tester-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={copy.inputPlaceholder}
            maxLength={160}
            autoComplete="off"
            className="min-w-0 flex-1 rounded-xl border border-ink-line bg-ink-raised px-3.5 py-2.5 text-sm text-ink-foreground placeholder:text-ink-muted focus:border-amber focus:outline-hidden"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber px-4 py-2.5 text-sm font-bold text-ink transition-opacity disabled:opacity-40"
          >
            <Send className="size-4" aria-hidden="true" />
            {copy.submitLabel}
          </button>
        </div>
      </form>

      <div aria-live="polite" className="mt-5 min-h-36">
        {error && <p className="rounded-2xl border border-amber bg-amber-soft p-4 text-sm text-amber-ink">{error}</p>}
        {!error && !result && <p className="text-sm leading-relaxed text-ink-muted">{copy.idleHint}</p>}
        {result && tier && (
          <div key={turn} data-testid="tester-result" className={cn("animate-pop rounded-2xl border-2 p-4", tier.panel)}>
            <p className="flex items-center gap-2 font-display text-lg font-bold">
              <Sparkles className="size-5 shrink-0" aria-hidden="true" />
              {resultLabel(result)}
            </p>
            <p className="mt-1 text-xs font-medium opacity-80">You asked: “{asked}”</p>
            <p className="mt-2 text-sm leading-relaxed">{result.reply}</p>
            {clue && (
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-card p-3 text-sm text-card-foreground">
                <LockOpen className="mt-0.5 size-4 shrink-0 text-violet" aria-hidden="true" />
                <span>
                  <strong>Clue unlocked — {clue.title}:</strong> {clue.detail}
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
