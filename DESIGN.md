# DESIGN.md — Drimin Design System

| | |
|---|---|
| **Status** | Draft v0.1. Brand colour locked; fonts pending |
| **Last updated** | 2026-10-25 |
| **Source of truth for** | Colour, type, spacing, layout, elevation, components, motion, 3D/illustration art direction |
| **Implemented in** | `src/styles/tokens.css` (CSS variables) → Tailwind v4 `@theme` · `src/lib/motion/tokens.ts` (motion constants) |

Rules for using this system in code are in [AGENTS.md](AGENTS.md). Product behaviour is in [PRD.md](PRD.md).

---

## 1. Design principles

1. **Physical, not decorative.** Every motion has weight: gravity, spring, cloth, growth. Nothing floats in from nowhere.
2. **Loud type, quiet UI.** The display type is huge and bold; everything around it (nav, labels, buttons) is small, precise, and calm.
3. **Three surfaces, one story.** White (introduction) → Orange (selected work) → White (growth, story). Each surface has its own token set, so every component works on all three.
4. **Tactile depth, no drop shadows.** Depth comes from inner shadows, gradients, glass and light, as if the UI were pressed into the surface rather than hovering over it.
5. **Same experience on every screen.** Fluid tokens scale the composition; quality tiers scale the cost.

---

## 2. Colour

### 2.1 Brand: Orange

`#FA2E00` is the brand colour (`orange-500`). The scale is derived around it for states, gradients and illustration.

**All screen sizes:** use the same `#FA2E00` brand orange and desktop room palette, including on phones. The ring's CSS loading background and WebGL backdrop/fog/floor share the `--stage-*` tokens in `tokens.css`, so resizing and rotation do not change the colours. The browser theme colour also stays `#FA2E00`. Print artwork (ID cards, strap) uses the same brand orange.

| Token | Hex | Use |
|---|---|---|
| `orange-50` | `#FFF2EE` | Tints on white surfaces |
| `orange-100` | `#FFE0D6` | Selection background on white |
| `orange-200` | `#FFBFAA` | Illustration highlights |
| `orange-300` | `#FF9473` | Blossoms (tree), soft accents |
| `orange-400` | `#FF6038` | Button gradient top, hover glow |
| **`orange-500`** | **`#FA2E00`** | **Brand. Ring surface, small buttons and accents** |
| `orange-600` | `#D62700` | Orange **text/links on white** (5.1:1), button gradient bottom |
| `orange-700` | `#AD1F00` | Pressed states, deep gradient end |
| `orange-800` | `#851800` | Illustration shadow |
| `orange-900` | `#5C1100` | Illustration deep shadow |
| `orange-950` | `#330900` | Rare: deepest accents |

### 2.2 Neutrals: Ink

| Token | Hex | Use |
|---|---|---|
| `ink-950` | `#0A0A0A` | **Dark section surface**, text on orange and white |
| `ink-900` | `#121212` | Raised surface on dark |
| `ink-800` | `#1C1C1C` | Cards on dark |
| `ink-700` | `#2A2A2A` | Borders on dark |
| `ink-600` | `#3D3D3D` | Disabled text on dark |
| `ink-500` | `#6B6B6B` | Muted text **on white** (5.3:1) |
| `ink-400` | `#8F8F8F` | Muted text **on dark** (6.1:1) |
| `ink-300` | `#BDBDBD` | Dividers on white |
| `ink-200` | `#DEDEDE` | Borders on white |
| `ink-100` | `#EFEFEF` | Subtle fills on white |
| `ink-50` | `#F7F7F7` | Alternate white surface |
| `white` | `#FFFFFF` | **Light section surface**, text on dark |

### 2.3 Surfaces (semantic tokens)

Every section declares its surface with `data-surface="orange" | "dark" | "light"`. Components use **only semantic tokens**, never raw palette values, so they automatically adapt.

| Semantic token | `orange` surface | `dark` surface | `light` surface |
|---|---|---|---|
| `--bg` | `orange-500` | `ink-950` | `white` |
| `--bg-raised` | `orange-400` @ 0.35 overlay | `ink-900` | `ink-50` |
| `--fg` (body text) | `ink-950` | `white` | `ink-950` |
| `--fg-display` (≥ 24 px / ≥ 19 px bold) | `white` | `white` | `ink-950` |
| `--fg-muted` | `ink-950` @ 0.72 | `ink-400` | `ink-500` |
| `--accent` | `ink-950` | `orange-500` | `orange-600` |
| `--border` | `ink-950` @ 0.16 | `ink-700` | `ink-200` |
| `--focus-ring` | `ink-950` | `orange-400` | `orange-600` |
| `--selection-bg` | `ink-950` | `orange-500` | `orange-100` |

**Home page surface map:** Hero = `light` · Ring = `orange` (lit studio cove) · Roots → Tree = `light` · About/Team = `light` · Inquiry = `light` · Footer = `dark`.

