import type { Vec2 } from "./resample";

function dist(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Order open strokes so each one starts near the previous end. Strokes may be reversed. */
export function orderStrokes(strokes: Vec2[][]): Vec2[][] {
  const pool = strokes.filter((s) => s.length > 0).map((s) => s.map((p) => ({ ...p })));
  if (pool.length === 0) return [];
  const ordered: Vec2[][] = [pool.shift()!];
  while (pool.length > 0) {
    const end = ordered[ordered.length - 1][ordered[ordered.length - 1].length - 1];
    let best = 0;
    let bestDist = Infinity;
    let reverse = false;
    for (let i = 0; i < pool.length; i++) {
      const stroke = pool[i];
      const dStart = dist(end, stroke[0]);
      const dEnd = dist(end, stroke[stroke.length - 1]);
      if (dStart < bestDist) {
        bestDist = dStart;
        best = i;
        reverse = false;
      }
      if (dEnd < bestDist) {
        bestDist = dEnd;
        best = i;
        reverse = true;
      }
    }
    const next = pool.splice(best, 1)[0];
    ordered.push(reverse ? next.reverse() : next);
  }
  return ordered;
}

/** Insert straight travel samples between strokes so one complex signal can draw them all. */
export function joinStrokes(strokes: Vec2[][], connectors = 6): Vec2[] {
  const ordered = orderStrokes(strokes);
  const out: Vec2[] = [];
  for (const stroke of ordered) {
    if (out.length > 0 && stroke.length > 0) {
      const a = out[out.length - 1];
      const b = stroke[0];
      for (let s = 1; s <= connectors; s++) {
        const t = s / (connectors + 1);
        out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      }
    }
    out.push(...stroke);
  }
  return out;
}
