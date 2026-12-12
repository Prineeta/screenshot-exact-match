/** Parent learning goals and the mystery they generate for tomorrow. */

export type GoalId = "misinformation" | "oneVariable" | "causeEffect";

export interface LearningGoal {
  id: GoalId;
  label: string;
  description: string;
}

export const LEARNING_GOALS: LearningGoal[] = [
  {
    id: "misinformation",
    label: "Spotting Misinformation & Tricks",
    description: "Cases include a fake photo, an edited message, or a witness who is wrong.",
  },
  {
    id: "oneVariable",
    label: "Testing One Variable at a Time",
    description: "Cases can only be cracked by changing one thing and checking what happens.",
  },
  {
    id: "causeEffect",
    label: "Cause-and-Effect Chain Thinking",
    description: "Cases hide the cause two or three steps away from what went wrong.",
  },
];

export type GoalSettings = Record<GoalId, boolean>;

export const DEFAULT_GOALS: GoalSettings = { misinformation: true, oneVariable: false, causeEffect: true };

export interface MysteryPreview {
  title: string;
  world: string;
  premise: string;
  /** What the case is built to practise, one line per active goal. */
  builtIn: string[];
  length: string;
}

const PREVIEWS: Record<string, Omit<MysteryPreview, "builtIn">> = {
  "000": {
    title: "The Lunchroom Mix-Up",
    world: "School Mystery",
    premise:
      "Every tray of Friday pizza vanished before second lunch. A light, mixed-skills case to keep the habit going.",
    length: "12 min",
  },
  "100": {
    title: "The Photo That Lied",
    world: "Cyber Spy",
    premise:
      "A photo of a ‘shark in the town fountain’ is all over the class chat. Maya must find what in the picture proves when and where it was really taken.",
    length: "15 min",
  },
  "010": {
    title: "The Wilting Moon Garden",
    world: "Space Station",
    premise:
      "Three plant trays, one is dying. Light, water and soil all differ. Maya can only change one setting per question to find the real cause.",
    length: "15 min",
  },
  "001": {
    title: "The Domino Blackout",
    world: "School Mystery",
    premise:
      "The school play went dark at the big finale. The cause started twenty minutes earlier in a different room — Maya has to trace the chain backward.",
    length: "15 min",
  },
  "110": {
    title: "The Fake Lab Report",
    world: "Cyber Spy",
    premise:
      "A leaked report says the new energy drink makes robots faster. One number was changed. Maya re-runs the test one setting at a time to find the lie.",
    length: "17 min",
  },
  "101": {
    title: "The Rumor at Relay Station 6",
    world: "Space Station",
    premise:
      "A crew message blames the cook for a station-wide alarm. The message was edited, and the real trigger sits three steps back in the air system.",
    length: "17 min",
  },
  "011": {
    title: "The Stubborn Drawbridge",
    world: "School Mystery",
    premise:
      "The science-fair drawbridge only jams on some runs. Maya changes one part per test, then links the small causes into one chain.",
    length: "17 min",
  },
  "111": {
    title: "The Great Signal Scramble",
    world: "Cyber Spy",
    premise:
      "A doctored map sends three delivery drones to the wrong roof. Maya must spot the fake, test one drone setting at a time, and chain the real cause together.",
    length: "20 min",
  },
};

const BUILT_IN: Record<GoalId, string> = {
  misinformation: "One piece of evidence is faked — and a red-herring witness sounds very sure.",
  oneVariable: "Clues only unlock when a question changes a single thing and keeps the rest the same.",
  causeEffect: "The cause sits three links away from the problem, so each clue points to the next.",
};

export function buildMysteryPreview(goals: GoalSettings): MysteryPreview {
  const key = `${goals.misinformation ? 1 : 0}${goals.oneVariable ? 1 : 0}${goals.causeEffect ? 1 : 0}`;
  const base = PREVIEWS[key] ?? PREVIEWS["000"];
  if (!base) throw new Error("Missing default mystery preview");
  const builtIn = LEARNING_GOALS.filter((goal) => goals[goal.id]).map((goal) => BUILT_IN[goal.id]);
  return {
    ...base,
    builtIn: builtIn.length > 0 ? builtIn : ["A balanced mix of all three thinking skills at an easy level."],
  };
}
