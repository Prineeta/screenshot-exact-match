/**
 * Every word on the Pitch & Overview page lives in this one object.
 * Edit copy here; the page components only lay it out.
 */

export type LandingIcon = "compass" | "zap" | "link";

export interface LandingContent {
  hero: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    stats: { value: string; label: string }[];
  };
  tester: {
    eyebrow: string;
    title: string;
    puzzle: string;
    sampleLabel: string;
    weakSample: string;
    strongSample: string;
    inputLabel: string;
    inputPlaceholder: string;
    submitLabel: string;
    idleHint: string;
    results: {
      surface: string;
      solid: string;
      super: string;
      superWithClue: string;
    };
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    steps: { icon: LandingIcon; title: string; body: string }[];
  };
  comparison: {
    eyebrow: string;
    title: string;
    intro: string;
    rowHeader: string;
    chatbotLabel: string;
    deductoLabel: string;
    rows: { topic: string; chatbot: string; deducto: string }[];
  };
  closing: {
    title: string;
    body: string;
    primaryCta: string;
    secondaryCta: string;
  };
  footer: string;
}

export const LANDING_CONTENT: LandingContent = {
  hero: {
    eyebrow: "The anti-atrophy inquiry game · Ages 10–12",
    headline: "Train Kids to Ask Better Questions—Before AI Thinks For Them.",
    subheadline:
      "Deducto swaps passive AI answer-engines for 15-minute detective mysteries. There is no “just tell me” button: kids only win by asking smart, investigative questions and linking real evidence.",
    primaryCta: "Launch Live Kid Demo",
    secondaryCta: "See Parent Report",
    stats: [
      { value: "15 min", label: "per mystery" },
      { value: "0", label: "instant answers" },
      { value: "3", label: "worlds to explore" },
    ],
  },
  tester: {
    eyebrow: "Try it right here",
    title: "Test a Question",
    puzzle:
      "The school aquarium's rare jellyfish vanished overnight, and the tank lid is still locked from the outside.",
    sampleLabel: "Tap a sample question",
    weakSample: "Who stole the jellyfish?",
    strongSample: "Was the water filter pipe wide enough for a jellyfish to slip through?",
    inputLabel: "Or type your own question",
    inputPlaceholder: "Ask about the tank, the lid, the filter…",
    submitLabel: "Grade it",
    idleHint: "Deducto grades every question the moment it is asked. Pick one to see how.",
    results: {
      surface: "Too Broad: -2 Energy",
      solid: "Solid Check: -1 Energy",
      super: "Great Thinking! +0 Energy Cost",
      superWithClue: "Great Clue! +0 Energy Cost, Clue Unlocked",
    },
  },
  howItWorks: {
    eyebrow: "How it works",
    title: "Three steps. No shortcuts.",
    steps: [
      {
        icon: "compass",
        title: "1. Pick Your World & Case",
        body: "Space Station, Cyber Spy or School Mystery. Each case is a short story with two starter clues and three locked ones.",
      },
      {
        icon: "zap",
        title: "2. Interrogate with Energy",
        body: "Every question costs Energy. Smart questions cost less and unlock clues; lazy ones cost more and get pushback.",
      },
      {
        icon: "link",
        title: "3. Connect the Proof",
        body: "No guessing allowed until you link real evidence. Name the cause, explain how, and point to the clue that proves it.",
      },
    ],
  },
  comparison: {
    eyebrow: "Why parents love Deducto",
    title: "Same screen time. Opposite effect.",
    intro: "A chatbot is built to end the thinking. Deducto is built to start it.",
    rowHeader: "What happens",
    chatbotLabel: "Standard AI Chatbots",
    deductoLabel: "Deducto",
    rows: [
      {
        topic: "When a kid asks",
        chatbot: "Gives instant answers",
        deducto: "Rewards deep thinking",
      },
      {
        topic: "Over time",
        chatbot: "Shrinks attention span",
        deducto: "Builds patience",
      },
      {
        topic: "For parents",
        chatbot: "Zero parent visibility",
        deducto: "Sends weekly Brain Pulse reports",
      },
    ],
  },
  closing: {
    title: "See a kid out-think the machine.",
    body: "Play a full case in under five minutes, then watch the parent report update with what just happened.",
    primaryCta: "Launch Live Kid Demo",
    secondaryCta: "See Parent Report",
  },
  footer: "Deducto · Hackathon prototype · Mysteries run on a built-in demo engine.",
};
