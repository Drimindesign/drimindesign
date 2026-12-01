/*
 * Motion tokens — mirror DESIGN.md §7. CSS reads the same values as custom properties
 * (see src/styles/tokens.css); JS-driven animation imports them from here.
 */

export const duration = {
  instant: 100,
  fast: 180,
  base: 280,
  slow: 480,
  slower: 800,
} as const;

/*
 * Intro choreography (DESIGN.md §7.5). All values in ms unless noted.
 * The panel pops from a smaller card into the white frame, holds a beat, then
 * expands edge to edge while the wordmark letters rise and the UI settles in.
 */
export const intro = {
  /** Panel scale relative to the framed state at t=0 (unitless). */
  popFrom: 0.9,
  popMs: 360,
  holdMs: 40,
  expandMs: 650,
  letterDelayMs: 70,
  letterStaggerMs: 35,
  letterMs: 700,
  /** Letters lean back as they rise, then straighten (deg). */
  letterTiltDeg: 7,
  itemsDelayMs: 180,
  itemStaggerMs: 45,
  itemMs: 600,
  /** Frame width around the panel before it expands (px, clamped to viewport). */
  insetMinPx: 8,
  insetMaxPx: 24,
  insetVw: 0.015,
  /** Panel corner radius in the framed state (px, clamped to viewport). */
  radiusMinPx: 18,
  radiusMaxPx: 30,
  radiusVw: 0.02,
} as const;

/** Upper bound of items that join the intro stagger; used to size the timeline. */
const INTRO_MAX_ITEMS = 6;

export const introTotalMs = Math.max(
  intro.popMs + intro.holdMs + intro.expandMs,
  intro.itemsDelayMs + INTRO_MAX_ITEMS * intro.itemStaggerMs + intro.itemMs,
);

/** Spring presets (DESIGN.md §7.3) for lib/motion/spring.ts. */
export const spring = {
  letter: { stiffness: 170, damping: 18 },
  soft: { stiffness: 120, damping: 14 },
  snappy: { stiffness: 300, damping: 26 },
} as const;

/*
 * Wordmark bend (DESIGN.md §7.5). Each letter is a rubber stalk anchored at its baseline:
 * it leans toward a nearby cursor and is whipped by the cursor's horizontal speed.
 */
export const wordmarkBend = {
  /** Horizontal strips per letter; more = smoother curve, more elements. */
  slices: 12,
  /** Largest sideways travel of a letter's top edge, in em of the wordmark. */
  maxBendEm: 0.16,
  /** Cursor influence radius, in multiples of the average letter width. */
  radiusLetters: 1.3,
  /**
   * Whip from cursor speed: each frame of contact adds
   * dragGain × (speed in letter-widths/s) × maxBend × influence × dt to the bend velocity.
   */
  dragGain: 10,
  /** Vertical stretch of the letter nearest the cursor (unitless, added to scale 1). */
  maxStretch: 0.035,
  /** Bend (px) and velocity (px/s) below which a letter counts as at rest. */
  restThreshold: 0.05,
} as const;

/* Falling-words description (DESIGN.md §7.5). Physics values are matter-js units. */
export const fallingWords = {
  /** How long each sentence shows before the next one rotates in (ms). */
  rotateMs: 6500,
  /** Delay between words when a whole sentence lets go (ms). */
  cascadeStaggerMs: 85,
  /** Remaining words glide into the gaps (ms). */
  closeGapMs: 650,
  gravity: 1.2,
  restitution: 0.35,
  friction: 0.6,
  frictionAir: 0.015,
  /** Initial hop and spin as a word lets go (px/step, rad/step). */
  hopVelocity: 2.4,
  spin: 0.05,
  /** One-time teaser after the intro: wait, wobble the first loose word, drop it, rest, return. */
  demo: { delayMs: 900, wobbleMs: 650, restMs: 2200 },
} as const;

