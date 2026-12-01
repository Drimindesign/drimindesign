import { easeOutQuart, getLenis, onLenis } from "@/lib/motion/smooth-scroll";
import { scroll, teamBook as tune } from "@/lib/motion/tokens";
import { LEAF_COUNT, restPoints, turnOf } from "./book-timeline";
import { cornerAt, foldPage, polygon, type Axis } from "./fold";
import styles from "./team-book.module.css";

const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const DEG = Math.PI / 180;
const INK = "26,20,14";

interface Leaf {
  el: HTMLElement;
  a: HTMLElement;
  b: HTMLElement;
  dim: HTMLElement | null;
  cover: boolean;
}

/*
 * Drives the team book from scroll. Reads one rect per frame, writes only transforms, opacity and
 * clip-paths, and does nothing while the page is still. The turning page is drawn by a fold rig:
 * the part still lying flat, the folded-over flap showing the page's back, and two shadow layers.
 */
export function attachBook(stage: HTMLElement, section: HTMLElement, hint: HTMLElement | null): () => void {
  const bookEl = stage.querySelector<HTMLElement>("[data-book]");
  const floorEl = stage.querySelector<HTMLElement>("[data-floor]");
  if (!bookEl || !floorEl) return () => undefined;
  const book: HTMLElement = bookEl, floor: HTMLElement = floorEl;
  const leaves: Leaf[] = Array.from(book.querySelectorAll<HTMLElement>("[data-leaf]")).map((el, i) => ({
    el,
    a: el.querySelector<HTMLElement>('[data-face="a"]') as HTMLElement,
    b: el.querySelector<HTMLElement>('[data-face="b"]') as HTMLElement,
    dim: el.querySelector<HTMLElement>(`[data-face="a"] > .${styles.dim}`),
    cover: i === 0,
  }));
  const casts = Array.from(book.querySelectorAll<HTMLElement>("[data-cast]"));
  const portrait = matchMedia("(max-width: 639px)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* The fold rig: built once, given whichever page is turning. */
  const div = (cls: string, parent: HTMLElement): HTMLElement => { const d = document.createElement("div"); d.className = cls; parent.appendChild(d); return d; };
  const rig = div(styles.rig, book);
  rig.setAttribute("aria-hidden", "true");
  const under = div("", rig);
  const underBar = div(styles.rigBar, under);
  const front = div(styles.rigFront, rig);
  const flapWrap = div("", rig);
  const flap = div(styles.rigFlap, flapWrap);
  const over = div(styles.rigOver, flapWrap);
  const overBar = div(styles.rigBar, over);
  let rigLeaf = -1;
  rig.style.transform = `translateZ(${(LEAF_COUNT * 0.6 + 2).toFixed(1)}px)`;

  let axis: Axis = portrait.matches ? "v" : "h";
  let pw = 1, ph = 1, sectionH = 1, vh = 1;
  let arrive = 0, q = 0, peek = 0, peekTarget = 0;
  const measure = (): void => {
    axis = portrait.matches ? "v" : "h";
    const base = book.querySelector<HTMLElement>("[data-base]");
    pw = base?.offsetWidth ?? 1;
    ph = base?.offsetHeight ?? 1;
    sectionH = section.offsetHeight;
    vh = window.innerHeight;
    rigLeaf = -1;
  };

  function fold(leaf: Leaf, index: number, u: number): void {
    if (rigLeaf !== index) {
      rigLeaf = index;
      front.replaceChildren(...Array.from(leaf.a.children).filter((c) => !c.classList.contains(styles.dim)).map((c) => c.cloneNode(true)));
      flap.replaceChildren(...Array.from(leaf.b.children).map((c) => c.cloneNode(true)));
    }
    const f = foldPage(cornerAt(ease(u), Math.sin(Math.PI * u), pw, ph, axis), pw, ph, axis);
    if (!f) {
      front.style.clipPath = "none";
      flapWrap.style.visibility = under.style.visibility = "hidden";
      return;
    }
    flapWrap.style.visibility = under.style.visibility = "";
    front.style.clipPath = polygon(f.stay);
    flap.style.transform = `matrix(${f.matrix.map((v, i) => v.toFixed(i < 4 ? 5 : 2)).join(",")})`;
    flap.style.clipPath = polygon(f.flapClip);
    over.style.clipPath = polygon(f.flap);
    under.style.clipPath = polygon(f.folded);
    /* Shade strength grows with the fold and fades as the page lands. */
    const k = clamp01(f.reach / (pw * 0.6)) * (1 - clamp01((u - 0.86) / 0.14));
    const s = (v: number): string => (v * k).toFixed(3);
    const span = Math.hypot(pw, ph) * 2;
    const angle = Math.atan2(f.normal[0], -f.normal[1]) / DEG;
    const at = `translate(${f.mid[0].toFixed(1)}px, ${f.mid[1].toFixed(1)}px) rotate(${angle.toFixed(2)}deg)`;
    const wUnder = Math.min(Math.max(f.reach * 0.6, 10), pw * 0.42), wOver = Math.min(Math.max(f.reach * 0.55, 8), pw * 0.4);
    /* The pocket under the lifted page, darkest at the crease. */
    under.style.background = `rgba(${INK},${s(0.1)})`;
    Object.assign(underBar.style, { width: `${2 * span}px`, height: `${wUnder}px`, transform: `${at} translate(${-span}px, 0)`,
      background: `linear-gradient(180deg, rgba(${INK},${s(0.62)}), rgba(${INK},${s(0.3)}) 18%, rgba(${INK},${s(0.1)}) 55%, transparent)` });
    /* The flap: solid paper rolling over, shaded at the crease with a soft highlight on the roll. */
    over.style.background = `rgba(60,44,28,${s(0.06)})`;
    Object.assign(overBar.style, { width: `${2 * span}px`, height: `${wOver}px`, transform: `${at} translate(${-span}px, ${-wOver}px)`,
      background: `linear-gradient(0deg, rgba(${INK},${s(0.45)}), rgba(${INK},${s(0.22)}) 3%, rgba(${INK},${s(0.1)}) 12%, rgba(255,255,255,${s(0.16)}) 34%, rgba(255,255,255,0) 58%, rgba(${INK},${s(0.12)}))` });
    flapWrap.style.filter = `drop-shadow(${(-f.normal[0] * 6 * k).toFixed(1)}px ${(-f.normal[1] * 6 * k + 2).toFixed(1)}px ${(10 * k + 2).toFixed(1)}px rgba(${INK},${s(0.34)}))`;
  }

  function draw(): void {
    const a = ease(arrive);
    const open = turnOf(q, 0);
    const v = axis === "v";
    const shift = v ? `translateY(${(-ph / 2 * (1 - open)).toFixed(1)}px)` : `translateX(${(-pw / 2 * (1 - open)).toFixed(1)}px)`;
    book.style.transform = `${shift} rotateX(${lerp(36, v ? 6 : 9, a).toFixed(2)}deg) rotateY(${(v ? 0 : lerp(-18, 0, a)).toFixed(2)}deg) rotateZ(${lerp(v ? -3 : 5, 0, a).toFixed(2)}deg) scale(${lerp(0.84, 1, a).toFixed(4)})`;
    floor.style.opacity = (0.55 + 0.45 * a).toFixed(3);
    floor.style.transform = v
      ? `translate(-50%, ${(ph * (0.42 + 0.45 * open)).toFixed(1)}px) scaleY(${(1 + open * 0.25).toFixed(3)})`
      : `translate(-50%, ${(ph * 0.36).toFixed(1)}px) scaleX(${(1 + open * 0.95).toFixed(3)})`;

    let lift = 0, folding = -1, foldU = 0, peeked = false;
    leaves.forEach((leaf, k) => {
      let u = turnOf(q, k);
      if (u < 0.0005 && !peeked) { peeked = true; u = peek * (leaf.cover ? 0.03 : tune.peek); }
      if (leaf.cover) {
        /* The hardcover swings as one stiff board. */
        const s = Math.sin(Math.PI * u);
        const z = lerp(LEAF_COUNT * 0.6 + 0.8, -1, u) + s * pw * 0.015;
        leaf.el.style.transform = v ? `translateZ(${z.toFixed(2)}px) rotateX(${(180 * u).toFixed(3)}deg)` : `translateZ(${z.toFixed(2)}px) rotateY(${(-180 * u).toFixed(3)}deg)`;
        if (leaf.dim) leaf.dim.style.opacity = (0.3 * Math.sin(Math.min(180 * u, 90) * DEG) * (u < 0.5 ? 1 : 0)).toFixed(3);
        lift = Math.max(lift, s);
        return;
      }
      /* Paper pages lie flat at rest; the one in motion is drawn by the fold rig. */
      const turned = u > 0.5;
      const z = turned ? k * 0.6 + 0.2 : (LEAF_COUNT - k) * 0.6;
      leaf.el.style.transform = `translateZ(${z.toFixed(1)}px) ${v ? "rotateX" : "rotateY"}(${turned ? (v ? 180 : -180) : 0}deg)`;
      const turning = u > 0.0005 && u < 0.9995;
      leaf.el.style.visibility = turning ? "hidden" : "";
      if (turning && folding < 0) { folding = k; foldU = u; }
      lift = Math.max(lift, Math.sin(Math.PI * u) * 0.5);
    });
    rig.style.visibility = folding >= 0 ? "visible" : "hidden";
    if (folding >= 0) fold(leaves[folding], folding, foldU);
    const cast = (0.22 * lift).toFixed(3);
    casts.forEach((c, i) => {
      c.style.opacity = cast;
      c.style.background = `linear-gradient(${v ? (i ? "0deg" : "180deg") : i ? "270deg" : "90deg"}, rgba(${INK},0.5), rgba(${INK},0.15) 4%, transparent 22%)`;
    });
    if (hint) hint.style.opacity = String(Math.max(0, 1 - open * 1.5));
  }

  let frame = 0;
  const update = (): void => {
    frame = 0;
    const top = section.getBoundingClientRect().top;
    arrive = clamp01((vh - top) / vh);
    q = clamp01(-top / Math.max(1, sectionH - vh));
    draw();
  };
  const schedule = (): void => { if (!frame) frame = requestAnimationFrame(update); };
  const onResize = (): void => { measure(); schedule(); };

  /* A laptop pointer near the outer corner peels it up a little, inviting a turn. */
  let peekFrame = 0, last = 0;
  const peekTick = (now: number): void => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    peek = peekTarget + (peek - peekTarget) * Math.exp(-dt * tune.peekRate);
    draw();
    if (Math.abs(peek - peekTarget) > 0.002) peekFrame = requestAnimationFrame(peekTick);
    else { peekFrame = 0; last = 0; }
  };
  const onPointer = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") return;
    const r = stage.getBoundingClientRect();
    const target = (axis === "v" ? e.clientY - r.top > r.height * 0.6 : e.clientX - r.left > r.width * 0.62) ? 1 : 0;
    if (target !== peekTarget) { peekTarget = target; if (!peekFrame) peekFrame = requestAnimationFrame(peekTick); }
  };
  const onLeave = (): void => { peekTarget = 0; if (!peekFrame) peekFrame = requestAnimationFrame(peekTick); };

  /* Clicking the book scrolls to the next spread (right/bottom half) or the previous one. */
  const rests = restPoints();
  const onClick = (e: MouseEvent): void => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    const r = stage.getBoundingClientRect();
    const forward = axis === "v" ? e.clientY - r.top > r.height * 0.55 : e.clientX - r.left > r.width * 0.5;
    const target = forward ? rests.find((x) => x > q + 0.01) ?? rests[rests.length - 1] : [...rests].reverse().find((x) => x < q - 0.01) ?? rests[0];
    const y = section.getBoundingClientRect().top + window.scrollY + target * (sectionH - vh);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 1.3, easing: easeOutQuart });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  /* Soft snap onto each spread, so the scroll comes to rest with a page lying flat. */
  let destroySnap: (() => void) | undefined;
  let disposed = false;
  const stopWaiting = onLenis((lenis) => {
    void import("lenis/snap").then(({ default: Snap }) => {
      if (disposed) return;
      const snap = new Snap(lenis, { type: "proximity", duration: scroll.snapDurationS, easing: easeOutQuart, distanceThreshold: scroll.snapThreshold, debounce: scroll.snapDebounceMs });
      snap.addElements(Array.from(section.querySelectorAll<HTMLElement>("[data-snap]")), { align: "start" });
      destroySnap = () => snap.destroy();
    });
  });

  measure();
  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  portrait.addEventListener("change", onResize);
  stage.addEventListener("click", onClick);
  if (fine) { stage.addEventListener("pointermove", onPointer); stage.addEventListener("pointerleave", onLeave); }

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    cancelAnimationFrame(peekFrame);
    stopWaiting();
    destroySnap?.();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", onResize);
    portrait.removeEventListener("change", onResize);
    stage.removeEventListener("click", onClick);
    stage.removeEventListener("pointermove", onPointer);
    stage.removeEventListener("pointerleave", onLeave);
    rig.remove();
    book.style.transform = "";
    leaves.forEach((leaf) => { leaf.el.style.transform = ""; leaf.el.style.visibility = ""; });
  };
}
