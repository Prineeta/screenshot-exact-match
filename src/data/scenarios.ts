/**
 * All mystery content lives here: setups, clue cards, the topics the witness can talk
 * about (with their keyword triggers), red herrings and the solution options.
 * The inquiry engine reads this data; no case text is hard-coded in UI components.
 */

export type SkinId = "school" | "space" | "cyber";

export interface Clue {
  id: string;
  /** Number shown on the Evidence Board, 1-5. */
  slot: number;
  title: string;
  detail: string;
  starter: boolean;
  /** Shown when the player presses "Need a Nudge?" while this clue is still locked. */
  nudge?: string;
}

export interface Topic {
  id: string;
  /** Single words match whole words (longer ones also match as a word start); phrases match as written. */
  keywords: string[];
  /** Clue this topic unlocks when the question is specific enough. */
  clueId?: string;
  /** Full answer for a specific question. */
  reply: string;
  /** Answer for a question that touches the topic but is too vague to earn the clue. */
  vagueReply: string;
}

export interface SampleChip {
  text: string;
  kind: "weak" | "strong";
}

export interface SolutionOption {
  id: string;
  label: string;
}

/** The part of a case the inquiry engine needs. The landing-page mini puzzle uses it too. */
export interface InquiryCase {
  id: string;
  witnessName: string;
  clues: Clue[];
  topics: Topic[];
  /** Extra answer-seeking patterns for this case, matched against lower-cased text without punctuation. */
  lazyPatterns: string[];
  /** In-character pushback lines for lazy, answer-seeking questions. */
  pushbacks: string[];
  /** Lines for questions that match nothing in the case. */
  fallbacks: string[];
}

export interface Scenario extends InquiryCase {
  caseNumber: number;
  title: string;
  themeLabel: string;
  skin: SkinId;
  witnessRole: string;
  /** Three short sentences, 5th-6th grade reading level. */
  setup: [string, string, string];
  opening: string;
  chips: [SampleChip, SampleChip, SampleChip];
  solution: {
    suspects: SolutionOption[];
    methods: SolutionOption[];
    correctSuspectId: string;
    correctMethodId: string;
    /** Clue cards that count as real proof for the correct answer. */
    proofClueIds: string[];
    summary: string;
  };
  sidekick: {
    redHerring: string;
    options: SolutionOption[];
    correctOptionId: string;
    explanation: string;
  };
}

