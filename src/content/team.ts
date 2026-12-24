/*
 * Dhruval and the freelance colleagues he works with, told as a printed book (section 4); their
 * photos also stand for the four roles in section 5. Nobody here is employed by anyone: colleagues
 * appear with their name and designation only, and never as "the team".
 * Portraits are built from the photos in public/team/ by scripts/prepare-team-images.py.
 */

export interface Colleague {
  name: string;
  /** First name, for sign-offs and the contents page. */
  first: string;
  role: string;
  /** The angle this person brings: "The <angle>". */
  angle: string;
  /** Portrait (1.04 : 1). */
  photo: string;
  /** Dhruval's own chapter. Colleagues have none: their designation says it. */
  chapter?: { story: string; does: readonly [string, string, string] };
}

export const teamBook = {
  eyebrow: "About me",
  title: "One idea. Considered from every angle.",
  volume: "Vol. 01",
  coverTitle: ["Side", "by side"],
  coverSub: "I'm Dhruval, a UI/UX designer. Meet the freelance colleagues I work with.",
  runningHead: "Dhruval Patel",
  openerTitle: ["Four people.", "One idea."],
  opener:
    "We each work for ourselves and join up when a project needs more than one pair of hands. Drimin Design is the idea we'd love to start together one day.",
  colleagueLabel: "Freelance colleague",
  hint: "Scroll to open",
} as const;

/* In the order a project passes through them. */
export const team: readonly Colleague[] = [
  {
    name: "Dhruval Patel",
    first: "Dhruval",
    role: "UI/UX designer",
    angle: "idea",
    photo: "/team/dhruval-patel.webp",
    chapter: {
      story: "Every project starts in my sketchbook. I work out what people need, then carry that idea from the first line to the finished screens.",
      does: ["User research", "User flows", "App & web UI"],
    },
  },
  { name: "Krupa Patel", first: "Krupa", role: "Application designer", angle: "interface", photo: "/team/brand-designer.webp" },
  { name: "Tejas Dhamankar", first: "Tejas", role: "Software engineer", angle: "code", photo: "/team/tejas-dhamankar.webp" },
  { name: "Vedant", first: "Vedant", role: "QA tester", angle: "quality", photo: "/team/developer.webp" },
];