### 2.4 Contrast rules (WCAG 2.2 AA)

| Pair | Ratio | Allowed for |
|---|---|---|
| `ink-950` on `orange-500` | **5.1:1** | All text ✅ |
| `white` on `orange-500` | **3.9:1** | Display/large text (≥ 24 px, or ≥ 19 px bold) and icons only ⚠️ **Never body text** |
| `orange-500` on `ink-950` | **5.1:1** | All text ✅ |
| `white` on `ink-950` | 19.8:1 | All text ✅ |
| `orange-500` on `white` | 3.9:1 | Large text and graphics only ⚠️ |
| `orange-600` on `white` | 5.1:1 | All text, links ✅ |
| `ink-500` on `white` | 5.3:1 | Muted text ✅ |
| `ink-400` on `ink-950` | 6.1:1 | Muted text ✅ |

Rule of thumb: **on orange, small text is ink; big text may be white.**

---

## 3. Typography

| Role | Token | Font | Weights shipped | Fallback stack | Character |
|---|---|---|---|---|---|
| Display | `--font-display` | **Outrun** (Funtype Foundry) | 400 (heavy face; caps-only, lowercase maps to caps) | `"Arial Narrow", Impact, sans-serif` | Ultra-bold, condensed, tight |
| Body / UI / nav | `--font-body` | **Manrope** (SIL OFL 1.1) | 400, 500, 600 | `ui-sans-serif, system-ui, "Segoe UI", Roboto, sans-serif` | Geometric grotesk, high legibility |

- Sources live in `assets/fonts/`; the served files are Latin-subset WOFF2 in `src/app/fonts/` (Outrun ≈ 4 KB, Manrope ≈ 50 KB for three weights), loaded with `next/font/local` in `src/app/fonts/fonts.ts`. Regenerate with `python -m fontTools.subset <src> --unicodes=<latin> --flavor=woff2`.
- ⚠️ **Outrun licence:** the download is **personal use only** (`assets/fonts/Outrun-LICENSE.txt`). A commercial licence from funtypefonts.com is required before launch.
- Outrun metrics (upm 1000): ascender 750, descender 250, cap height 680. The wordmark uses `line-height: 0.86` so its line box tops out exactly at cap height (see `wordmark.module.css`).

### 3.1 Fluid type scale

Sizes interpolate between 360 px and 1920 px viewports.

| Token | Size (`clamp`) | Line height | Tracking | Font | Use |
|---|---|---|---|---|---|
| `text-wordmark` | `clamp(5.5rem, 22vw, 28rem)` | 0.82 | -0.02em | display | Hero wordmark only |
| `text-display-xl` | `clamp(3.5rem, 10vw, 10rem)` | 0.88 | -0.02em | display | Section titles ("We begin with roots.") |
| `text-display-lg` | `clamp(2.5rem, 6vw, 6rem)` | 0.92 | -0.015em | display | Large statements, project titles |
| `text-heading-xl` | `clamp(2rem, 4vw, 3.75rem)` | 1.0 | -0.01em | display | H2 |
| `text-heading-lg` | `clamp(1.5rem, 2.4vw, 2.25rem)` | 1.1 | -0.005em | body (bold) | H3 |
| `text-heading-md` | `clamp(1.25rem, 1.6vw, 1.5rem)` | 1.2 | 0 | body (semibold) | H4, card titles |
| `text-stat` | `clamp(1.75rem, 3vw, 3rem)` | 1.0 | -0.01em | body/mono (medium) | `8K+` counters |
| `text-body-lg` | `clamp(1.125rem, 1.2vw, 1.25rem)` | 1.5 | 0 | body | Hero description, lead paragraphs |
| `text-body` | `1rem` | 1.6 | 0 | body | Default |
| `text-body-sm` | `0.875rem` | 1.5 | 0 | body | Secondary text |
| `text-label` | `0.75rem` | 1.2 | 0.04em | body/mono (medium) | Nav, tags, stat labels, buttons-sm |

**Rules**
- Max line length for body: `65ch`.
- Display text uses `text-wrap: balance`; body uses `text-wrap: pretty`.
- Never set display text below `text-heading-xl` in the display font (condensed faces get illegible small).
- Numbers in stats use `font-variant-numeric: tabular-nums` so count-ups don't jitter.

---

## 4. Spacing

4 px base unit.

| Token | Value | | Token | Value |
|---|---|---|---|---|
| `space-0` | 0 | | `space-10` | 40 px |
| `space-1` | 4 px | | `space-12` | 48 px |
| `space-2` | 8 px | | `space-16` | 64 px |
| `space-3` | 12 px | | `space-20` | 80 px |
| `space-4` | 16 px | | `space-24` | 96 px |
| `space-5` | 20 px | | `space-32` | 128 px |
| `space-6` | 24 px | | `space-40` | 160 px |
| `space-8` | 32 px | | | |