export const SCENARIOS: Scenario[] = [
  {
    id: "trophy",
    caseNumber: 1,
    title: "The Vanishing Championship Trophy",
    themeLabel: "School / Sports Mystery",
    skin: "school",
    witnessName: "Ms. Ortiz",
    witnessRole: "Front Office Secretary",
    setup: [
      "The robotics team's championship trophy disappeared from its locked glass case between 3:00 PM and 4:00 PM.",
      "Only three people have a key: Coach Miller, Janitor Bob, and Student Captain Leo.",
      "The whole school thinks it was stolen, and the awards assembly is tomorrow morning.",
    ],
    opening:
      "Hi, Detective. I sit right across from the trophy case all day, so I notice things. Ask me about what I saw, heard, or wrote down — but I won't do your thinking for you.",
    clues: [
      {
        id: "trophy-1",
        slot: 1,
        title: "No forced entry",
        detail: "The glass case is locked and has no scratches. Whoever opened it used a key.",
        starter: true,
      },
      {
        id: "trophy-2",
        slot: 2,
        title: "Three keyholders",
        detail: "Coach Miller, Janitor Bob, and Student Captain Leo each carry a key to the case.",
        starter: true,
      },
      {
        id: "trophy-3",
        slot: 3,
        title: "Puddle and ceiling stain",
        detail:
          "There is a small puddle inside the case and a fresh brown stain on the ceiling tile right above it.",
        starter: false,
        nudge: "Look at the case itself, not the people. Is anything wet, stained, or damaged around it?",
      },
      {
        id: "trophy-4",
        slot: 4,
        title: "Janitor Bob's work log",
        detail: "Bob's log reads: “3:15 PM — leaking ceiling pipe, main hall. Repair started.”",
        starter: false,
        nudge: "Adults at school write down their jobs. Whose notes could tell you what happened at a certain time?",
      },
      {
        id: "trophy-5",
        slot: 5,
        title: "Leo's alibi",
        detail:
          "Leo was at soccer practice from 2:45 PM to 4:30 PM. The whole team and Coach Reyes saw him.",
        starter: false,
        nudge: "Pick one keyholder and test them: where exactly were they between 3:00 and 4:00?",
      },
    ],
    topics: [
      {
        id: "water",
        keywords: ["water", "puddle", "wet", "leak", "drip", "ceiling", "stain", "damage", "pipe", "floor", "roof", "rain"],
        clueId: "trophy-3",
        reply:
          "Now that you mention it — yes. There's a little puddle on the bottom shelf of the case, and the ceiling tile above it has a fresh brown stain. I heard dripping around three o'clock.",
        vagueReply: "Hmm, something about the hallway did seem off today. What exactly are you wondering about?",
      },
      {
        id: "bob-log",
        keywords: ["log", "logbook", "record", "repair", "fix", "work order", "notes", "wrote", "3:15", "schedule", "clipboard", "job"],
        clueId: "trophy-4",
        reply:
          "Bob writes every job on his clipboard. I checked it for you: “3:15 PM — leaking ceiling pipe, main hall. Repair started.” That's the hall with the trophy case.",
        vagueReply: "Bob keeps a clipboard of his jobs. What would you want to check on it, and for what time?",
      },
      {
        id: "leo",
        keywords: ["leo", "captain", "soccer", "practice", "alibi", "student", "field"],
        clueId: "trophy-5",
        reply:
          "Leo signed out for soccer at 2:45. Coach Reyes says he was on the field until 4:30 and never left. Twenty teammates saw him.",
        vagueReply: "Leo is a good kid. If you want to test him, ask me something I can actually check.",
      },
      {
        id: "bob",
        keywords: ["bob", "janitor", "custodian", "closet", "supply"],
        reply:
          "Bob has worked here eleven years. He was in and out of the supply closet all afternoon with a bucket and tools. He writes every job in his work log, you know.",
        vagueReply: "Bob was busy today. Ask me something exact about what he was doing.",
      },
      {
        id: "coach",
        keywords: ["coach", "miller", "teacher"],
        reply:
          "Coach Miller was running the robotics club meeting in Room 12 from 2:50 until after 4:00. Fourteen students were with her the whole time.",
        vagueReply: "Coach Miller loves that trophy. What do you want to check about her?",
      },
      {
        id: "key",
        keywords: ["key", "lock", "locked", "unlock", "glass", "broken", "scratch"],
        reply:
          "The case was locked again when we found it empty, and the glass isn't scratched. So someone with a key opened it, then locked it back up. A thief in a hurry doesn't usually do that.",
        vagueReply: "The case locks with a key. What about the lock are you testing?",
      },
      {
        id: "camera",
        keywords: ["camera", "video", "footage", "security", "witness", "saw", "see"],
        reply:
          "The hallway camera has been broken since Monday. But I did see someone carrying a bucket past my window a little after three.",
        vagueReply: "No working camera, I'm afraid. Ask me about something I saw myself.",
      },
    ],
    lazyPatterns: ["\\bwhere (is|did|was) (it|the trophy)( go| now)?\\b", "\\bwho has (it|the trophy)\\b"],
    pushbacks: [
      "Nice try, Detective! If I just told you, you wouldn't be a detective. Ask me about something I could have seen or written down.",
      "I can't hand you the answer. Try testing one idea: a person, a time, or something strange near the case.",
      "That's the big question — and it's your job to crack it. What small fact would help you get there?",
    ],
    fallbacks: [
      "I'm not sure what you mean. Try asking about the case, the hallway, a time, or one of the three keyholders.",
      "That doesn't ring a bell. Think about what you can see around the trophy case and ask about that.",
    ],
    chips: [
      { text: "Who stole the trophy?", kind: "weak" },
      { text: "What if nobody stole it — was there any water or damage near the case?", kind: "strong" },
      { text: "Why would Janitor Bob open the case at 3:15 — what does his work log say?", kind: "strong" },
    ],
    solution: {
      suspects: [
        { id: "coach", label: "Coach Miller" },
        { id: "bob", label: "Janitor Bob" },
        { id: "leo", label: "Student Captain Leo" },
        { id: "outsider", label: "A visitor from a rival school" },
      ],
      methods: [
        { id: "sell", label: "Stole it to sell it" },
        { id: "prank", label: "Hid it as a prank before the assembly" },
        { id: "leak", label: "Moved it to keep it safe from a leaking pipe" },
        { id: "polish", label: "Took it home to polish it" },
      ],
      correctSuspectId: "bob",
      correctMethodId: "leak",
      proofClueIds: ["trophy-3", "trophy-4"],
      summary:
        "Nobody stole anything! A ceiling pipe was dripping onto the trophy, so Janitor Bob moved it to the supply closet while he fixed the leak.",
    },
    sidekick: {
      redHerring: "Student Captain Leo",
      options: [
        { id: "a", label: "He was at soccer practice the whole hour, and his whole team saw him." },
        { id: "b", label: "He is the team captain, so he would never do it." },
        { id: "c", label: "He lost his key last week." },
      ],
      correctOptionId: "a",
      explanation:
        "Being captain isn't proof. His alibi is: he was on the soccer field from 2:45 to 4:30 with twenty witnesses.",
    },
  },
  {
    id: "mars",
    caseNumber: 2,
    title: "The Mars Greenhouse Power Drain",
    themeLabel: "Space Station",
    skin: "space",
    witnessName: "HAB-9",
    witnessRole: "Station Computer",
    setup: [
      "Base Commander Nova sees that the Mars greenhouse battery is draining twice as fast every night.",
      "The solar panels are clean, and all the grow-lights switch off at sunset.",
      "If the battery runs out, the crew's food plants will freeze.",
    ],
    opening:
      "HAB-9 online. I hold every power, heat and light log on this base. Query my data, Detective — I report facts, not conclusions.",
    clues: [
      {
        id: "mars-1",
        slot: 1,
        title: "Clean solar panels",
        detail: "The panels were dusted yesterday. The battery reaches a full 100% charge by sunset.",
        starter: true,
      },
      {
        id: "mars-2",
        slot: 2,
        title: "Double the drain",
        detail: "The battery used to lose 20% overnight. This week it loses 40% every night.",
        starter: true,
      },
      {
        id: "mars-3",
        slot: 3,
        title: "Midnight power spike",
        detail:
          "The extra power use happens only between midnight and 4 AM — the coldest hours on Mars.",
        starter: false,
        nudge: "The drain isn't the same all night. Ask exactly when the extra power is used.",
      },
      {
        id: "mars-4",
        slot: 4,
        title: "Grow-lights at zero",
        detail: "The grow-light circuit draws 0 watts from sunset to sunrise. The lights really are off.",
        starter: false,
        nudge: "Everyone says the lights are off. Did anyone test it? Ask how much power they really draw at night.",
      },
      {
        id: "mars-5",
        slot: 5,
        title: "Heater at 100%",
        detail:
          "The backup heater's thermal log shows 100% output all night, even though the thermostat is set to low.",
        starter: false,
        nudge: "What machine wakes up when it gets cold? Ask to see what it has been doing at night.",
      },
    ],
    topics: [
      {
        id: "timing",
        keywords: ["when", "time", "hour", "hours", "midnight", "spike", "timeline", "graph", "exactly", "clock", "pattern", "certain"],
        clueId: "mars-3",
        reply:
          "Power graph loaded. The extra drain is not spread across the night. It spikes between 00:00 and 04:00 — the coldest four hours of the Martian night.",
        vagueReply: "I log power use every minute. State what time window you want to compare.",
      },
      {
        id: "lights",
        keywords: ["light", "lights", "grow", "lamp", "lamps", "led", "bulb", "sunset"],
        clueId: "mars-4",
        reply:
          "Grow-light circuit check: 0 watts from sunset to sunrise, every night this week. The lights are truly off.",
        vagueReply: "The grow-lights are on a timer. State what you want me to measure about them.",
      },
      {
        id: "heater",
        keywords: ["heater", "heat", "heating", "thermostat", "thermal", "sensor", "warm", "backup", "temperature", "freezing", "cold", "frozen"],
        clueId: "mars-5",
        reply:
          "Backup heater thermal log: 100% output from midnight until sunrise. That is odd — the thermostat is set to LOW. The heater's temperature sensor has reported the same number, -90°C, for six nights without changing.",
        vagueReply: "The greenhouse has a backup heater for cold nights. State what you want me to check on it.",
      },
      {
        id: "panels",
        keywords: ["solar", "panel", "panels", "dust", "sun", "charge", "charging"],
        reply:
          "Solar panels were cleaned yesterday and reach full output by noon. The battery hits 100% before sunset. Charging is not the problem.",
        vagueReply: "The solar panels work in daylight only. What about them do you want tested?",
      },
      {
        id: "battery",
        keywords: ["battery", "old", "broken", "damaged", "worn"],
        reply:
          "Battery health test: 98%. It stores power correctly. Something is using that power — the battery is not losing it by itself.",
        vagueReply: "The battery is the thing being drained. Ask me about what could be using its power.",
      },
      {
        id: "pump",
        keywords: ["pump", "pumps", "watering", "irrigation", "fan", "fans"],
        reply:
          "Water pumps and fans run on a daytime timer only. Both show 0 watts after sunset.",
        vagueReply: "Pumps and fans are on timers. State which one and what time.",
      },
      {
        id: "crew",
        keywords: ["crew", "nova", "commander", "someone", "astronaut", "person", "people"],
        reply:
          "Door log: nobody has entered the greenhouse after sunset this week. All crew were in their bunks by 22:00.",
        vagueReply: "The crew sleeps at night. State what you want me to check in the door log.",
      },
    ],
    lazyPatterns: [
      "\\bwhat(s| is| was) (draining|causing|using|wrong|the problem|broken)\\b",
      "\\bwhy is the battery (draining|dying|low|empty)\\b",
    ],
    pushbacks: [
      "Request denied. I store data, not answers. Ask me to check one system, one time, or one number.",
      "I cannot compute a conclusion for you, Detective. Which log should I open: power, heat, light, or doors?",
      "That query is too big. Break it down — what single thing could you test first?",
    ],
    fallbacks: [
      "No matching data found. Try asking about a system on the base, a time of night, or a power reading.",
      "Query not understood. I can check lights, heaters, panels, pumps, the battery and door logs.",
    ],
    chips: [
      { text: "What is draining the battery?", kind: "weak" },
      { text: "What if the drain only happens at certain hours — when exactly does the power spike?", kind: "strong" },
      { text: "Why would the heater run if the thermostat is set low — what does its thermal log show?", kind: "strong" },
    ],
    solution: {
      suspects: [
        { id: "panels", label: "Dusty solar panels" },
        { id: "lights", label: "Grow-lights left on" },
        { id: "heater", label: "The backup heater" },
        { id: "battery", label: "A worn-out battery" },
      ],
      methods: [
        { id: "timer", label: "A timer was set to the wrong hours" },
        { id: "sensor", label: "A stuck temperature sensor keeps it running at full blast all night" },
        { id: "storm", label: "Dust storms block the charging" },
        { id: "crew", label: "A crew member secretly plugs in gadgets" },
      ],
      correctSuspectId: "heater",
      correctMethodId: "sensor",
      proofClueIds: ["mars-5"],
      summary:
        "A stuck temperature sensor tells the backup heater it is always freezing, so the heater blasts at 100% all night and drains the battery.",
    },
    sidekick: {
      redHerring: "the grow-lights",
      options: [
        { id: "a", label: "Grow-lights are too small to use much power." },
        { id: "b", label: "The power log shows they draw zero watts all night." },
        { id: "c", label: "Commander Nova said they were off." },
      ],
      correctOptionId: "b",
      explanation:
        "Someone saying so isn't proof. The measured power log is: 0 watts from sunset to sunrise.",
    },
  },
  {
    id: "cheat",
    caseNumber: 3,
    title: "The Viral Game-Cheat Frame-Up",
    themeLabel: "Cyber Spy",
    skin: "cyber",
    witnessName: "ARBITER",
    witnessRole: "Tournament Anti-Cheat Terminal",
    setup: [
      "Top gamer Maya is accused of using an illegal speed-hack in Saturday's tournament finals.",
      "A clip went viral that shows her character moving impossibly fast, and her account was logged in.",
      "Unless someone proves what really happened, she will be banned for a year.",
    ],
    opening:
      "ARBITER terminal ready. I can scan the viral clip, the tournament servers, and Maya's PC. I answer precise questions only, Agent.",
    clues: [
      {
        id: "cheat-1",
        slot: 1,
        title: "The viral clip",
        detail: "The clip shows impossible speed. Its on-screen timestamp says Saturday, 3:00 PM — the finals.",
        starter: true,
      },
      {
        id: "cheat-2",
        slot: 2,
        title: "Account logged in",
        detail: "Maya's account was logged in on her home PC all Saturday afternoon.",
        starter: true,
      },
      {
        id: "cheat-3",
        slot: 3,
        title: "Shadows don't match",
        detail:
          "Shadow angles on the game map match the 1:00 PM practice server, not the 3:00 PM finals.",
        starter: false,
        nudge: "Don't trust the timestamp on the clip. What inside the picture itself could show the real time of day?",
      },
      {
        id: "cheat-4",
        slot: 4,
        title: "Clean server logs",
        detail: "The official tournament server recorded normal speed for Maya during the whole finals.",
        starter: false,
        nudge: "A clip can be edited. What official record of the finals can't be? Ask what it measured.",
      },
      {
        id: "cheat-5",
        slot: 5,
        title: "Mod loaded at 12:50 PM",
        detail:
          "Maya's PC history shows a practice speed mod was loaded at 12:50 PM — two hours before the finals.",
        starter: false,
        nudge: "Her account was on her home PC. What did that PC do before the tournament started?",
      },
    ],
    topics: [
      {
        id: "shadows",
        keywords: ["shadow", "shadows", "sun", "angle", "angles", "lighting", "sky", "background", "map", "daylight", "time of day"],
        clueId: "cheat-3",
        reply:
          "Scanning frames… The game map has a moving sun. The shadows in the clip match the 1:00 PM practice server. At 3:00 PM, the finals map had long shadows pointing the other way.",
        vagueReply: "I can scan the clip frame by frame. Name the detail you want me to compare.",
      },
      {
        id: "server",
        keywords: ["server", "servers", "official", "tournament log", "referee", "recorded", "finals log", "speed record", "measured", "normal"],
        clueId: "cheat-4",
        reply:
          "Official tournament server log: Maya's movement speed stayed inside the normal range for all 22 minutes of the finals. No speed-hack was detected on the server.",
        vagueReply: "The tournament servers keep official records. State what measurement you want.",
      },
      {
        id: "pc",
        keywords: ["pc", "computer", "history", "mod", "mods", "installed", "loaded", "program", "file", "files", "download", "12:50"],
        clueId: "cheat-5",
        reply:
          "Local PC history: a practice speed mod was loaded at 12:50 PM on Saturday and closed at 1:20 PM. Nothing unusual was running during the 3:00 PM finals.",
        vagueReply: "I can read her PC history. State what you are looking for, and when.",
      },
      {
        id: "brother",
        keywords: ["brother", "sibling", "family", "someone else", "another person", "home"],
        reply:
          "House rule on file: Maya's younger brother Dev may use her PC before lunch. He loves silly practice mods. Her PC history would show what he ran.",
        vagueReply: "Other people live in Maya's house. State what you want to test about them.",
      },
      {
        id: "timestamp",
        keywords: ["timestamp", "edited", "edit", "fake", "faked", "posted", "uploaded", "poster", "metadata", "clip", "video"],
        reply:
          "Clip metadata: the timestamp was written twice. The file was first saved Saturday at 1:14 PM, then saved again at 5:40 PM by an anonymous account. Something inside the picture may show its real time.",
        vagueReply: "I have the full clip file. State which part of it you want checked.",
      },
      {
        id: "account",
        keywords: ["account", "password", "login", "hacked", "hacker", "stolen"],
        reply:
          "Login record: one login from Maya's home PC at 11:30 AM, no other devices, no password change. Nobody broke into the account.",
        vagueReply: "Her account has a login record. State what you want to know about it.",
      },
    ],
    lazyPatterns: [
      "\\bdid (maya|she) (cheat|hack|do it|use)\\b",
      "\\bis (maya|she) (guilty|innocent|a cheater|cheating|lying)\\b",
      "\\bwas (maya|she) (cheating|hacking)\\b",
    ],
    pushbacks: [
      "Access denied. A verdict is not data. Give me something to scan: a file, a log, or a detail in the clip.",
      "I do not judge, Agent — I measure. What exactly should I measure?",
      "Too broad. Good agents test one claim at a time. Which claim do you want to test first?",
    ],
    fallbacks: [
      "No match in my files. Try the clip, the tournament servers, Maya's PC, or her account.",
      "Unclear query. Ask about something I can scan or compare.",
    ],
    chips: [
      { text: "Did Maya cheat?", kind: "weak" },
      { text: "Do the shadows in the clip match the 3:00 PM finals, or a different time of day?", kind: "strong" },
      { text: "What if the clip was recorded earlier — does her PC history show a mod loaded before the tournament?", kind: "strong" },
    ],
    solution: {
      suspects: [
        { id: "maya", label: "Maya cheated on purpose" },
        { id: "brother", label: "Her younger brother's practice session" },
        { id: "hacker", label: "A hacker who took over her account" },
        { id: "glitch", label: "A tournament server glitch" },
      ],
      methods: [
        { id: "finals", label: "A speed-hack ran during the 3:00 PM finals" },
        { id: "restamp", label: "A practice clip from before the tournament was re-stamped to look like the finals" },
        { id: "password", label: "Her password was stolen and used from another device" },
        { id: "lag", label: "Lag made her character look fast" },
      ],
      correctSuspectId: "brother",
      correctMethodId: "restamp",
      proofClueIds: ["cheat-3", "cheat-5"],
      summary:
        "Maya's younger brother played a practice speed mod on her PC two hours before the tournament. Someone edited the clip's timestamp to make it look like the finals.",
    },
    sidekick: {
      redHerring: "Maya cheating in the finals",
      options: [
        { id: "a", label: "Maya is a top player, so she doesn't need to cheat." },
        { id: "b", label: "Her friends said she would never do that." },
        { id: "c", label: "The official tournament server recorded normal speed for the whole finals." },
      ],
      correctOptionId: "c",
      explanation:
        "Being good at the game isn't proof. The official server log is: it measured normal speed all through the finals.",
    },
  },
];

