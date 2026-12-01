/*
 * The page fold, in a page's own coordinates: origin at the spine's top end, x across the page,
 * y down it (landscape: the spine is the left edge; portrait phones: the top edge). Pure math:
 * the controller turns the result into clip-paths and one matrix.
 */
export type Point = readonly [number, number];
export type Axis = "h" | "v";

export interface Fold {
  /** The part of the page still lying flat. */
  stay: Point[];
  /** The part that has folded over, before it moves (page coordinates). */
  folded: Point[];
  /** Where the folded part lands (page coordinates). */
  flap: Point[];
  /** The flap's clip in the back page's own coordinates. */
  flapClip: Point[];
  /** CSS matrix(a, b, c, d, e, f) placing the back page so its folded part lands on `flap`. */
  matrix: readonly [number, number, number, number, number, number];
  /** Midpoint of the fold line and its unit normal (pointing from the corner towards the spine). */
  mid: Point;
  normal: Point;
  /** How far the corner has travelled (px). */
  reach: number;
}

const dot = (a: Point, b: Point): number => a[0] * b[0] + a[1] * b[1];

/** Keeps the part of a convex polygon on one side of the line through `m` with normal `n`. */
export function clipHalf(poly: readonly Point[], m: Point, n: Point, keepPositive: boolean): Point[] {
  const sign = keepPositive ? 1 : -1;
  const side = (p: Point): number => sign * ((p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1]);
  const out: Point[] = [];
  poly.forEach((cur, i) => {
    const prev = poly[(i + poly.length - 1) % poly.length];
    const fc = side(cur), fp = side(prev);
    const cross = (): Point => { const t = fp / (fp - fc); return [prev[0] + (cur[0] - prev[0]) * t, prev[1] + (cur[1] - prev[1]) * t]; };
    if (fc >= 0) {
      if (fp < 0) out.push(cross());
      out.push(cur);
    } else if (fp >= 0) out.push(cross());
  });
  return out;
}

/**
 * Where the bottom outer corner is at turn progress `e` (already eased, 0 → 1), lifted by `lift`
 * (0 → 1 → 0 across the turn). The paper never stretches: the corner stays within one page length
 * of the spine end beside it, and within the diagonal of the far one.
 */
export function cornerAt(e: number, lift: number, w: number, h: number, axis: Axis): Point {
  let p: Point = axis === "v" ? [w - lift * w * 0.3, h - 2 * h * e] : [w - 2 * w * e, h - lift * h * 0.34];
  const limits: [Point, number][] = [[axis === "v" ? [w, 0] : [0, h], axis === "v" ? h : w], [[0, 0], Math.hypot(w, h)]];
  for (const [a, r] of limits) {
    const vx = p[0] - a[0], vy = p[1] - a[1], l = Math.hypot(vx, vy);
    if (l > r) p = [a[0] + (vx * r) / l, a[1] + (vy * r) / l];
  }
  return p;
}

/** The fold for a page of size w × h whose bottom outer corner has moved to `corner`. */
export function foldPage(corner: Point, w: number, h: number, axis: Axis): Fold | null {
  const c: Point = [w, h];
  const d: Point = [corner[0] - c[0], corner[1] - c[1]];
  const reach = Math.hypot(d[0], d[1]);
  if (reach < 0.5) return null;
  const n: Point = [d[0] / reach, d[1] / reach];
  const m: Point = [(c[0] + corner[0]) / 2, (c[1] + corner[1]) / 2];
  const rect: Point[] = [[0, 0], [w, 0], [w, h], [0, h]];
  const stay = clipHalf(rect, m, n, true);
  const folded = clipHalf(rect, m, n, false);
  const k0 = 2 * dot(m, n);
  /* Reflection across the fold line; the back page is also mirrored across the spine once. */
  const reflect = (p: Point): Point => { const k = 2 * dot(p, n) - k0; return [p[0] - k * n[0], p[1] - k * n[1]]; };
  const mirror = axis === "v" ? (p: Point): Point => [p[0], h - p[1]] : (p: Point): Point => [w - p[0], p[1]];
  const o = reflect(mirror([0, 0])), ex = reflect(mirror([1, 0])), ey = reflect(mirror([0, 1]));
  return {
    stay,
    folded,
    flap: folded.map(reflect),
    flapClip: folded.map(mirror),
    matrix: [ex[0] - o[0], ex[1] - o[1], ey[0] - o[0], ey[1] - o[1], o[0], o[1]],
    mid: m,
    normal: n,
    reach,
  };
}

export function polygon(points: readonly Point[]): string {
  return points.length ? `polygon(${points.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(",")})` : "polygon(0 0)";
}
