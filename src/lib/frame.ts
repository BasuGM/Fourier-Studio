import { bounds, type Vec2 } from "../engine/resample";

/** Fraction of each canvas edge kept clear of the fitted box. */
const EDGE = 0.04;

export type ViewFrame = {
  cx: number;
  cy: number;
  /** CSS pixels per world unit. */
  fit: number;
};

/**
 * Place a path in the canvas. `pad` grows the box by that many world units
 * on every side so circles around the line have room.
 */
export function fitFrame(points: Vec2[], width: number, height: number, pad = 0): ViewFrame {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const availW = w * (1 - EDGE * 2);
  const availH = h * (1 - EDGE * 2);
  if (points.length === 0) {
    return { cx: 0, cy: 0, fit: Math.min(availW, availH) / 2 };
  }
  const box = bounds(points);
  const cx = (box.minX + box.maxX) / 2;
  const cy = (box.minY + box.maxY) / 2;
  const extra = Math.max(0, pad);
  const spanW = Math.max(0.2, box.maxX - box.minX + extra * 2);
  const spanH = Math.max(0.2, box.maxY - box.minY + extra * 2);
  const fit = Math.min(availW / spanW, availH / spanH);
  return { cx, cy, fit: Number.isFinite(fit) && fit > 0 ? fit : 1 };
}
