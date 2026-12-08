export type Vec2 = { x: number; y: number };

function pathLength(points: Vec2[], closed: boolean): { lengths: number[]; total: number } {
  const segments = closed ? points.length : Math.max(0, points.length - 1);
  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i < segments; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    lengths.push(len);
    total += len;
  }
  return { lengths, total };
}

function sampleByLength(points: Vec2[], count: number, closed: boolean): Vec2[] {
  if (points.length === 0 || count <= 0) return [];
  if (points.length === 1 || count === 1) return [{ ...points[0] }];
  const { lengths, total } = pathLength(points, closed);
  if (total < 1e-9) return Array.from({ length: count }, () => ({ ...points[0] }));
  const out: Vec2[] = [];
  let seg = 0;
  let traveled = 0;
  const last = lengths.length;
  for (let i = 0; i < count; i++) {
    const target = (i / (closed ? count : count - 1)) * total;
    while (seg < last - 1 && traveled + lengths[seg] < target - 1e-9) {
      traveled += lengths[seg];
      seg++;
    }
    const len = lengths[seg] ?? 0;
    const t = len < 1e-9 ? 0 : Math.min(1, Math.max(0, (target - traveled) / len));
    const a = points[seg];
    const b = points[(seg + 1) % points.length];
    out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  return out;
}

export function resampleClosed(points: Vec2[], count: number): Vec2[] {
  return sampleByLength(points, count, true);
}

export function resampleOpen(points: Vec2[], count: number): Vec2[] {
  return sampleByLength(points, count, false);
}

export function smoothPath(points: Vec2[], amount: number, closed = true): Vec2[] {
  if (amount <= 0 || points.length < 3) return points.map((p) => ({ ...p }));
  const radius = Math.max(1, Math.round(amount * 12));
  const n = points.length;
  const out: Vec2[] = [];
  for (let i = 0; i < n; i++) {
    let x = 0;
    let y = 0;
    let w = 0;
    for (let k = -radius; k <= radius; k++) {
      let idx = i + k;
      if (closed) idx = (idx + n) % n;
      else idx = Math.min(n - 1, Math.max(0, idx));
      const weight = radius + 1 - Math.abs(k);
      x += points[idx].x * weight;
      y += points[idx].y * weight;
      w += weight;
    }
    out.push({ x: x / w, y: y / w });
  }
  return out;
}

/** Subtract the centroid and scale the farthest point to radius 1. */
export function centerAndScale(points: Vec2[]): Vec2[] {
  if (points.length === 0) return [];
  let cx = 0;
  let cy = 0;
  for (const p of points) {
    cx += p.x;
    cy += p.y;
  }
  cx /= points.length;
  cy /= points.length;
  let maxR = 0;
  const shifted = points.map((p) => {
    const x = p.x - cx;
    const y = p.y - cy;
    maxR = Math.max(maxR, Math.hypot(x, y));
    return { x, y };
  });
  if (maxR < 1e-9) return shifted;
  return shifted.map((p) => ({ x: p.x / maxR, y: p.y / maxR }));
}

export function prepareClosedPath(points: Vec2[], samples: number, smoothing: number): Vec2[] {
  if (points.length < 2) return [];
  const count = Math.max(8, Math.round(samples));
  const smoothed = smoothPath(points, smoothing, true);
  return centerAndScale(resampleClosed(smoothed, count));
}

export function bounds(points: Vec2[]): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  return { minX, minY, maxX, maxY };
}

export function meanDistance(a: Vec2[], b: Vec2[]): number {
  const n = Math.min(a.length, b.length);
  if (n === 0) return 0;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += Math.hypot(a[i].x - b[i].x, a[i].y - b[i].y);
  return sum / n;
}
