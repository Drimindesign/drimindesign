/*
 * The ribbon's S-curve, z = A·sin(kx + phase), measured by arc length so the paper never
 * stretches: a point a given distance along the paper always lands that far along the curve.
 * Pure, and allocation-free once created.
 */
export interface RibbonPath {
  readonly step: number;
  readonly xs: Float32Array;
  /** Arc length from the left end of the measured window to each sample. */
  readonly ss: Float32Array;
  amp: number;
  k: number;
  phase: number;
}

/** A path sampled every `step` px across [-halfWidth, halfWidth]. */
export function createPath(halfWidth: number, step: number): RibbonPath {
  const n = Math.ceil((2 * halfWidth) / step) + 1;
  const xs = new Float32Array(n);
  for (let i = 0; i < n; i++) xs[i] = -halfWidth + i * step;
  return { step, xs, ss: new Float32Array(n), amp: 0, k: 0, phase: 0 };
}

export function slopeAt(path: RibbonPath, x: number): number {
  return path.amp * path.k * Math.cos(path.k * x + path.phase);
}

export function zAt(path: RibbonPath, x: number): number {
  return path.amp * Math.sin(path.k * x + path.phase);
}

/** Re-measures arc length for a new curve (midpoint rule per step). */
export function measure(path: RibbonPath, amp: number, k: number, phase: number): void {
  path.amp = amp;
  path.k = k;
  path.phase = phase;
  const { xs, ss, step } = path;
  ss[0] = 0;
  for (let i = 1; i < xs.length; i++) {
    const d = slopeAt(path, xs[i] - step / 2);
    ss[i] = ss[i - 1] + step * Math.sqrt(1 + d * d);
  }
}

/** Arc length at x = 0, the centre of the stage. */
export function midArc(path: RibbonPath): number {
  const { xs, ss, step } = path;
  const i = Math.min(xs.length - 2, Math.max(0, Math.floor((0 - xs[0]) / step)));
  return ss[i] + (ss[i + 1] - ss[i]) * ((0 - xs[i]) / step);
}

/** The x reached after travelling `a` along the curve (clamped to the measured window). */
export function xAt(path: RibbonPath, a: number): number {
  const { xs, ss } = path;
  let lo = 0;
  let hi = ss.length - 1;
  if (a <= ss[lo]) return xs[lo];
  if (a >= ss[hi]) return xs[hi];
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (ss[mid] < a) lo = mid;
    else hi = mid;
  }
  return xs[lo] + (xs[hi] - xs[lo]) * ((a - ss[lo]) / (ss[hi] - ss[lo]));
}
