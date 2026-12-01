import styles from "./how-we-work.module.css";

export interface BoardOptions {
  steps: readonly { action: string; who: string }[];
  /** When each voice segment starts (s): intro, the four steps, outro. */
  marks: readonly number[];
  duration: number;
  launched: string;
  /** The UX designer's user flow: a title, three screens and a persona note. */
  flow: { title: string; nodes: readonly string[]; persona: string };
  /** The voiceover, once someone has pressed play. */
  audio: () => HTMLAudioElement | null;
}

export interface Board {
  /** Jump the story to t seconds. */
  seek: (t: number) => void;
  dispose: () => void;
}

/* Each person's cursor colour; Dhruval's orange pill takes dark text (no white on orange). */
const CURSORS = [
  { color: "#fa2e00", ink: "#0a0a0a" },
  { color: "#7c3aed", ink: "#ffffff" },
  { color: "#047857", ink: "#ffffff" },
  { color: "#1d4ed8", ink: "#ffffff" },
];
/* The sketch: header bar and logo dot, hero image with a mountain and sun, a button, two text lines (frame %). */
const SKETCH = [
  "M8 8.5 C30 7.5 70 9 92 8 L92.5 20 C70 20.5 30 19.5 8.5 20.5 Z",
  "M15 14.2 m-3.2 0 a3.2 3.2 0 1 0 6.4 0 a3.2 3.2 0 1 0 -6.4 0",
  "M23 14 C30 13 38 15 46 13.6",
  "M8 25 C35 24.4 65 25.6 92 25 L91.6 63 C65 63.6 35 62.4 8.4 63.2 Z",
  "M14 58 L32 41 L44 51 L58 36 L84 58",
  "M75 33 m-3.5 0 a3.5 3.5 0 1 0 7 0 a3.5 3.5 0 1 0 -7 0",
  "M8 70 C24 69.5 42 70.5 58 70 L58.2 82 C42 82.4 24 81.6 8.2 82 Z",
  "M16 76 C26 75 36 77 48 75.6",
  "M8 88 C30 87 50 89 80 87.6",
];
/* Krupa's blocks: where they land and where they start, scattered (frame %). */
const BLOCKS = [
  { x: 8, y: 8, w: 84, h: 12.5, dx: -40, dy: -12, r: -9 },
  { x: 8, y: 25, w: 84, h: 38, dx: 34, dy: 20, r: 7 },
  { x: 8, y: 70, w: 50, h: 12, dx: -34, dy: 24, r: -12 },
];
const CODE: readonly [string, string?][] = [
  ["<"], ["Hero", "k"], ["\n  "], ["title", "a"], ["="], ['"Ideas, made real."', "s"], ["\n  "], ["image", "a"], ["={houseOfDiams}"], ["\n  "], ["cta", "a"], ["="], ['"Start a project"', "s"], ["\n/>"],
];
const CODE_TEXT = CODE.map((c) => c[0]).join("");
const ARROW = (c: string): string => `<svg viewBox="0 0 18 18"><path d="M2 1.5 L2 15 L5.8 11.4 L8.3 16.6 L10.6 15.6 L8.2 10.5 L13.6 10.4 Z" fill="${c}" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>`;

const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (t: number, a: number, b: number): number => clamp01((t - a) / (b - a));
type P = [number, number];
const mix = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/*
 * The shared design file. Every visual state is a pure function of one time t (the voiceover's
 * clock while it plays, the board's own clock otherwise), so seeking and looping are exact.
 * Only transform, opacity and a few small paints change; nothing runs off-screen.
 */
