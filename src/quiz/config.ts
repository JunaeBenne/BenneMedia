/** Launch Superpower quiz: all questions, answer values, outcome copy and
 *  routing rules live here. Scoring (scoring.ts) only reads values, never
 *  display order, so reordering or rewording choices is safe. */

export type ArchetypeId = "MAV" | "ALC" | "ART" | "CMD" | "REN" | "ARC";
export type Route = "guides" | "roadmap" | "build" | "execute" | "consultation";

export const ARCHETYPE_IDS: ArchetypeId[] = [
  "MAV",
  "ALC",
  "ART",
  "CMD",
  "REN",
  "ARC",
];

export const INTRO = {
  heading: "What's Your Launch Superpower?",
  body: "Every founder has a superpower. Discover yours, uncover your blind spots, and build a launch strategy that works for you.",
  seoDescription:
    "Take the free Launch Superpower quiz to find your launch archetype, your blind spot, and the marketing support that fits your stage and budget.",
};

export interface Archetype {
  name: string;
  tagline: string;
  superpower: string;
  blindSpot: string;
  nextMoves: string;
  /** Collectible card art, e.g. '/quiz/maverick.png'. Leave empty until the art exists. */
  image?: string;
}

export const ARCHETYPES: Record<ArchetypeId, Archetype> = {
  MAV: {
    name: "The Maverick",
    tagline:
      "You see opportunities others miss and challenge the way things are done.",
    superpower: "Innovation",
    blindSpot: "Building before validating demand",
    nextMoves:
      "Test your positioning, research competitors and validate demand before scaling.",
  },
  ALC: {
    name: "The Alchemist",
    tagline:
      "You turn ideas into stories and experiences people want to share.",
    superpower: "Creativity",
    blindSpot: "Attention without conversion",
    nextMoves:
      "Connect creative campaigns to clear calls to action and measurable goals.",
  },
  ART: {
    name: "The Artisan",
    tagline:
      "You care deeply about quality and creating something worth discovering.",
    superpower: "Craftsmanship",
    blindSpot: "Perfecting the product at the expense of visibility",
    nextMoves:
      "Share your work earlier, build awareness and schedule promotional milestones.",
  },
  CMD: {
    name: "The Commander",
    tagline: "You turn ambitious plans into organized, measurable action.",
    superpower: "Execution",
    blindSpot: "Overplanning or resisting changes",
    nextMoves: "Set clear KPIs, test assumptions and leave room to adapt.",
  },
  REN: {
    name: "The Renegade",
    tagline: "You adapt quickly and find another way forward when plans fail.",
    superpower: "Adaptability",
    blindSpot: "Inconsistent messaging or follow-through",
    nextMoves:
      "Choose a core message, run focused experiments and repeat what works.",
  },
  ARC: {
    name: "The Architect",
    tagline:
      "You see the bigger picture and build systems that can grow with your business.",
    superpower: "Vision",
    blindSpot: "Trying to build everything or delegate too late",
    nextMoves:
      "Prioritize your launch roadmap, define responsibilities and build repeatable systems.",
  },
};

interface Choice {
  value: string;
  text: string;
}

// ---------- Q1 / Q2 ----------
export const INDUSTRIES: Choice[] = [
  { value: "gaming", text: "Gaming" },
  { value: "technology", text: "Technology" },
  { value: "beauty-lifestyle", text: "Beauty & Lifestyle" },
  { value: "creator", text: "Creator & Personal Brand" },
  { value: "consumer-products", text: "Consumer Products" },
  { value: "business-services", text: "Business & Services" },
  { value: "other", text: "Something Else" },
];

