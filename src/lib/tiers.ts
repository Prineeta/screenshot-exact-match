import type { QuestionTier } from "@/services/inquiryEngine";

/** Labels and colors for the three question strengths, shared by the meter, chat and landing widget. */
export const TIER_META: Record<
  QuestionTier,
  {
    name: string;
    meterLabel: string;
    level: 1 | 2 | 3;
    /** Tinted panel on a light background. */
    panel: string;
    /** Solid fill for meter bars and dots. */
    fill: string;
    /** Text color on dark surfaces. */
    onInk: string;
    /** Outline pill on dark surfaces. */
    pillOnInk: string;
  }
> = {
  surface: {
    name: "Surface Question",
    meterLabel: "Surface Question — Costs 2 Energy",
    level: 1,
    panel: "border-amber bg-amber-soft text-amber-ink",
    fill: "bg-amber",
    onInk: "text-amber",
    pillOnInk: "border-amber/60 text-amber",
  },
  solid: {
    name: "Solid Clue Check",
    meterLabel: "Solid Clue Check — Costs 1 Energy",
    level: 2,
    panel: "border-cyan bg-cyan-soft text-cyan-ink",
    fill: "bg-cyan",
    onInk: "text-cyan",
    pillOnInk: "border-cyan/60 text-cyan",
  },
  super: {
    name: "Super Detective Question",
    meterLabel: "Super Detective Question — 0 Energy Cost!",
    level: 3,
    panel: "border-violet bg-violet-soft text-violet-ink",
    fill: "bg-violet",
    onInk: "text-violet-soft",
    pillOnInk: "border-violet text-violet-soft",
  },
};
