import { useEffect, useRef, useState, type FormEvent } from "react";
import { LockOpen, MessageCircleQuestion, Radio, Send } from "lucide-react";

import type { Scenario, SkinId } from "@/data/scenarios";
import { SKINS } from "@/lib/skins";
import { TIER_META } from "@/lib/tiers";
import { cn } from "@/lib/utils";
import { askWitness, gradeQuestion } from "@/services/inquiryEngine";
import { useDeducto } from "@/state/DeductoProvider";
import { heldClueIds, type ChatMessage, type GameState } from "@/state/gameLogic";

const THINKING_MS = 450;

function energyText(cost: number): string {
  return cost === 0 ? "0 Energy" : `-${cost} Energy`;
}

function Message({ message, scenario }: { message: ChatMessage; scenario: Scenario }) {
  if (message.from === "kid") {
    const tier = message.tier ? TIER_META[message.tier] : null;
    return (
      <li className="flex flex-col items-end gap-1">
        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-background px-3.5 py-2.5 text-[0.95rem] text-foreground">
          {message.text}
        </p>
        {tier && message.energyCost !== undefined && (
          <span className={cn("eyebrow rounded-full border px-2 py-0.5", tier.pillOnInk)}>
            {tier.name} · {energyText(message.energyCost)}
          </span>
        )}
      </li>
    );
  }
  if (message.from === "system") {
    return (
      <li className="rounded-2xl border border-amber/60 px-3.5 py-2.5 text-sm text-amber">{message.text}</li>
    );
  }
  const clue = message.unlockedClueId ? scenario.clues.find((c) => c.id === message.unlockedClueId) : undefined;
  return (
    <li className="flex flex-col items-start gap-1.5">
      <p
        className={cn(
          "max-w-[88%] rounded-2xl rounded-bl-md border px-3.5 py-2.5 font-mono text-[0.85rem] leading-relaxed",
          message.pushback ? "border-amber/60 bg-ink-raised text-amber" : "border-ink-line bg-ink-raised",
        )}
      >
        {message.text}
      </p>
      {clue && (
        <p className="animate-pop inline-flex items-center gap-1.5 rounded-full bg-skin-soft px-3 py-1 text-sm font-bold text-skin-ink">
          <LockOpen className="size-4" aria-hidden="true" />
          Clue #{clue.slot} unlocked: {clue.title}
        </p>
      )}
    </li>
  );
}