/* Site-wide inertial scroll (Lenis). Lower lerp = longer, silkier glide. */
export const scroll = {
  lerp: 0.085,
  wheelMultiplier: 0.9,
  /** Soft snap onto a pinned section's resting points (story tree). */
  snapDurationS: 1.15,
  /** Snap only when scrolling stops within this distance of a snap point. */
  snapThreshold: "28%",
  /** Wait this long after input stops before snapping (ms). */
  snapDebounceMs: 160,
} as const;

/*
 * Project ribbon (DESIGN.md §7.5, §9): one long strip of white paper with the projects printed
 * edge to edge, bent into an S-curve like a gliding snake. Scroll alone moves it: scrolling down
 * slides it from right to left, scrolling up brings it back. Lengths are relative to the stage.
 */
export const ribbon = {
  /** Scroll the pinned section travels after its first screen, in viewport heights. */
  travelVh: 4.2,
  /** Ribbon height: a share of the stage height, capped by a share of its width on portrait screens. */
  heightOfStage: 0.42,
  heightOfWidth: 0.6,
  /** Paper margin above and below the cards, and the gap between cards (CSS px). */
  padPx: 2,
  gapPx: 8,
  /** The S-curve: depth amplitude and wavelength, in ribbon heights. */
  amplitude: 0.55,
  wavelength: 3.2,
  /** The curve's phase turns this far (radians) across the whole scroll, so the bends travel too. */
  phaseTravel: 2.2,
  /** Share of the visible path the tail still covers when the section leaves. */
  tailShare: 0.25,
  /** Hover: the paper bulges toward the viewer under a card (ribbon heights), easing at this rate (1/s). */
  bulge: 0.14,
  bulgeRate: 6,
  /** Camera: vertical field of view and how far above the ribbon it sits (share of its distance). */
  fovDeg: 30,
  elevation: 0.2,
  /** A tap that moves further than this (CSS px) is a scroll, not a tap. */
  tapSlopPx: 8,
} as const;

/*
 * Story tree (DESIGN.md §7.5). Growth runs 0 → 1 across `growVh` of scroll while the stage
 * is pinned. The tier timeline (one tier per milestone, with a pause after each) is baked
 * into the generated tree data by scripts/generate-tree.ts.
 */
export const storyTree = {
  growVh: 4.5,
  tailVh: 0.6,
  /** Follow-through on scroll: growth eases after the scroll position, never jumps. */
  growthLambda: 5,
  /** The seed pops in over this growth range. */
  seed: [0, 0.04],
  /** How long a branch takes to thicken to full girth after it appears (fraction of growth). */
  maturity: 0.2,
  /** Breeze: max sway of the highest, thinnest twigs (tree units) and its base period (s). */
  swayAmount: 4.2,
  swayPeriod: 4.8,
  /** Milestone tremor: peak displacement at the top (tree units), frequency (Hz), decay (1/s). */
  tremorAmount: 3.4,
  tremorHz: 8.5,
  tremorDecay: 4.5,
} as const;

/*
 * Team book (About & Team): a landscape hardcover that squares up while the section scrolls in,
 * then turns one leaf per stretch of pinned scroll. Each leaf turns in the middle of its stretch
 * (`turnWindow`), so every spread rests long enough to read; `tailShares` of rest follow the last.
 */
export const teamBook = {
  /** Pinned scroll after the section's first screen, in viewport heights. */
  travelVh: 4.6,
  turnWindow: [0.25, 0.85],
  tailShares: 0.4,
  /** A pointer near the outer corner peels it this far into a turn. */
  peek: 0.085,
  peekRate: 7,
} as const;


/*
 * Tissue pull (project open/close, features/tissue-transition). Played in time: the first
 * third lifts the pinched corner, the rest draws the sheet out to full screen (the shader
 * eases each stage; see LIFT_END in its shaders.ts).
 */
export const tissue = {
  openMs: 1500,
  closeMs: 1300,
  /** Navigate once the sheet has nearly covered the screen (the new page renders beneath). */
  navigateAt: 0.9,
  /** The sheet fades into the real hero over this long once both are in place. */
  fadeMs: 260,
  /** Sheet subdivisions per side, by device tier. */
  segments: { high: 96, medium: 64, low: 32 },
} as const;