export const DEFAULT_SCENARIO_ID = "trophy";

export function getScenario(id: string): Scenario {
  const found = SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
  if (!found) throw new Error("No scenarios defined");
  return found;
}

/** The mini puzzle behind the "Test a Question" widget on the landing page. */
export const MINI_PUZZLE: InquiryCase = {
  id: "jellyfish",
  witnessName: "Aquarium Keeper",
  clues: [
    {
      id: "jelly-1",
      slot: 1,
      title: "The filter pipe",
      detail: "The water filter pipe is 6 cm wide, and its safety screen has come loose.",
      starter: false,
    },
  ],
  topics: [
    {
      id: "pipe",
      keywords: ["filter", "pipe", "tube", "hose", "drain", "pump", "screen", "slip", "squeeze", "sucked", "wide"],
      clueId: "jelly-1",
      reply:
        "Good eye. The filter pipe is 6 cm wide — plenty for a soft jellyfish — and its safety screen has come loose.",
      vagueReply: "The tank has a filter system. What about it are you testing?",
    },
    {
      id: "lid",
      keywords: ["lid", "lock", "locked", "key", "outside", "open", "opened"],
      reply: "The lid is locked from the outside and the lock has no scratches. Nobody lifted it.",
      vagueReply: "The lid was locked. What do you want to check about it?",
    },
    {
      id: "night",
      keywords: ["night", "overnight", "camera", "when", "time", "evening", "morning"],
      reply: "The keeper saw the jellyfish at 6 PM closing. At 7 AM it was gone, and the filter was humming loudly.",
      vagueReply: "It happened overnight. What exactly do you want to know about the night?",
    },
  ],
  lazyPatterns: ["\\bwhere (is|did|was) (it|the jellyfish)( go| now)?\\b"],
  pushbacks: ["That's the whole mystery! Ask about one thing you could check in or around the tank."],
  fallbacks: ["Hmm, that doesn't point at anything in the tank room. Try the lid, the filter, or the timing."],
};