**Fluid layout spacing**

| Token | Value | Use |
|---|---|---|
| `--gutter` | `clamp(1rem, 3vw, 2.5rem)` | Page side padding (16 px minimum on phones) |
| `--space-section` | `clamp(4rem, 10vw, 10rem)` | Vertical padding between sections |
| `--space-stack` | `clamp(1.5rem, 3vw, 3rem)` | Gap between blocks inside a section |
| `--intro-inset` | `clamp(0.5rem, 1.5vw, 1.5rem)` | White frame width before the intro scale-up |

---

## 5. Layout

### 5.1 Breakpoints (mobile-first, `min-width`)

| Token | Width | Typical device |
|---|---|---|
| base | 0 | Phones (design at 360 / 390) |
| `sm` | 640 px | Large phones landscape |
| `md` | 768 px | Tablets portrait |
| `lg` | 1024 px | Tablets landscape, small laptops |
| `xl` | 1280 px | Laptops |
| `2xl` | 1536 px | Desktops |
| `3xl` | 1920 px | Full HD+ |
| `4xl` | 2560 px | QHD / ultrawide |

### 5.2 Grid

| Range | Columns | Gap |
|---|---|---|
| < 768 px | 4 | 16 px |
| 768–1023 px | 8 | 20 px |
| ≥ 1024 px | 12 | 24 px (32 px ≥ 1920) |

- `--container-max: 1760px`. Content sits inside the container; **hero, ribbon, tree and team book are full-bleed**.
- Full-height sections use `min-height: 100svh` (never `100vh`).
- Fixed UI respects `env(safe-area-inset-*)`.

### 5.3 Radius

| Token | Value | Use |
|---|---|---|
| `radius-none` | 0 | Full-bleed sections after intro |
| `radius-xs` | 4 px | Tags, small chips |
| `radius-sm` | 8 px | Inputs, small cards |
| `radius-md` | 12 px | Cards, project panels (2D) |
| `radius-lg` | 20 px | CTA card, modals |
| `radius-xl` | 28 px | Intro frame (hero before scale-up) |
| `radius-pill` | 9999 px | Navbar, buttons |

### 5.4 Z-index

| Token | Value |
|---|---|
| `z-base` | 0 |
| `z-raised` | 10 |
| `z-sticky` | 100 |
| `z-nav` | 1000 |
| `z-overlay` | 1100 |
| `z-transition` | 1200 (TissueTransition layer) |
| `z-toast` | 1300 |

---

## 6. Depth: inner shadows, gradients, glass

**No drop shadows on UI.** Depth is created inward.

### 6.1 Inner-shadow tokens

| Token | Value | Use |
|---|---|---|
| `--inset-raise` | `inset 0 1px 0 0 rgb(255 255 255 / 0.35), inset 0 -3px 0 0 rgb(0 0 0 / 0.22)` | Default button: lit top edge, heavier bottom edge |
| `--inset-raise-dark` | `inset 0 1px 0 0 rgb(255 255 255 / 0.12), inset 0 -3px 0 0 rgb(0 0 0 / 0.5)` | Ink buttons |
| `--inset-pressed` | `inset 0 2px 6px 0 rgb(0 0 0 / 0.30)` | Active / pressed |
| `--inset-field` | `inset 0 -1px 0 0 currentColor` | Sentence-form inputs (underline) |

### 6.2 Gradients

| Token | Value |
|---|---|
| `--gradient-primary` | `linear-gradient(180deg, #FF6038 0%, #FA2E00 52%, #D62700 100%)` |
| `--gradient-ink` | `linear-gradient(180deg, #2A2A2A 0%, #121212 55%, #0A0A0A 100%)` |
| `--gradient-floor` | `radial-gradient(60% 40% at 50% 0%, rgb(250 46 0 / 0.10), transparent 70%)` (cylinder floor glow) |

### 6.3 Liquid glass

Modelled on Apple's Liquid Glass "regular" variant (HIG › Materials): a thin, lightly tinted lens for the **controls and navigation layer only** (navbar, glass buttons, the hero CTA card), never for content. Implemented as the `liquid-glass` Tailwind utility (`globals.css`) plus `LiquidGlassEnhancer` (`components/ui/liquid-glass-enhancer.tsx`).

**Adaptive tint.** Like Apple's regular glass it reads light over bright content and dark over dark content. Tokens are set per surface (`tokens.css`):

| Token | `orange` | `dark` | `light` |
|---|---|---|---|
| `--glass-tint` | `rgb(255 255 255 / .14)` | `rgb(40 40 40 / .32)` | `rgb(255 255 255 / .42)` |
| `--glass-backdrop` | `blur(5px) saturate(165%) brightness(1.1)` | `blur(8px) saturate(160%) brightness(.92)` | `blur(8px) saturate(180%) brightness(1.04)` |
| `--glass-fg` / `--glass-fg-muted` | ink / ink 80 % | white / white 72 % | ink / ink 72 % |
| `--glass-active-bg` / `-fg` | ink / white | white 16 % / white | ink / white |
| `--glass-solid` (no backdrop-filter, reduced transparency) | `#FF7A52` | `#222` | `#F2F2F2` |

