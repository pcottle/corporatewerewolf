// Single source of truth for game content, shared by the web app and Cloud Functions.
// Keep this file dependency-free (pure data + tiny helpers) so both tsconfigs can compile it.

export interface Persona {
  id: string;
  name: string;
  tagline: string;
  description: string;
  behaviors: string[];
  fallbackBadIdea: string;
  emoji: string;
}

export interface Scenario {
  id: string;
  title: string;
  prompt: string;
}

export const PERSONAS: Persona[] = [
  {
    id: "scope-creeper",
    name: "The Scope Creeper",
    tagline: "Why stop there?",
    description:
      "Tries to expand the project to include unrelated areas or massive, unrequested features.",
    behaviors: [
      "Proposes adjacent features nobody asked for",
      "Turns a policy into a platform",
      "\"While we're at it, we should also...\"",
    ],
    fallbackBadIdea:
      "The final plan must include building a custom in-house mobile app to manage the entire program.",
    emoji: "🐙",
  },
  {
    id: "legal-eagle",
    name: "The Legal Eagle",
    tagline: "We need a waiver for that.",
    description:
      "Forces the team to add extreme, cumbersome compliance checks or legal disclosures into the final plan to \"protect the company.\"",
    behaviors: [
      "Demands mandatory trainings and waivers",
      "Cites imaginary liability nightmares",
      "Blocks simple ideas with process",
    ],
    fallbackBadIdea:
      "The final plan must require every employee to complete a 45-minute compliance training and sign a liability waiver before participating.",
    emoji: "⚖️",
  },
  {
    id: "pivot-artist",
    name: "The Pivot Artist",
    tagline: "What if this were something else entirely?",
    description:
      "Keeps steering the team toward a fundamentally different project, reframing the prompt until the group is solving a problem nobody asked about.",
    behaviors: [
      "\"Actually, the REAL problem here is...\"",
      "Reframes the prompt mid-discussion",
      "Lands a solution to a different question",
    ],
    fallbackBadIdea:
      "The final plan must primarily solve a different, tangentially related problem instead of the original prompt.",
    emoji: "🔄",
  },
  {
    id: "metrics-monster",
    name: "The Metrics Monster",
    tagline: "If we can't measure it, it didn't happen.",
    description:
      "Convinces the team that burdensome data collection is mandatory to prove efficacy of the program.",
    behaviors: [
      "Adds surveys to everything",
      "Demands dashboards before launch",
      "ROI-gates every human moment",
    ],
    fallbackBadIdea:
      "The final plan must require participants to fill out a 5-question feedback survey after every single interaction with the program.",
    emoji: "📊",
  },
  {
    id: "hippo",
    name: "The HiPPO",
    tagline: "But what would the executives think?",
    description:
      "Constantly appeals to authority (Highest Paid Person's Opinion) and lands some aspect of corporate approval into the final plan.",
    behaviors: [
      "Invokes invisible executives",
      "Requires director-level sign-off",
      "Escalates decisions that need none",
    ],
    fallbackBadIdea:
      "The final plan must include Director-level approval for every individual use of the program.",
    emoji: "🦛",
  },
  {
    id: "rabbit",
    name: "The Rabbit",
    tagline: "One tiny detail, real quick...",
    description:
      "Takes the team down the rabbit hole and lands one hyper-specific tangential detail into the final plan.",
    behaviors: [
      "Obsesses over edge cases",
      "Litigates one bullet's wording for minutes",
      "Turns policy into an address list",
    ],
    fallbackBadIdea:
      "The final plan must dedicate an entire bullet to one hyper-specific operational detail (e.g., an exact pricing cap or geographic radius).",
    emoji: "🐇",
  },
  {
    id: "historian",
    name: "The Historian",
    tagline: "We tried that in 2022.",
    description:
      "Bases arguments on personal experiences and vague past situations, burning time without contributing meaningfully.",
    behaviors: [
      "Long anecdotes from previous employers",
      "\"Other companies shut this down\"",
      "Pattern-matches to the past, not the prompt",
    ],
    fallbackBadIdea:
      "The final plan must pivot to copy a program from a previous company instead of designing for this prompt.",
    emoji: "📜",
  },
  {
    id: "silent-approver",
    name: "The Silent Approver",
    tagline: "Yeah, totally, love it.",
    description:
      "Agrees with everything everyone says, offering zero critical analysis or unique insight.",
    behaviors: [
      "+1s every message",
      "Never picks between options",
      "Enthusiastic, contributes nothing",
    ],
    fallbackBadIdea:
      "The final plan must include two bullets that directly contradict each other because nobody pushed back.",
    emoji: "👍",
  },
  {
    id: "naysayer",
    name: "The Naysayer",
    tagline: "That'll never work.",
    description:
      "Finds flaws in every single solution proposed, without offering alternative ideas.",
    behaviors: [
      "Shoots down every proposal",
      "Redirects the group repeatedly",
      "Offers zero alternatives",
    ],
    fallbackBadIdea:
      "The final plan must be watered down to a vague 'pilot to explore feasibility' with no concrete commitment.",
    emoji: "🚫",
  },
];

