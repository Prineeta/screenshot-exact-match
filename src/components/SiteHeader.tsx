import { Link } from "@tanstack/react-router";
import { ChartNoAxesColumn, Gamepad2, Presentation } from "lucide-react";

import { LogoMark } from "@/components/Logo";

const TABS = [
  { to: "/", label: "About Deducto", short: "About Deducto", icon: Presentation },
  { to: "/play", label: "Kid's Play Console", short: "Play", icon: Gamepad2 },
  { to: "/parent", label: "Parent Dashboard", short: "Parents", icon: ChartNoAxesColumn },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-line bg-ink text-ink-foreground">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber">
          <LogoMark className="size-9" />
          <span className="font-display text-xl font-bold tracking-tight">Deducto</span>
          <span className="eyebrow rounded-full border border-ink-line px-2 py-0.5 text-ink-muted sm:hidden md:inline">
            Live demo
          </span>
        </Link>
        <nav aria-label="Demo views" className="grid w-full grid-cols-3 gap-1 rounded-full bg-ink-raised p-1 sm:flex sm:w-auto sm:items-center">
          {TABS.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              activeOptions={{ exact: true }}
              aria-label={tab.label}
              className="flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-ink-muted transition-colors hover:text-ink-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber data-[status=active]:bg-background data-[status=active]:text-foreground sm:px-4"
            >
              <tab.icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="hidden lg:inline">{tab.label}</span>
              <span className="lg:hidden">{tab.short}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