The fixed header isn't inside a section, so `HeaderSurface` copies the `data-surface` of whatever section is under it (IntersectionObserver on a 1 px band); before hydration CSS `:has()` borrows the page's first section.

**Layers** (back to front): backdrop (refraction filter + blur/saturate) → tint + crown-to-base body gradient → inner shadows (specular hairline on top, 0.5 px edge thickness, inner glow, base depth) → `::before` 1.5 px rim light whose gradient angle is `--lg-angle` (bright on the light side, fainter on the opposite corner) → `::after` caustic pooling under the crown.

**Refraction (Chromium only).** The enhancer builds a per-element SVG `feDisplacementMap` from a rounded-rect SDF bevel (`lib/glass/displacement-map.ts`) and sets `--lg-filter: url(#…)`, which the utility prepends to `backdrop-filter`. The rim bends the backdrop like a thick lens; the centre is undistorted. Safari/Firefox keep the frosted version. Filters are attached after the intro (they distort under `scale`) and rebuilt on resize.

**Light follows the pointer.** On fine pointers (and without reduced motion) the enhancer eases `--lg-angle` so the rim light turns toward the cursor.

Performance: glass only on small floating controls (never large areas); the enhancer runs at idle after first paint and costs no LCP.

---|---|
| `--glass-bg` | `rgb(10 10 10 / 0.55)` |
| `--glass-blur` | `blur(20px) saturate(160%)` |
| `--glass-border` | `1px solid rgb(255 255 255 / 0.12)` |
| `--glass-shadow` | `var(--inset-glass)` |
| `--glass-fallback-bg` | `rgb(10 10 10 / 0.92)` (when `backdrop-filter` unsupported) |

Performance: `backdrop-filter` is used **only** on the navbar and small floating controls, never on large areas.

---

## 7. Motion

Motion constants live in `src/lib/motion/tokens.ts` and mirror this table. CSS uses the same values as custom properties.

### 7.1 Durations

| Token | ms | Use |
|---|---|---|
| `instant` | 100 | Colour/opacity micro-feedback |
| `fast` | 180 | Hover, press |
| `base` | 280 | Small UI transitions |
| `slow` | 480 | Panels, reveals |
| `slower` | 800 | Section entrances, tissue close |
| `epic` | 1400 | Intro scale-up (max) |

### 7.2 Easings

| Token | CSS | GSAP | Feel |
|---|---|---|---|
| `ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | `"power3.out"` | Default UI |
| `ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | `"expo.out"` | Reveals, intro expansion |
| `ease-in-out` | `cubic-bezier(0.76, 0, 0.24, 1)` | `"power4.inOut"` | Room lift, large moves |
| `ease-settle` | — | `CustomEase "settle"` (overshoot ~4 % then rest) | Letters landing, cylinder bounce |

### 7.3 Springs (custom integrator, `lib/motion/spring.ts`)

| Token | Stiffness | Damping | Mass | Use |
|---|---|---|---|---|
| `spring-letter` | 170 | 18 | 1 | Wordmark hover push/pull |
| `spring-soft` | 120 | 14 | 1 | Tissue pull follow-through |
| `spring-snappy` | 300 | 26 | 1 | Button press, small UI |

### 7.4 Stagger

| Token | Value |
|---|---|
| `stagger-letters` | 0.06 s |
| `stagger-words` | 0.04 s |
| `stagger-items` | 0.08 s |

### 7.5 Signature animation specs