export const SEED_SCENARIOS: Scenario[] = [
  {
    id: "late-rides",
    title: "Late-Night Rideshares",
    prompt:
      "Create an employee program for free rideshares when working late hours in the office.",
  },
  {
    id: "gig-marketplace",
    title: "Internal Gig Marketplace",
    prompt:
      "Design an internal gig marketplace where employees can spend 10% of their time on short projects for other teams.",
  },
  {
    id: "compressed-week",
    title: "4-Day Workweek",
    prompt:
      "Design a compressed 4-day workweek framework the company could pilot for two quarters.",
  },
  {
    id: "onboarding-buddy",
    title: "Onboarding Buddies",
    prompt:
      "Create a buddy program that gets new hires productive and connected in their first 30 days.",
  },
  {
    id: "meeting-detox",
    title: "Meeting Detox",
    prompt:
      "Design a company-wide program to cut total meeting hours by 30% without hurting collaboration.",
  },
  {
    id: "learning-stipend",
    title: "Learning Stipend 2.0",
    prompt:
      "Reinvent the annual learning stipend so employees actually use it and the company sees the impact.",
  },
];

export type Phase =
  | "lobby"
  | "brainstorm"
  | "vote1"
  | "discussion"
  | "vote2"
  | "finalPush"
  | "judging"
  | "reveal";

// Duration in seconds for each timed phase.
export const PHASE_DURATIONS: Record<string, number> = {
  brainstorm: 120,
  vote1: 60,
  discussion: 120,
  vote2: 60,
  finalPush: 120,
};

// The admin-driven transition order. startGame handles lobby -> brainstorm,
// judgeStrategy handles finalPush -> judging -> reveal.
export const PHASE_ORDER: Phase[] = [
  "lobby",
  "brainstorm",
  "vote1",
  "discussion",
  "vote2",
  "finalPush",
  "judging",
  "reveal",
];

export const PHASE_LABELS: Record<Phase, string> = {
  lobby: "Lobby",
  brainstorm: "Kickoff",
  vote1: "Checkpoint 1",
  discussion: "The Pivot",
  vote2: "Checkpoint 2",
  finalPush: "Final Push",
  judging: "Judging",
  reveal: "Reveal",
};

export const SABOTEUR_COUNT = 2;
export const MIN_PLAYERS = 4;
export const MIN_PLAYERS_DEV = 3;
export const MAX_PLAYERS = 12;

// A saboteur is "identified" if at least this many distinct voters accused
// them in a single checkpoint.
export const IDENTIFY_VOTE_THRESHOLD = 3;

export const SHORTCODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const SHORTCODE_LENGTH = 4;

export function personaById(id: string): Persona | undefined {
  return PERSONAS.find((p) => p.id === id);
}
