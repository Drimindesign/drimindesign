import { teamBook as tune } from "@/lib/motion/tokens";

/*
 * The book's scroll timeline. `arrive` (0 → 1) runs while the section scrolls into view; `q`
 * (0 → 1) is the pinned scroll after that. Leaf k owns one share of `q` and turns in the middle
 * of it; a short rest follows the last turn.
 */
export const LEAF_COUNT = 5;
const SHARE = 1 / (LEAF_COUNT + tune.tailShares);

const smooth = (t: number): number => t * t * (3 - 2 * t);
const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

/** How far leaf k has turned (0 = lying on the right, 1 = lying on the left). */
export function turnOf(q: number, k: number): number {
  const local = (q - k * SHARE) / SHARE;
  const [a, b] = tune.turnWindow;
  return smooth(clamp01((local - a) / (b - a)));
}

/** Pinned-scroll positions where a spread lies still: closed, then after each turn. */
export function restPoints(): number[] {
  const [a, b] = tune.turnWindow;
  const dwell = (b + 1 + a) / 2 - 1;
  return [a * SHARE * 0.4, ...Array.from({ length: LEAF_COUNT }, (_, k) => Math.min(1, (k + 1 + dwell) * SHARE))].map((q) => +q.toFixed(4));
}