| Animation | Trigger | Spec | Reduced motion |
|---|---|---|---|
| **Intro reveal** | First visit per session (`?intro` forces it) | Orange panel pops from 0.9× into a white frame (inset 8–24 px, radius 18–30 px; 360 ms `ease-out-expo`), holds 40 ms, expands edge to edge (650 ms `ease-in-out`). Pure CSS (`scale` + `transform`, both composited); geometry from an inline pre-paint script. Timings: `lib/motion/tokens.ts` → `intro` | Final state immediately |
| **Wordmark entrance** | With the intro | Letters rise out of the clipped line box, tilted 7° → upright, 35 ms stagger, 700 ms, `ease-settle`; header and hero UI follow from 180 ms (rise 24 px + fade, 45 ms stagger) | Final state immediately |
| **Wordmark bend** | Cursor near the wordmark (mouse) / horizontal finger drag (touch) | Each letter is a rubber stalk anchored at its baseline: it **curves** (12 strips on a quadratic curve, not a skew) toward a nearby cursor, peaking about half a radius away (radius 1.3 letter widths, max top travel 0.16 em), and is whipped by the cursor's horizontal speed; nearest letter stretches up to 3.5 %. `spring-letter`. Armed on pointer intent after the intro, at idle. Tunables: `lib/motion/tokens.ts` → `wordmarkBend` | Disabled |
| **Falling words** | Click/tap a loose word (dashed underline; solid + wobble on hover) | Three sentences rotate every 6.5 s (progress bars; pause on hover/focus, while words are down, or off-screen; a bar click stops rotation). Only loose words fall: matter-js (lazy), gravity 1.2, restitution 0.35, friction 0.6, landing on the stats row's top edge; the staying words FLIP into the gaps (650 ms `ease-out-expo`) to form the second sentence. "Let it fall" / "Put them back" button for keyboard and screen readers. Once per session a teaser drops the first loose word and returns it. Tunables: `lib/motion/tokens.ts` → `fallingWords` | No physics: word disappears, gaps close instantly; no auto-rotation |
| **Stats count-up** | Enters viewport (once) | 1200 ms, `power2.out`, tabular numbers | Final number |
| **Ribbon glide** | Scroll through section 2 (pinned, scrubbed; no autoplay) | One strip of white paper with the projects printed edge to edge (7:5 cards, hairline gaps, 2 px paper margin) bends in an S-curve and slides right to left as you scroll down, back as you scroll up. The curve's phase travels with the scroll, so the bends move along the paper. Satin lighting: a tight glint on bends facing the light, shade on the turned-away side, a soft floor shadow. Hover (mouse): the paper bulges toward you under the card (ease rate 6/s). Click/tap: the tissue pull starts from the card's curved edges. Tunables: `lib/motion/tokens.ts` → `ribbon` | A flat wrapped grid of the cards, no pinning |
| **Tissue pull (open)** | Click a panel | Pinch at the panel's top-right corner: only the corner lifts off (0–32 %), drawn up and toward the eye with a soft shadow under it while the rest still lies flat; then the sheet is drawn out and spreads to the viewport, corner first, far corner last, creasing in flight (22–100 %); 1500 ms, timed (`tissue.openMs`), each stage smootherstep-eased in the shader | Crossfade 300 ms |
| **Tissue tuck (close)** | Close / back | Reverse: the far corner lands first, the pinched corner last, then lies down; 1300 ms (`tissue.closeMs`) | Crossfade 300 ms |
| **Story tree** | Scroll (pinned, `450svh`, eased follow) | On plain white: a seed pops in, shallow roots spread and fade, then the tree grows bottom to top in six tiers (one per milestone): one branch at a time (each limb's part of the tier grows from where it enters out to its tips, lowest first; the next starts once it's mostly grown), each branch thickening as it matures, leaves (dense along the thin wood, clustered at the tips) opening right behind it. After each tier a short pause: the milestone lands (tremor up the tree, label shudder, a light haptic tap on phones) and Lenis softly snaps the scroll there. A breeze with slow gusts moves it throughout (thin, high twigs most); a faint warm shimmer drifts from growing tips. Triangle crown with a central leader; "Today" at the peak. Data: `scripts/generate-tree.ts` → `tree.generated.ts`; tunables: `lib/motion/tokens.ts` → `storyTree` | Fully grown tree, all milestones shown, no motion |
| **Ring exit** | Scroll over the section's last screen | The whole room lifts up off the page like a raised panel (the story section is tucked a screen up underneath it, `z-index` below), casting a soft warm shadow on the white page it uncovers; the 3D scene rises 8 % faster than the page for depth. No fades | Same, without the parallax |
| **Team book** | Scroll through section 4 (pinned, scrubbed) | The closed hardcover squares up as the section arrives, the cover swings open as one stiff board, then each step of scroll turns one page with a corner fold: the corner lifts on an arc, a crease forms, the page's printed back folds over and the next page appears in shadow. Soft snap rests on each spread. Pointer near the outer corner peels it slightly. Tunables: `lib/motion/tokens.ts` → `teamBook` | Flat run of pages, no pinning |
| **How we work** | Section in view; voiceover toggle | Four cursors build a page in one shared file: sketch (pen), design (blocks snap with guides), build (code types, the page comes alive), test (a bug is chased and squashed). Loops on its own clock; while the voiceover plays the board follows its timings. Step buttons jump to a step | Finished page, no movement |
| **Mobile menu** | Menu button | A white frosted half-sheet (88 % white glass, blur 28 px) unfolds from the button (`scale 0.94 → 1`, items settle 40 ms apart) while the page presses back into a rounded card over ink (`scale 0.92`, 28 px corners) under a 12 % white frost (blur 6 px) | Fade only, no squeeze |
| **Inquiry sent** | Submit succeeds | The note settles in (`translateY 1rem → 0`) and a tick draws itself (circle, then check) | Static tick |
| **Button press** | `:active` | `translateY(1px)`, shadow → `--inset-pressed`, `fast` | Same (no motion concern) |