export function createBoard(mount: HTMLElement, root: HTMLElement, opt: BoardOptions): Board {
  const { marks } = opt;
  const LOOP = opt.duration + 2.5;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = (tag: string, cls: string, parent: Element, html = ""): HTMLElement => {
    const e = document.createElement(tag);
    e.className = cls;
    e.innerHTML = html;
    parent.appendChild(e);
    return e;
  };

  const chip = el("div", styles.chip, mount);
  const frameLabel = el("div", styles.frameLabel, mount, "Drimin — New project");
  const frame = el("div", styles.frame, mount);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", styles.sketch);
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("preserveAspectRatio", "none");
  frame.appendChild(svg);
  const paths = SKETCH.map((d) => {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
    return p;
  });
  const lens = paths.map((p) => p.getTotalLength());
  const total = lens.reduce((a, b) => a + b, 0);
  paths.forEach((p, i) => { p.style.strokeDasharray = String(lens[i]); });
  const blocks = BLOCKS.map((b, i) => {
    const html = [
      `<span class="${styles.dot}"></span><span class="${styles.bar}"></span><span class="${styles.logo}">DRIMIN</span>`,
      `<svg viewBox="0 0 24 16"><path d="M1 15 L8 6 L13 11 L17 7 L23 15 Z"/></svg><img src="/projects/house-of-diams-v2-700.webp" alt="" loading="lazy" decoding="async">`,
      `<span class="${styles.fill}"></span><span class="${styles.label}">Start a project →</span>`,
    ][i];
    const e = el("div", `${styles.block} ${[styles.b0, styles.b1, styles.b2][i]}`, frame, html);
    Object.assign(e.style, { left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` });
    return { ...b, e };
  });
  const logo = blocks[0].e.querySelector<HTMLElement>(`.${styles.logo}`);
  const bar = blocks[0].e.querySelector<HTMLElement>(`.${styles.bar}`);
  const heroImg = blocks[1].e.querySelector<HTMLElement>("img");
  const heroIcon = blocks[1].e.querySelector<HTMLElement>("svg");
  const btnFill = blocks[2].e.querySelector<HTMLElement>(`.${styles.fill}`);
  const btnLabel = blocks[2].e.querySelector<HTMLElement>(`.${styles.label}`);
  const guides = [el("div", `${styles.guide} ${styles.guideH}`, frame), el("div", `${styles.guide} ${styles.guideV}`, frame)];
  const badge = el("div", styles.badge, frame, `✓ ${opt.launched}`);
  const editor = el("div", styles.editor, mount, `<div class="${styles.tabs}"><b>hero.tsx</b><span>styles.css</span></div><div></div>`);
  const code = editor.lastElementChild as HTMLElement;
  const bug = el("div", styles.bug, mount, `<svg viewBox="0 0 20 20"><ellipse cx="10" cy="11" rx="5" ry="6.5" fill="#1c1c1c"/><circle cx="10" cy="4.6" r="2.6" fill="#1c1c1c"/><path d="M10 5 V17.5" stroke="#fa2e00"/><path d="M5 8 L1.5 6 M5 11 L1 11 M5.5 14 L2 16.5 M15 8 L18.5 6 M15 11 L19 11 M14.5 14 L18 16.5" stroke="#1c1c1c" stroke-width="1.1" stroke-linecap="round"/></svg>`);
  const splat = el("div", styles.splat, mount, `<svg viewBox="0 0 40 40"><path d="M20 6 C23 12 30 8 29 15 C35 15 36 22 30 24 C34 30 27 34 23 30 C21 37 15 35 15 29 C9 32 5 26 10 22 C4 19 7 12 13 14 C12 8 17 4 20 6 Z" fill="#1c1c1c"/></svg>`);
  const toast = el("div", styles.toast, mount, `✓ Bug fixed · ${opt.steps[3].who}`);
  /* The user flow card shares the editor's spot: the UX step uses it, the build step swaps in the code. */
  const flow = el("div", styles.flow, mount, `<span class="${styles.flowTitle}">${opt.flow.title}</span><p class="${styles.persona}">${opt.flow.persona}</p>`);
  const persona = flow.querySelector<HTMLElement>(`.${styles.persona}`);
  const nodes = opt.flow.nodes.map((label, k) => {
    if (k > 0) el("span", styles.arrow, flow);
    return el("span", styles.node, flow, label);
  });
  const arrows = Array.from(flow.querySelectorAll<HTMLElement>(`.${styles.arrow}`));
  const cursors = opt.steps.map((s, i) => {
    const c = el("div", styles.cursor, mount, `${ARROW(CURSORS[i].color)}<span>${s.who}</span>`);
    const pill = c.lastElementChild as HTMLElement;
    pill.style.background = CURSORS[i].color;
    pill.style.color = CURSORS[i].ink;
    return c;
  });
  const rail = Array.from(root.querySelectorAll<HTMLElement>("[data-step]"));

  /* Geometry, in board pixels. */
  let flowStops: P[] = [];
  let W = 1, H = 1, F = { x: 0, y: 0, w: 1, h: 1 }, E = { x: 0, y: 0, w: 1, h: 1 }, charW = 7, lineH = 18, narrow = false;
  const layout = (): void => {
    W = mount.clientWidth; H = mount.clientHeight; narrow = W < 560;
    F = narrow ? { x: W * 0.06, y: H * 0.15, w: W * 0.88, h: H * 0.52 } : { x: W * 0.05, y: H * 0.16, w: W * 0.56, h: H * 0.78 };
    E = narrow ? { x: W * 0.06, y: H * 0.72, w: W * 0.88, h: H * 0.24 } : { x: W * 0.64, y: H * 0.32, w: W * 0.33, h: H * 0.42 };
    const box = (e: HTMLElement, r: typeof F): void => { Object.assign(e.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` }); };
    box(frame, F); box(editor, E); box(flow, E);
    flow.dataset.dir = narrow ? "row" : "col";
    /* Where the UX designer's cursor stops on the persona note and each screen (measured once per resize). */
    const m = mount.getBoundingClientRect();
    flowStops = [persona, ...nodes].map((e): P => {
      const r = e ? e.getBoundingClientRect() : m;
      return [r.left - m.left + r.width * 0.55, r.top - m.top + r.height * 0.6];
    });
    Object.assign(frameLabel.style, { left: `${F.x}px`, top: `${F.y}px` });
    frame.style.fontSize = `${Math.max(10, F.w * 0.034)}px`;
    const cs = getComputedStyle(editor);
    lineH = parseFloat(cs.lineHeight) || 18;
    charW = (parseFloat(cs.fontSize) || 12) * 0.6;
  };
  const fp = (px: number, py: number): P => [F.x + (px / 100) * F.w, F.y + (py / 100) * F.h];
  const blockAt = (b: (typeof blocks)[number], k: number): P => { const c = fp(b.x + b.w / 2, b.y + b.h / 2); return [c[0] + (b.dx / 100) * F.w * (1 - k), c[1] + (b.dy / 100) * F.h * (1 - k)]; };
  const rest = (i: number, now: number): P => {
    /* Resting spots leave room for each name tag to the cursor's right. */
    const spots: P[] = narrow ? [[0.08, 0.11], [0.74, 0.11], [0.76, 0.67], [0.1, 0.67]] : [[0.66, 0.18], [0.86, 0.16], [0.84, 0.84], [0.66, 0.88]];
    return [spots[i][0] * W + Math.sin(now * 0.9 + i * 2) * 5, spots[i][1] * H + Math.cos(now * 0.7 + i) * 4];
  };
  const bugAt = (s: number): P => fp(50 + 36 * Math.sin(s * 9) * Math.cos(s * 3.2), 52 + 28 * Math.sin(s * 12 + 1));

  let chipText = "", activeStep = -2;
  function render(t: number, now: number): void {
    const local = (i: number): number => clamp01((t - marks[i + 1]) / (marks[i + 2] - marks[i + 1]));
    const sIdea = local(0), sDesign = local(1), sBuild = local(2), sTest = local(3);
    const out = clamp01((t - marks[5]) / Math.max(0.1, opt.duration - marks[5]));
    const enter = ease(seg(t, 0, marks[1] * 0.85));
    const pos: P[] = [0, 1, 2, 3].map((i) => mix([i % 2 ? W + 40 : -40, (i < 2 ? -0.1 : 1.1) * H], rest(i, now), enter));

    /* Idea: Dhruval's pen draws the page as a rough wireframe; his cursor rides the pen tip. */
    const drawn = ease(seg(sIdea, 0.44, 0.93)) * total;
    let acc = 0, tip: P | null = null;
    paths.forEach((p, i) => {
      const d = clamp01((drawn - acc) / lens[i]) * lens[i];
      p.style.strokeDashoffset = String(lens[i] - d);
      if (d > 0 && d < lens[i]) { const q = p.getPointAtLength(d); tip = fp(q.x, q.y); }
      acc += lens[i];
    });
    svg.style.opacity = String(1 - 0.75 * seg(sDesign, 0.1, 0.95));
    /* Discover: first the persona, then each screen of the user flow, then the wireframe sketch. */
    const flowIn = seg(t, marks[1] - 0.4, marks[1]) * (1 - seg(sBuild, 0, 0.06));
    flow.style.opacity = String(flowIn);
    editor.style.opacity = String(seg(sBuild, 0, 0.06) * (t < marks[1] ? 0 : 1));
    if (persona) persona.style.opacity = String(ease(seg(sIdea, 0.02, 0.08)));
    nodes.forEach((n, k) => {
      const v = ease(seg(sIdea, 0.08 + 0.11 * k, 0.15 + 0.11 * k));
      n.style.opacity = String(v);
      n.style.transform = `scale(${(0.9 + 0.1 * v).toFixed(3)})`;
      if (k > 0) arrows[k - 1].style.setProperty("--a", String(seg(sIdea, 0.03 + 0.11 * k, 0.08 + 0.11 * k)));
    });
    if (tip) pos[0] = tip;
    else if (sIdea > 0 && sIdea < 0.44) {
      const stops: P[] = [rest(0, now), ...flowStops, fp(8, 8.5)];
      const at = [0, 0.05, 0.12, 0.23, 0.34, 0.44];
      const k = Math.max(0, at.findIndex((x, i) => sIdea >= x && sIdea < (at[i + 1] ?? 1)));
      pos[0] = mix(stops[k], stops[Math.min(k + 1, stops.length - 1)], ease(seg(sIdea, at[k], at[k] + 0.05)));
    }

    /* Design: Krupa drags three blocks onto the sketch; alignment guides flash as each snaps. */
    let guide = -1;
    blocks.forEach((b, k) => {
      const a0 = 0.04 + k * 0.3, s0 = a0 + 0.07, e0 = s0 + 0.2;
      const kk = ease(seg(sDesign, s0, e0));
      b.e.style.transform = `translate(${((b.dx / 100) * F.w * (1 - kk)).toFixed(1)}px, ${((b.dy / 100) * F.h * (1 - kk)).toFixed(1)}px) rotate(${(b.r * (1 - kk)).toFixed(2)}deg)`;
      b.e.style.opacity = String(clamp01(sDesign * 12));
      if (sDesign >= a0 && sDesign < s0) pos[1] = mix(k === 0 ? rest(1, now) : blockAt(blocks[k - 1], 1), blockAt(b, 0), ease(seg(sDesign, a0, s0)));
      else if (sDesign >= s0 && sDesign <= e0 + 0.03) pos[1] = blockAt(b, kk);
      if (sDesign > e0 && sDesign < e0 + 0.06) guide = k;
    });
    if (sDesign > 0.96 && sDesign < 1) pos[1] = mix(blockAt(blocks[2], 1), rest(1, now), seg(sDesign, 0.96, 1));
    if (guide >= 0) {
      Object.assign(guides[0].style, { top: `${blocks[guide].y}%`, opacity: "1" });
      Object.assign(guides[1].style, { left: `${blocks[guide].x}%`, opacity: "1" });
    } else { guides[0].style.opacity = "0"; guides[1].style.opacity = "0"; }

    /* Build: Tejas types the component; when it compiles, the design comes alive. */
    const typed = Math.floor(CODE_TEXT.length * seg(sBuild, 0.06, 0.72));
    let left = typed, html = "";
    for (const [txt, cls] of CODE) {
      const take = txt.slice(0, Math.max(0, left));
      left -= txt.length;
      if (!take) break;
      const esc = take.replace(/&/g, "&amp;").replace(/</g, "&lt;");
      html += cls ? `<span class="${styles[cls]}">${esc}</span>` : esc;
    }
    code.innerHTML = `${html}<span class="${styles.caret}"></span>`;
    const before = CODE_TEXT.slice(0, typed);
    const line = (before.match(/\n/g) ?? []).length, col = typed - (before.lastIndexOf("\n") + 1);
    const caret: P = [E.x + 14 + Math.min(col, 30) * charW, E.y + 34 + line * lineH + lineH * 0.5];
    if (sBuild > 0 && sBuild < 0.06) pos[2] = mix(rest(2, now), caret, ease(seg(sBuild, 0, 0.06)));
    else if (sBuild >= 0.06 && sBuild < 0.78) pos[2] = caret;
    else if (sBuild >= 0.78 && sBuild < 1) pos[2] = mix(caret, rest(2, now), ease(seg(sBuild, 0.78, 0.95)));
    const alive = ease(seg(sBuild, 0.74, 0.96));
    if (logo && bar && heroImg && heroIcon && btnFill && btnLabel) {
      logo.style.opacity = String(alive); bar.style.opacity = String(1 - alive);
      heroImg.style.opacity = String(alive); heroIcon.style.opacity = String(1 - alive);
      btnFill.style.transform = `scaleX(${alive})`; btnLabel.style.opacity = String(alive);
    }

    /* Test: a bug wanders across the design; Vedant chases and squashes it. */
    const hunting = sTest > 0.04 && sTest < 0.74;
    const squash = bugAt(0.74);
    if (hunting) {
      const b = bugAt(sTest), b2 = bugAt(sTest - 0.004);
      bug.style.opacity = String(seg(sTest, 0.04, 0.1));
      bug.style.transform = `translate(${b[0].toFixed(1)}px, ${b[1].toFixed(1)}px) rotate(${(Math.atan2(b[1] - b2[1], b[0] - b2[0]) * 57.3 + 90).toFixed(1)}deg)`;
      const lag = bugAt(sTest - 0.05 * (1 - seg(sTest, 0.5, 0.74)));
      pos[3] = mix(rest(3, now), [lag[0] + 10, lag[1] + 8], ease(seg(sTest, 0.04, 0.16)));
    } else bug.style.opacity = "0";
    const fixed = sTest >= 0.74 && t < marks[5] + 1.5;
    splat.style.opacity = fixed ? String(1 - seg(t, marks[5], marks[5] + 1.5)) : "0";
    splat.style.transform = `translate(${squash[0]}px, ${squash[1]}px) scale(${fixed ? 0.6 + 0.4 * ease(seg(sTest, 0.74, 0.78)) : 0.5})`;
    toast.style.opacity = sTest >= 0.76 ? String(seg(sTest, 0.76, 0.8) * (1 - seg(t, marks[5] + 0.5, marks[5] + 1.5))) : "0";
    toast.style.transform = `translate(${squash[0] + 18}px, ${squash[1] - 40}px)`;
    if (sTest >= 0.74 && sTest < 0.86) pos[3] = [squash[0] + 2, squash[1] + 2];
    else if (sTest >= 0.86 && sTest < 1) pos[3] = mix(squash, rest(3, now), ease(seg(sTest, 0.86, 1)));

    /* Outro: the page is ready; everyone gathers round it. */
    const gather = ease(seg(out, 0, 0.45));
    if (gather > 0) {
      const around: P[] = [fp(20, 96), fp(46, 99), fp(72, 97), fp(96, 92)];
      pos.forEach((p, i) => { pos[i] = mix(p, [around[i][0] + Math.sin(now + i) * 3, around[i][1] + Math.cos(now * 0.8 + i) * 3], gather); });
    }
    badge.style.opacity = String(ease(seg(out, 0.05, 0.3)));
    badge.style.transform = `translate(-50%, -50%) scale(${(0.9 + 0.1 * ease(seg(out, 0.05, 0.3))).toFixed(3)})`;
    cursors.forEach((c, i) => { c.style.transform = `translate(${pos[i][0].toFixed(1)}px, ${pos[i][1].toFixed(1)}px)`; });

    /* The step rail and the board caption follow the story. */
    const step = t < marks[1] ? -1 : t >= marks[5] ? 4 : [0, 1, 2, 3].find((i) => t < marks[i + 2]) ?? 4;
    if (step !== activeStep) {
      activeStep = step;
      rail.forEach((r, i) => {
        r.toggleAttribute("data-active", i === step);
        r.toggleAttribute("data-done", i < step);
      });
    }
    if (step >= 0 && step < 4) rail[step]?.style.setProperty("--p", local(step).toFixed(3));
    const text = step === -1 ? "A new project arrives" : step === 4 ? opt.launched : `0${step + 1} · ${opt.steps[step].action}`;
    if (text !== chipText) { chipText = text; chip.textContent = text; chip.dataset.step = String(step); }
  }

  /* The clock: the voice while it plays, otherwise the board's own, looping while on screen. */
  let t = 0, visible = false, raf = 0, last = 0;
  const frameFn = (nowMs: number): void => {
    raf = 0;
    const dt = last ? Math.min(0.05, (nowMs - last) / 1000) : 0;
    last = nowMs;
    const audio = opt.audio();
    if (audio && !audio.paused) t = audio.currentTime;
    else if (!reduced) t = (t + dt) % LOOP;
    render(reduced && !(audio && !audio.paused) ? marks[5] + 1 : t, reduced ? 0 : nowMs / 1000);
    if (visible && document.visibilityState === "visible") raf = requestAnimationFrame(frameFn);
    else last = 0;
  };
  const start = (): void => { if (!raf && visible) raf = requestAnimationFrame(frameFn); };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }, { threshold: 0.1 });
  io.observe(mount);
  const onVisibility = (): void => start();
  document.addEventListener("visibilitychange", onVisibility);
  const ro = new ResizeObserver(() => { layout(); render(t, performance.now() / 1000); });
  ro.observe(mount);
  layout();
  render(reduced ? marks[5] + 1 : 0, 0);

  return {
    seek(next) { t = next; render(t, performance.now() / 1000); start(); },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      mount.replaceChildren();
    },
  };
}
