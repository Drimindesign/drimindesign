/*
 * The team, told as a printed book (section 4) and as a working session (section 5).
 * Book copy is draft, written from the team bios; replace it with each person's own words.
 * Portraits are built from the photos in public/team/ by scripts/prepare-team-images.py.
 */

export interface TeamMember {
  name: string;
  /** First name, for sign-offs and the contents page. */
  first: string;
  role: string;
  /** One or two sentences in the third person (screen readers, structured data). */
  bio: string;
  /** The angle this person brings to every project: "The <angle>". */
  angle: string;
  /** Their chapter in the book, in their own voice. */
  story: string;
  /** Three things they do, for the chapter's "What I do" list. */
  does: readonly [string, string, string];
  since: string;
  /** Portrait (1.04 : 1). */
  photo: string;
}

export const teamBook = {
  eyebrow: "About & team",
  title: "One idea. Considered from every angle.",
  volume: "Vol. 01",
  coverTitle: ["The", "Team"],
  coverSub: "A catalog of the four people behind every Drimin project.",
  openerTitle: ["Four people.", "One idea."],
  opener:
    "Every Drimin project passes through four pairs of hands, each looking at the same idea from a different angle. Turn the page to meet them.",
  hint: "Scroll to open",
} as const;

/* In the order a project passes through them. */
export const team: readonly TeamMember[] = [
  {
    name: "Dhruval Patel",
    first: "Dhruval",
    role: "Founder · designer & developer",
    bio: "Has been designing under the Drimin name since 2023 and still sketches every first idea by hand.",
    angle: "idea",
    story: "Every project starts in my sketchbook. I look for the one idea a brand can stand on, then carry it from the first line to launch day.",
    does: ["Brand strategy", "First sketches", "Design direction"],
    since: "2023",
    photo: "/team/founder.webp",
  },
  {
    name: "Krupa Patel",
    first: "Krupa",
    role: "Application designer",
    bio: "Designs the screens and flows of our apps, from the first sketch to the last pixel.",
    angle: "interface",
    story: "I turn the idea into screens people understand at first glance, flow by flow and pixel by pixel, until nothing needs explaining.",
    does: ["User flows", "App & web UI", "Design systems"],
    since: "2024",
    photo: "/team/brand-designer.webp",
  },
  {
    name: "Tejas Dhamankar",
    first: "Tejas",
    role: "Software engineer",
    bio: "Turns designs into fast, accessible websites and apps that feel as good as they look.",
    angle: "code",
    story: "I build what we design so it loads fast, works for everyone and feels as good in the hand as it looked on the screen.",
    does: ["Websites", "Mobile apps", "Performance"],
    since: "2025",
    photo: "/team/tejas-dhamankar.webp",
  },
  {
    name: "Vedant",
    first: "Vedant",
    role: "QA tester",
    bio: "Tests every page, flow and device before launch, so nothing ships broken.",
    angle: "quality",
    story: "I test every page, flow and device before launch. I break things on purpose, so the people who use them never have to.",
    does: ["Testing", "Bug hunting", "Launch checks"],
    since: "2024",
    photo: "/team/developer.webp",
  },
];