export function ChatPanel({ scenario, game, skin }: { scenario: Scenario; game: GameState; skin: SkinId }) {
  const { dispatch } = useDeducto();
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const skinMeta = SKINS[skin];

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [game.messages.length, pending]);

  const held = heldClueIds(scenario, game);
  const reading = draft.trim() ? gradeQuestion(scenario, draft, held) : null;
  const meter = reading ? TIER_META[reading.tier] : null;

  async function send(question: string) {
    const text = question.trim();
    if (!text || pending || game.solved) return;
    setPending(true);
    setError(null);
    try {
      const [response] = await Promise.all([
        askWitness({ inquiryCase: scenario, question: text, unlockedClueIds: held, turn: game.questionsAsked }),
        new Promise((resolve) => window.setTimeout(resolve, THINKING_MS)),
      ]);
      dispatch({ type: "answer", scenarioId: scenario.id, question: text, response });
      setDraft("");
    } catch {
      setError(`${scenario.witnessName} can't answer right now. Your Energy is safe — please try again.`);
    } finally {
      setPending(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void send(draft);
  }

  return (
    <section
      aria-labelledby="chat-title"
      className="flex min-h-[38rem] flex-col overflow-hidden rounded-3xl bg-ink text-ink-foreground shadow-card lg:h-[calc(100vh-13rem)] lg:max-h-[52rem]"
    >
      <header className="flex items-center justify-between gap-3 border-b border-ink-line px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="eyebrow flex items-center gap-1.5 text-ink-muted">
            <Radio className="size-3.5 text-skin" aria-hidden="true" />
            {skinMeta.terminal}
          </p>
          <h2 id="chat-title" className="truncate text-lg font-bold">
            {scenario.witnessName} <span className="font-sans text-sm font-medium text-ink-muted">· {scenario.witnessRole}</span>
          </h2>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-skin-soft px-3 py-1.5 text-xs font-bold text-skin-ink">
          <skinMeta.icon className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{skinMeta.badge}</span>
        </span>
      </header>

      <div ref={scrollRef} className="bg-dots flex-1 overflow-y-auto px-4 py-4 sm:px-5" tabIndex={0} aria-label="Conversation">
        <ol className="flex flex-col gap-3" aria-live="polite">
          {game.messages.map((message) => (
            <Message key={message.id} message={message} scenario={scenario} />
          ))}
          {pending && (
            <li className="flex items-center gap-1 font-mono text-sm text-ink-muted" aria-label={`${scenario.witnessName} is answering`}>
              <span className="animate-typing size-2 rounded-full bg-ink-muted" />
              <span className="animate-typing size-2 rounded-full bg-ink-muted [animation-delay:150ms]" />
              <span className="animate-typing size-2 rounded-full bg-ink-muted [animation-delay:300ms]" />
            </li>
          )}
        </ol>
      </div>

      <div className="border-t border-ink-line bg-ink px-4 py-3 sm:px-5">
        {game.solved ? (
          <p className="rounded-2xl bg-emerald-soft px-4 py-3 text-center font-display font-bold text-emerald-ink">
            Case closed! Pick another case above, or restart this one.
          </p>
        ) : (
          <>
            <p className="eyebrow text-ink-muted">Quick-demo questions</p>
            <div className="mt-1.5 flex flex-col gap-1.5">
              {scenario.chips.map((chip) => (
                <button
                  key={chip.text}
                  type="button"
                  disabled={pending}
                  onClick={() => void send(chip.text)}
                  className="flex items-center gap-2 rounded-xl border border-ink-line bg-ink-raised px-3 py-2 text-left text-sm transition-colors hover:border-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber disabled:opacity-50"
                >
                  <span className={cn("size-2 shrink-0 rounded-full", chip.kind === "weak" ? "bg-amber" : "bg-violet")} aria-hidden="true" />
                  <span className="min-w-0">{chip.text}</span>
                </button>
              ))}
            </div>

            <div className="mt-3" aria-live="polite" data-testid="strength-meter">
              <div className="flex items-center gap-2">
                <div className="flex gap-1" aria-hidden="true">
                  {[1, 2, 3].map((level) => (
                    <span
                      key={level}
                      className={cn(
                        "h-2 w-7 rounded-full transition-colors",
                        meter && level <= meter.level ? meter.fill : "bg-ink-line",
                      )}
                    />
                  ))}
                </div>
                <p className={cn("text-sm font-bold", meter ? meter.onInk : "text-ink-muted")}>
                  {meter ? meter.meterLabel : "Question Strength — start typing to see it"}
                </p>
              </div>
            </div>

            <form onSubmit={onSubmit} className="mt-2 flex gap-2">
              <label htmlFor="question-input" className="sr-only">
                Ask {scenario.witnessName} a question
              </label>
              <div className="relative min-w-0 flex-1">
                <MessageCircleQuestion className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
                <input
                  id="question-input"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder={`Ask ${scenario.witnessName} a question…`}
                  maxLength={200}
                  autoComplete="off"
                  className="w-full rounded-2xl border-2 border-ink-line bg-ink-raised py-3 pl-10 pr-3 text-ink-foreground placeholder:text-ink-muted focus:border-skin focus:outline-hidden"
                />
              </div>
              <button
                type="submit"
                disabled={!draft.trim() || pending}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-skin px-4 font-display font-bold text-ink transition-opacity disabled:opacity-40"
              >
                <Send className="size-4" aria-hidden="true" />
                Ask
              </button>
            </form>
            {error && (
              <p role="alert" className="mt-2 text-sm text-amber">
                {error}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
