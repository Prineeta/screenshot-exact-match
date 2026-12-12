/**
 * Every word on the About Deducto page lives in this one object.
 * Edit copy here; the page components only lay it out.
 */

export type LandingIcon = "compass" | "zap" | "link";

export interface LandingContent {
  hero: {
    brand: string;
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
  familyPlay: {
    eyebrow: string;
    title: string;
    intro: string;
    features: { title: string; body: string }[];
    note: string;
    cta: string;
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
    brand: "Meet Deducto.",
    eyebrow: "The Daily Detective Mystery for Curious Minds · Ages 9+",
    headline: "Outsmart the Mystery. Power Up Your Brain.",
    subheadline:
      "Deducto turns passive screen time into 15-minute interactive mysteries. Kids grill witnesses, weigh real evidence, and crack secrets solo or together —learning to think for themselves instead of relying on AI for answers.",
    primaryCta: "Play a Free Mystery",
    secondaryCta: "See Parent Dashboard",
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
    title: "Less scrolling. More thinking.",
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
  familyPlay: {
    eyebrow: "Solo is fun. Together is a whole new mystery.",
    title: "Big mysteries. Little screen time. Everyone in on the case.",
    intro: "Turn the kitchen table into detective HQ. Play with family or friends: use one device for the clues, then look up, talk it through, and solve the puzzle together.",
    features: [
      {
        title: "Pass the clues. Debate the theories.",
        body: "Read a witness reply aloud. Take turns asking questions, challenge each other's ideas, and agree on what the evidence really proves.",
      },
      {
        title: "Put the screen down. Keep thinking.",
        body: "Pause between questions to sketch a timeline on paper or discuss a clue over dinner. The device holds the case; your team does the detective work.",
      },
      {
        title: "Make game night a team effort.",
        body: "Try Family Night in the play console. Pick detective roles and use the 45-second Team Huddle to agree on your next question—every voice counts.",
      },
    ],
    note: "A little screen time, a lot of conversation. Shared leisure that gives curiosity, listening, and teamwork a place at the table.",
    cta: "Start a Mystery Together",
  },
  closing: {
    title: "See a kid out-think the machine.",
    body: "Play a full case in under five minutes, then watch the parent report update with what just happened.",
    primaryCta: "Launch Live Kid Demo",
    secondaryCta: "See Parent Report",
  },
  footer: "Deducto · Hackathon prototype · Mysteries run on a built-in demo engine.",
};
