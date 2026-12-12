import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Compass, Link2, MessageCircle, PencilLine, Users, X, Zap, type LucideIcon } from "lucide-react";

import { QuestionTester } from "@/components/landing/QuestionTester";
import { LANDING_CONTENT, type LandingIcon } from "@/config/landingContent";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `Deducto — ${LANDING_CONTENT.hero.headline}` },
      { name: "description", content: LANDING_CONTENT.hero.subheadline },
      { property: "og:title", content: `Deducto — ${LANDING_CONTENT.hero.headline}` },
      { property: "og:description", content: LANDING_CONTENT.hero.subheadline },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

const STEP_ICONS: Record<LandingIcon, LucideIcon> = { compass: Compass, zap: Zap, link: Link2 };
const FAMILY_ICONS = [MessageCircle, PencilLine, Users];

const primaryCta =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-base font-bold text-primary-foreground shadow-lift transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const secondaryCta =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 border-foreground px-6 py-3 text-base font-bold transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function LandingPage() {
  const { hero, howItWorks, familyPlay, comparison, closing, footer } = LANDING_CONTENT;

  return (
    <div>
      <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14 lg:pb-24 lg:pt-16">
        <div className="flex flex-col justify-center">
          <p className="flex w-fit flex-wrap items-center gap-x-3 gap-y-1 rounded-3xl border border-coral/30 bg-coral-soft px-4 py-2 text-coral-ink">
            <strong className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{hero.brand}</strong>
            <span aria-hidden="true">·</span>
            <span className="eyebrow">{hero.eyebrow}</span>
          </p>
          <h1 className="mt-4 text-[2.6rem] font-extrabold leading-[1.02] sm:text-6xl lg:text-[4.25rem]">
            {hero.headline}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">{hero.subheadline}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/play" className={primaryCta}>
              {hero.primaryCta}
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <Link to="/parent" className={secondaryCta}>
              {hero.secondaryCta}
            </Link>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-border pt-6">
            {hero.stats.map((stat) => (
              <div key={stat.label}>
                <dd className="font-display text-3xl font-bold">{stat.value}</dd>
                <dt className="mt-0.5 text-sm text-muted-foreground">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <QuestionTester />
      </section>

      <section aria-labelledby="how-title" className="border-y border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <p className="eyebrow text-primary">{howItWorks.eyebrow}</p>
          <h2 id="how-title" className="mt-2 text-3xl font-bold sm:text-4xl">
            {howItWorks.title}
          </h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {howItWorks.steps.map((step, index) => {
              const Icon = STEP_ICONS[step.icon];
              return (
                <li
                  key={step.title}
                  className="relative flex flex-col rounded-3xl border border-border bg-background p-6 shadow-card"
                >
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{step.body}</p>
                  {index < howItWorks.steps.length - 1 && (
                    <ArrowRight
                      className="absolute -right-4 top-9 z-10 hidden size-7 rounded-full border border-border bg-card p-1 text-primary md:block"
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section aria-labelledby="family-play-title" className="px-4 pt-16 sm:px-6 lg:pt-20">
        <div className="mx-auto max-w-7xl rounded-[2rem] border border-coral/30 bg-coral-soft p-6 sm:p-10 lg:p-12">
          <div className="max-w-3xl">
            <p className="eyebrow text-coral-ink">{familyPlay.eyebrow}</p>
            <h2 id="family-play-title" className="mt-3 text-3xl font-bold sm:text-4xl lg:text-5xl">{familyPlay.title}</h2>
            <p className="mt-5 text-lg leading-relaxed text-coral-ink">{familyPlay.intro}</p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {familyPlay.features.map((feature, index) => {
              const Icon = FAMILY_ICONS[index] ?? Users;
              return (
                <article key={feature.title} className="rounded-3xl border border-coral/20 bg-card p-6 shadow-card">
                  <span className="inline-flex size-12 -rotate-6 items-center justify-center rounded-2xl bg-coral text-foreground">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-xl font-bold">{feature.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{feature.body}</p>
                </article>
              );
            })}
          </div>
          <div className="mt-8 flex flex-col items-start gap-5 lg:flex-row lg:items-center lg:justify-between">
            <p className="max-w-2xl leading-relaxed text-coral-ink">{familyPlay.note}</p>
            <Link to="/play" className={`${primaryCta} shrink-0`}>
              {familyPlay.cta}<ArrowRight className="size-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="compare-title" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:py-20">
        <p className="eyebrow text-primary">{comparison.eyebrow}</p>
        <h2 id="compare-title" className="mt-2 text-3xl font-bold sm:text-4xl">
          {comparison.title}
        </h2>
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{comparison.intro}</p>

        <div className="mt-8 overflow-hidden rounded-3xl border border-border bg-card shadow-card">
          <table className="w-full table-fixed border-collapse text-left">
            <thead>
              <tr>
                <th scope="col" className="eyebrow hidden w-1/4 p-5 align-bottom text-muted-foreground sm:table-cell">
                  {comparison.rowHeader}
                </th>
                <th scope="col" className="p-4 align-bottom font-display text-base font-bold text-muted-foreground sm:p-5 sm:text-lg">
                  {comparison.chatbotLabel}
                </th>
                <th scope="col" className="bg-primary p-4 align-bottom font-display text-base font-bold text-primary-foreground sm:p-5 sm:text-lg">
                  {comparison.deductoLabel}
                </th>
              </tr>
            </thead>
            <tbody>
              {comparison.rows.map((row) => (
                <tr key={row.topic} className="border-t border-border">
                  <th scope="row" className="hidden p-5 text-sm font-semibold text-muted-foreground sm:table-cell">
                    {row.topic}
                  </th>
                  <td className="p-4 align-top sm:p-5">
                    <span className="eyebrow mb-1 block text-muted-foreground sm:hidden">{row.topic}</span>
                    <span className="flex items-start gap-2 text-muted-foreground">
                      <X className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
                      {row.chatbot}
                    </span>
                  </td>
                  <td className="bg-secondary p-4 align-top sm:p-5">
                    <span className="eyebrow mb-1 block text-secondary-foreground sm:hidden">{row.topic}</span>
                    <span className="flex items-start gap-2 font-semibold">
                      <Check className="mt-0.5 size-5 shrink-0 text-emerald-ink" aria-hidden="true" />
                      {row.deducto}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col items-start gap-6 rounded-3xl bg-gradient-primary p-8 text-primary-foreground sm:p-12 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold sm:text-4xl">{closing.title}</h2>
            <p className="mt-3 text-lg opacity-90">{closing.body}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col">
            <Link
              to="/play"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-background px-6 py-3.5 font-bold text-foreground transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
            >
              {closing.primaryCta}
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <Link
              to="/parent"
              className="inline-flex items-center justify-center rounded-full border-2 border-primary-foreground px-6 py-3 font-bold transition-colors hover:bg-primary-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background"
            >
              {closing.secondaryCta}
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted-foreground">{footer}</footer>
    </div>
  );
}