---

## 8. Components

All components consume semantic tokens and work on every surface.

### 8.1 Glass navbar (`GlassNav`)
- Floating pill, top-centre, `z-nav`, `top: max(16px, env(safe-area-inset-top))`.
- `radius-pill`, height 44 px, 4 px padding.
- Liquid glass (§6.3), adapting to the section beneath. Items: Home · Projects · Contact · Appointment. `text-label`, `--glass-fg-muted` → `--glass-fg` on hover; active item gets an inner pill (`--glass-active-bg` with `--inset-raise-dark`).
- < 768 px: logo + menu button; menu opens a white frosted half-sheet at the top (Manrope, numbered rows with hairline partitions and an ↗ arrow each, primary CTA at the bottom) while the page squeezes back (§7.5 Mobile menu).
- Hides on fast scroll down, returns on scroll up (transform only).

### 8.2 Buttons (`Button`)
| Variant | Background | Label | Depth |
|---|---|---|---|
| `primary` (on dark/light) | `--gradient-primary` | `ink-950` | `--inset-raise` |
| `primary` (on orange) | `--gradient-ink` | `white` | `--inset-raise-dark` |
| `glass` | Liquid glass (§6.3) | `--glass-fg` | Glass layers (§6.3) |
| `ghost` | transparent | `--fg` | `inset 0 0 0 1px var(--border)` |

| Size | Height | Padding-inline | Type |
|---|---|---|---|
| `sm` | 36 px | 14 px | `text-label` |
| `md` | 44 px | 20 px | `text-body-sm` medium |
| `lg` | 56 px | 28 px | `text-body` semibold |

States: hover → `brightness(1.12)` (fine pointers only) · active → `--inset-pressed` + `translateY(1px)` · focus-visible → `2px solid var(--focus-ring)`, offset 3 px · disabled → 40 % opacity, no pointer events. Radius `radius-pill`. Minimum touch target 44 px (sm gets an invisible hit-area extension).

### 8.3 Stat counter (`Stat`)
- Number in `text-stat`, label in `text-label` + `--fg-muted`, right-aligned in hero.

### 8.4 CTA card (`CtaCard`)
- Bottom-right of hero; liquid glass (§6.3), `radius-lg`; eyebrow `text-label` muted, label `text-heading-md` semibold; arrow in a `--glass-active-bg` circle, nudges 2 px toward its target on hover.

### 8.5 Project panel (`ProjectPanel`)
- Aspect ratio **4:5**; image fills; overlay gradient bottom 40 % (`ink-950` → transparent); title `text-heading-md`, category `text-label`.
- In 3D: same art rendered to a texture; 2D fallback uses `radius-md`.

### 8.6 Sentence form (`InquiryForm`)
- Inputs inline in a sentence, inheriting the sentence's font size (`clamp(1.5rem, 3.4vw, 3rem)`, Manrope medium, line-height 1.75), on the `orange` surface.
- Input style: no box; `--inset-field` underline; placeholder in `--fg-muted`; width grows with content (`field-sizing: content` with `ch`-based fallback).
- Shared `Select` in its inline variant, styled as a blank with a chevron (empty state shows "choose" in the placeholder colour). Errors: dashed underline on the field plus an `aria-live` list below.
- Submit = `primary lg` button.

### 8.7 Milestone label (`Milestone`)
- Year in `text-label` (`orange-600`), message in `text-body` `ink-950`, connected to its branch by a 1 px `ink-300` leader line. Max width 28ch.