const goals = (industry: string, labels: string[]): Choice[] =>
  labels.map((text) => ({
    value: `${industry}:${text.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    text,
  }));

/** Q2 options by industry. Values are `industry:slug`, so the same label can repeat across industries. */
export const GOALS: Record<string, Choice[]> = {
  gaming: goals("gaming", [
    "Wishlists",
    "Funding",
    "Publisher Deal",
    "Successful Launch",
    "Increased Sales",
  ]),
  technology: goals("technology", [
    "Beta Users",
    "Investment",
    "Preorders",
    "Adoption",
    "Media Coverage",
  ]),
  "beauty-lifestyle": goals("beauty-lifestyle", [
    "Sales",
    "Brand Recognition",
    "Retail Placement",
    "Repeat Customers",
  ]),
  creator: goals("creator", [
    "Audience Growth",
    "Sponsorships",
    "Monetization",
    "Product Launch",
  ]),
  "consumer-products": goals("consumer-products", [
    "Crowdfunding",
    "Preorders",
    "Retail Placement",
    "Sales",
  ]),
  "business-services": goals("business-services", [
    "Leads",
    "Bookings",
    "Recognition",
    "Contracts",
  ]),
  other: goals("other", [
    "Audience Growth",
    "Funding",
    "Sales",
    "Awareness",
    "Other",
  ]),
};

// ---------- Q3-Q7: scored. Each choice's value IS the archetype it scores for. ----------
export interface ScoredQuestion {
  name: string;
  title: string;
  choices: { value: ArchetypeId; text: string }[];
}

export const SCORED_QUESTIONS: ScoredQuestion[] = [
  {
    name: "q3",
    title: "You receive an unexpected $5,000 marketing grant. First move?",
    choices: [
      { value: "MAV", text: "Do something nobody in my industry has tried" },
      {
        value: "ALC",
        text: "Create a campaign people can't stop talking about",
      },
      {
        value: "ART",
        text: "Make my brand look as good as my product deserves",
      },
      { value: "CMD", text: "Map out exactly how every dollar should perform" },
      {
        value: "REN",
        text: "Test approaches I've never had the budget to try",
      },
      {
        value: "ARC",
        text: "Build a system that keeps working after the money is gone",
      },
    ],
  },
  {
    name: "q4",
    title: "A competitor just went viral. What is your reaction?",
    choices: [
      { value: "CMD", text: "Understand what made the audience respond" },
      { value: "ALC", text: "I already have three ideas inspired by it" },
      { value: "ART", text: "Going viral isn't worth compromising my vision" },
      { value: "MAV", text: "Find the opportunity everyone overlooked" },
      { value: "REN", text: "Time to shake up my approach" },
      { value: "ARC", text: "Turn the insight into a repeatable process" },
    ],
  },
  {
    name: "q5",
    title: "Your launch is tomorrow. What are you doing tonight?",
    choices: [
      { value: "ART", text: "Making one last improvement" },
      { value: "ALC", text: "Creating another promotional asset" },
      { value: "CMD", text: "Checking the schedule and metrics" },
      { value: "MAV", text: "Thinking about how to stand out" },
      { value: "REN", text: "Preparing a backup plan" },
      {
        value: "ARC",
        text: "Making sure everyone knows their responsibilities",
      },
    ],
  },
  {
    name: "q6",
    title: "Something isn't working. How do you respond?",
    choices: [
      { value: "MAV", text: "Question whether I'm solving the right problem" },
      { value: "ALC", text: "Experiment with a creative approach" },
      { value: "ART", text: "Improve the experience" },
      { value: "CMD", text: "Use data to find the bottleneck" },
      { value: "REN", text: "Change direction" },
      { value: "ARC", text: "Identify where the process broke down" },
    ],
  },
  {
    name: "q7",
    title: "Which compliment would mean the most to you?",
    choices: [
      { value: "MAV", text: "I've never seen anything like this before" },
      { value: "ALC", text: "I can't stop talking about what you've created" },
      { value: "ART", text: "You can tell how much care went into this" },
      { value: "CMD", text: "You really know how to make things happen" },
      { value: "REN", text: "You always find a way to make things work" },
      { value: "ARC", text: "You've built something that could become huge" },
    ],
  },
];

// ---------- Q8-Q11: recommendations only, never scoring ----------
export const STAGES: Choice[] = [
  { value: "idea", text: "Idea" },
  { value: "development", text: "Development" },
  { value: "prototype", text: "Working Product / Prototype" },
  { value: "preparing", text: "Preparing to Launch" },
  { value: "launched", text: "Already Launched" },
  { value: "relaunch", text: "Relaunch / Expansion" },
];

export const OBSTACLES: Choice[] = [
  { value: "visibility", text: "Visibility" },
  { value: "conversion", text: "Conversion" },
  { value: "audience-research", text: "Audience Research" },
  { value: "marketing-assets", text: "Marketing Assets" },
  { value: "time", text: "Time" },
  { value: "next-step", text: "Knowing What to Do Next" },
  { value: "finding-help", text: "Finding Help" },
];

export const BUDGETS: Choice[] = [
  { value: "under-1k", text: "Under $1,000" },
  { value: "1k-2.5k", text: "$1,000–$2,499" },
  { value: "2.5k-5k", text: "$2,500–$4,999" },
  { value: "5k-10k", text: "$5,000–$9,999" },
  { value: "10k-25k", text: "$10,000–$24,999" },
  { value: "25k-plus", text: "$25,000+" },
  { value: "not-finalized", text: "Not Finalized" },
];

export const SUPPORT: Choice[] = [
  { value: "diy", text: "DIY Resources" },
  { value: "strategy", text: "Strategy" },
  { value: "build", text: "Build What Is Missing" },
  { value: "execute", text: "Execute Alongside My Team" },
  { value: "take-over", text: "Take Marketing Off My Plate" },
  { value: "unsure", text: "Unsure" },
];

// ---------- Routing (proposed defaults, edit freely) ----------
export const ROUTE_ORDER: Route[] = [
  "guides",
  "roadmap",
  "build",
  "execute",
  "consultation",
];

export const ROUTES: Record<Route, { label: string; blurb: string }> = {
  guides: {
    label: "Guides & Audits",
    blurb: "Start with a guide or a focused audit to find your next best step.",
  },
  roadmap: {
    label: "Roadmap",
    blurb:
      "A clear plan for what to do, in what order, before you spend on execution.",
  },
  build: {
    label: "Build",
    blurb: "We build the marketing assets and foundations that are missing.",
  },
  execute: {
    label: "Execute",
    blurb: "We work alongside your team to run the campaign.",
  },
  consultation: {
    label: "Custom Consultation",
    blurb:
      "Your scope is larger than a standard package, so let's shape one together.",
  },
};

/** Primary recommendation, by 90-day budget. `null` = fall back to support preference. */
export const BUDGET_ROUTE: Record<string, Route | null> = {
  "under-1k": "guides",
  "1k-2.5k": "roadmap",
  "2.5k-5k": "build",
  "5k-10k": "execute",
  "10k-25k": "consultation",
  "25k-plus": "consultation",
  "not-finalized": null,
};

export const SUPPORT_ROUTE: Record<string, Route> = {
  diy: "guides",
  strategy: "roadmap",
  build: "build",
  execute: "execute",
  "take-over": "consultation",
  unsure: "roadmap",
};

/** Stage override: very early projects are capped at this route, whatever the budget. */
export const EARLY_STAGES = ["idea", "development"];
export const EARLY_STAGE_CAP: Route = "roadmap";
