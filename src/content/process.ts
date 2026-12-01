/*
 * "How we work" (section 5): the four steps a project goes through, each led by one role.
 * `member` points at the person in content/team.ts whose photo stands for that role on the rail.
 * `voice` lines are what the voiceover says; the generated timings
 * (features/how-we-work/voice.generated.ts) come from scripts/generate-process-voice.mjs.
 * Change a voice line, then re-run the script so the audio and timings match.
 */

export interface ProcessStep {
  key: "discover" | "design" | "build" | "test";
  title: string;
  /** The role shown on the rail and on the board's cursor. */
  who: string;
  /** Index into `team`. */
  member: number;
  /** One plain sentence: what happens, and what the client gets. */
  line: string;
  /** Short label on the board while the step plays. */
  action: string;
  voice: string;
}

export const processCopy = {
  eyebrow: "How we work",
  title: "Watch an idea become real.",
  body: "Four roles, one shared file. Press play to hear how each of us shapes your project, from the first user insight to launch day.",
  play: "Play the story",
  pause: "Pause",
  /* Spoken before the first step and after the last. */
  voiceIntro: "Here's how an idea becomes something real at Drimin.",
  voiceOutro: "Four roles. One idea. Let's make yours real.",
  launched: "Ready to launch",
  /* The UX designer's user flow on the board. */
  flowTitle: "User flow",
  flow: ["Visitor lands", "Finds a project", "Books a call"],
  persona: "Persona: shop owner, 34. Visits on mobile, has two minutes.",
} as const;

export const processSteps: readonly ProcessStep[] = [
  {
    key: "discover",
    title: "Discover",
    who: "UX designer",
    member: 0,
    line: "We study your users, map how they'll move through your product and sketch every step before anything is designed.",
    action: "UX designer maps the user journey",
    voice: "First, our UX designer studies your users, and maps how they'll move through your product, sketching every step before anything is designed.",
  },
  {
    key: "design",
    title: "Design",
    who: "UI designer",
    member: 1,
    line: "The flow becomes clear, consistent screens your customers understand at a glance.",
    action: "UI designer designs the screens",
    voice: "Then our UI designer turns that flow into clean, simple screens, people understand at a glance.",
  },
  {
    key: "build",
    title: "Build",
    who: "Developer",
    member: 2,
    line: "We build it fast, accessible and ready for real people on every device.",
    action: "Developer builds it",
    voice: "Our developer builds it. Fast, accessible, and ready for real people.",
  },
  {
    key: "test",
    title: "Test",
    who: "QA tester",
    member: 3,
    line: "Every page is tested on real devices, so nothing breaks on launch day.",
    action: "QA tester checks every device",
    voice: "Finally, our tester checks every page, on every device, so nothing breaks on launch day.",
  },
];