### 8.8 Team book (`features/team-book`)
- Landscape hardcover, pages 1.42 : 1. Cloth cover in warm linen with an orange spine band; "SIDE / BY SIDE" in Outrun (BY SIDE in `orange-500`); a 3 px orange board rim and a thin page block.
- Pages: warm paper `#F8F4ED` with fine grain (`public/textures/paper-grain.svg`), running heads and folios in Manrope small caps, display titles in Outrun. Spreads: contents, opener, then per person a portrait plate (left) and a chapter (right: "THE <ANGLE>"; Dhruval's has a few lines in his voice, What I do and a sign-off). His freelance colleagues get their name and designation only; the copy never calls anyone a team, a founder or an employee.
- Motion: the book squares up as the section scrolls in; the cover swings as a stiff board; paper pages turn with a corner fold (crease, printed back, shadow pocket underneath). Phones: the spine runs across the top and pages turn upward. Tunables: `lib/motion/tokens.ts` → `teamBook`.

### 8.13 How we work (`features/how-we-work`)
- A step rail (Idea, Design, Build, Test: photo, Outrun title, one plain sentence, a progress bar) beside a dotted design-file board; on screens under 1024 px the board sits above the rail and stays in view.
- Four named cursors (Dhruval orange with ink text, Krupa violet, Tejas green, Vedant blue) do their step in turn; a black caption pill names it. The voiceover toggle is a pill with an orange play disc and a small level meter while it plays.

### 8.10 Footer (`SiteFooter`)
- `dark` surface: eyebrow + "Let's make it real." + Book a call + email; Explore and Say hello link columns; the DRIMIN wordmark at full width with the cursor bend (`BendingWord`); copyright and back-to-top on a hairline.

### 8.9 Focus & selection
- Focus ring: `2px solid var(--focus-ring)`, offset 3 px, `radius` matches element.
- `::selection { background: var(--selection-bg); color: var(--bg) }`.

### 8.11 Shared dropdown (`Select`)

Form dropdowns share `components/ui/select.tsx`: boxed fields and conversational underlines use one native select with a rounded `ink-50` picker, ink selected rows, orange checkmarks and 44 px option targets. Customizable-select support enhances the picker; other browsers retain their native keyboard/touch picker. Menus and triggers stay within the viewport and honour reduced motion.

### 8.12 Responsive case studies and booking

Speakora and ShreeRam Milks use their generated portrait project photography on phones, stacked at the start of the story instead of the desktop app-screen row. The same portrait pair appears only once on each screen size. Other case studies retain their own responsive layouts. Story grids use shrinkable tracks so they cannot expand the page. Mobile case images use generated 800 px sources through responsive `<picture>` selection; larger screens retain full-size sources. Appointment fieldsets and grid tracks also shrink within the viewport, with dates scrolling inside their own strip.

### 8.14 Dhruval's portfolio (`features/portfolio`)

`/dhruval-portfolio` is Dhruval's personal portfolio for people who hire designers, separate from the studio's `/projects`. A case study opens with a banner made from its real screens (a wide and a tall version), then title, facts, problem, research, solution and result. Section titles stick beside the text from 1024 px. Screens keep their own proportions inside a 1 px `ink-200` ring; app screens become a swipeable strip on phones. The only motion is the scroll-driven settle on wide pictures, off with reduced motion. Dashboard captures use sample data, and the page says so. Content lives in `src/content/portfolio/`, pictures are built by `scripts/prepare-portfolio-images.py`.

---

### 8.15 Weekly feature (`features/weekly-feature`)

Recent pieces of work between the ribbon and the story tree, newest first and one below the other, each a silent loop (16:9 from 48rem, 4:5 below). Copy and file folder live in `src/content/weekly-feature.ts`; a new piece gets a new folder in `public/features/`.
A whole card opens its website in a new tab; the pause button sits above that link. The film loads only on screen, pauses off screen, and with reduced motion or data saving waits for the play button.
The section is opaque, at least `100svh` tall and `z-index: 2`, because the story tree is tucked one screen up beneath it.

## 9. Paper ribbon (work section)

One long strip of white paper on a white stage, the projects printed along it, bent into a snake-like S-curve. Code: `src/features/project-ribbon/` (raw WebGL2, no 3D library).

| Parameter | Value |
|---|---|
| Ribbon | Height min(42 % of the stage height, 60 % of its width). Cards 7:5, rounded 3.5 % of their height, 8 px gaps, 2 px paper above and below, drawn in the shader so edges stay crisp. Paper `#FCFBF9`, its back `#F0EEEC` |
| Curve | Depth amplitude 0.55 ribbon heights, wavelength 3.2 ribbon heights, measured by arc length so the paper never stretches. Camera FOV 30°, raised 20 % of its distance |
| Light | Key light from the upper left: diffuse plus a tight glint (`pow 90`) and a broad sheen (`pow 12`); grazing angles darken slightly. No drop shadows on the cards; one soft floor shadow under the sheet |
| Images | One texture-array layer per project: 1000 px wide on medium/high tiers, 700 px on low. Canvas DPR capped at 1.75 / 1.5 / 1.25 |
| First paint | The server renders the same cards as a flat row on paper (real images, same scroll mapping), so the section shows instantly; the WebGL paper fades in once its images are uploaded |

## 10. Illustration direction (Roots → Tree)

Background: `white`. Style target: **refined illustrative realism**, botanical-plate quality with clean vector shapes (final style pending client reference).

| Element | Colours | Notes |
|---|---|---|
| Soil layers | `#3B2A20`, `#5A4030`, `#7A5A42` | Horizontal strata, subtle grain via pattern, darker with depth |
| Roots | `#6B4B36` → `#8A6A50` (tips) | Tapered fills, fine root hairs near tips |
| Bark | `#4A3527` → `#2E2119` (shadow side) | Tapered filled branches; darker on one side for volume |
| Leaves (young → mature) | `#A7C957` → `#6A994E` → `#386641` | Unfold with rotation; colour matures over growth |
| Blossoms / accent leaves | `orange-500`, `orange-300` | Appear at 90–100 % growth: the tree becomes the brand |
| Milestone leaders | `ink-300` | 1 px lines |

Rules: no outlines around shapes; volume through two-tone fills; asymmetric structure; leaves vary in size (±25 %), rotation (±35°) and timing.

---

## 11. Iconography & imagery

- Icons: 24 px grid, 1.5 px stroke, round caps/joins, `currentColor`. Arrow (↗) is the signature CTA icon.
- Project imagery: minimum 2000 px on the long edge, delivered as high-quality JPEG/PNG; pipeline outputs AVIF/WebP and per-tier texture sizes.
- Portraits: consistent lighting/background treatment across the team.

---

## 12. Token implementation (reference)

```css
/* src/styles/tokens.css (excerpt; full file generated from this document) */
:root {
  --color-orange-500: #FA2E00;
  --color-orange-600: #D62700;
  --color-ink-950: #0A0A0A;
  --color-white: #FFFFFF;

  --gutter: clamp(1rem, 3vw, 2.5rem);
  --space-section: clamp(4rem, 10vw, 10rem);

  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --duration-slow: 480ms;
}

[data-surface="orange"] { --bg: var(--color-orange-500); --fg: var(--color-ink-950); --fg-display: var(--color-white); --accent: var(--color-ink-950); --focus-ring: var(--color-ink-950); }
[data-surface="dark"]   { --bg: var(--color-ink-950);    --fg: var(--color-white);    --fg-display: var(--color-white); --accent: var(--color-orange-500); --focus-ring: var(--color-orange-400); }
[data-surface="light"]  { --bg: var(--color-white);      --fg: var(--color-ink-950);  --fg-display: var(--color-ink-950); --accent: var(--color-orange-600); --focus-ring: var(--color-orange-600); }
```

```css
/* src/styles/globals.css: expose to Tailwind v4 */
@import "tailwindcss";
@import "./tokens.css";

@theme inline {
  --color-bg: var(--bg);
  --color-fg: var(--fg);
  --color-accent: var(--accent);
  --font-display: var(--font-display);
  --font-body: var(--font-body);
  --breakpoint-3xl: 120rem;
  --breakpoint-4xl: 160rem;
}
```

---

## 13. Pending inputs

- [x] Display and body fonts (Outrun, Manrope). ⚠️ Outrun commercial licence still needed
- [x] Logo package (`assets/brand/RGB`): the mark alone (EM in the D outline, `BrandMark`) sits top-left in the surface's display colour (white on orange), icon → `app/icon.svg`, `apple-icon.png`, `favicon.ico`, PWA icons. Note: the logo files use `#FF5500` while the site brand is `#FA2E00`; confirm which orange is canonical
- [ ] Tree style reference image
- [ ] Confirm About/Team and Inquiry surfaces (proposed: light, orange)


Game controls: keyboard instructions and contextual action hints live inside the pause (II) menu on desktop and mobile, keeping the gameplay view clear. Touch action pads remain available during play; the pause panel scrolls on short screens.

Game audio: pause menu includes touch-friendly Music, Sound effects & animals, and Dialogue sliders (defaults 80%, 80%, 100%). Preferences persist locally. Music ducks under spoken dialogue; prerecorded speech and animal clips load on demand. Device media volume controls the final output.

Animal companions speak their written dialogue in a distinct character voice, just like the toy companions. Barks and growls are additional action effects, not replacements for conversation.

Fire rendering: flame sprites animate independently of a persistent scene light so activation does not change shader light counts. Companions prepare solid/fading shaders before first appearance. Stage teardown releases shared geometry, materials, textures, skeletons, and environment render targets.

### Home showcase and accent balance

The hero remains white. The selected-work ring is the only full orange home section; elsewhere orange is a restrained accent (roughly 10% of the composition), including the brand mark and favicon. Contact stays white and the footer stays dark. Brand orange is `#FA2E00` on every device.

The ring includes Idea to Orbit with a static, tier-sized WebP banner, studio development credit and a Play game link to `/play`. Clicking that panel opens the game directly; other panels retain their tissue transitions. No game engine or live demo runs in the home ring.

On landscape screens, the caption uses a solid orange panel with the existing medium radius and surface border. This keeps the title, description and Play link readable as the band turns behind the column, without changing the camera framing.

### Orbit progress strip

A short, borderless progress line sits at the top center of the game. A white queen dot and small mint soldier dots show world positions automatically; amber indicates combat and red indicates wounded soldiers. A small metre counter sits below the line. The strip has no controls, background panel, expansion, motion effects or pause behavior. Character rendering, materials and lighting match commit 8a92b1d.

Orbit objectives appear as a small, centered two-line subtitle below the progress strip. The first line states the next action; the second gives the mission Knight's state, health and direction/distance. Captured soldiers show checkpoint recovery instructions. Dialogue subtitles and character lighting remain unchanged.
