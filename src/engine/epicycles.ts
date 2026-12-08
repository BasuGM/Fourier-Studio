import type { Complex } from "./complex";
import { fft, ifft } from "./dft";
import { bounds, meanDistance, prepareClosedPath, type Vec2 } from "./resample";

export type FrequencyOrder = "magnitude" | "frequency";

export type Coefficient = {
  /** Signed frequency. Positive rotates one way, negative the other. */
  k: number;
  re: number;
  im: number;
};

export type EpicycleFrame = {
  /** Chain of partial sums, including the origin. */
  points: Vec2[];
  radii: number[];
};

export function signedFrequency(index: number, n: number): number {
  if (index <= n / 2) return index;
  return index - n;
}

export function toCoefficients(bins: Complex[]): Coefficient[] {
  const n = bins.length;
  return bins.map((bin, index) => ({
    k: signedFrequency(index, n),
    re: bin.re,
    im: bin.im,
  }));
}

export function coefficientMagnitude(c: Coefficient): number {
  return Math.hypot(c.re, c.im);
}

export function selectCoefficients(
  all: Coefficient[],
  count: number,
  order: FrequencyOrder,
): Coefficient[] {
  const ranked = [...all];
  if (order === "magnitude") {
    ranked.sort((a, b) => coefficientMagnitude(b) - coefficientMagnitude(a) || Math.abs(a.k) - Math.abs(b.k));
  } else {
    ranked.sort((a, b) => Math.abs(a.k) - Math.abs(b.k) || a.k - b.k);
  }
  const keep = Math.max(0, Math.min(Math.round(count), ranked.length));
  return ranked.slice(0, keep);
}

export function coefficientsFromPath(points: Vec2[]): Coefficient[] {
  if (points.length === 0) return [];
  const signal = points.map((p) => ({ re: p.x, im: p.y }));
  return toCoefficients(fft(signal));
}

export function reconstructPoint(coeffs: Coefficient[], t: number): Vec2 {
  let re = 0;
  let im = 0;
  const base = 2 * Math.PI * t;
  for (const c of coeffs) {
    const angle = base * c.k;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    re += c.re * cos - c.im * sin;
    im += c.re * sin + c.im * cos;
  }
  return { x: re, y: im };
}

export function reconstructPath(coeffs: Coefficient[], steps: number): Vec2[] {
  const count = Math.max(2, steps);
  const out: Vec2[] = [];
  for (let i = 0; i < count; i++) out.push(reconstructPoint(coeffs, i / count));
  return out;
}

export function epicycleFrame(coeffs: Coefficient[], t: number): EpicycleFrame {
  const points: Vec2[] = [{ x: 0, y: 0 }];
  const radii: number[] = [];
  let re = 0;
  let im = 0;
  const base = 2 * Math.PI * t;
  for (const c of coeffs) {
    const angle = base * c.k;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    re += c.re * cos - c.im * sin;
    im += c.re * sin + c.im * cos;
    points.push({ x: re, y: im });
    radii.push(coefficientMagnitude(c));
  }
  return { points, radii };
}

export function reconstructionError(original: Vec2[], reconstructed: Vec2[]): number {
  const box = bounds(original);
  const diagonal = Math.hypot(box.maxX - box.minX, box.maxY - box.minY) || 1;
  return meanDistance(original, reconstructed) / diagonal;
}

export type PathAnalysis = {
  sampled: Vec2[];
  all: Coefficient[];
  selected: Coefficient[];
  reconstructed: Vec2[];
  error: number;
};

export function analyzePath(
  points: Vec2[],
  options: { samples: number; smoothing: number; harmonics: number; order: FrequencyOrder },
): PathAnalysis {
  const sampled = prepareClosedPath(points, options.samples, options.smoothing);
  const all = coefficientsFromPath(sampled);
  const selected = selectCoefficients(all, options.harmonics, options.order);
  const reconstructed = reconstructPath(selected, Math.max(sampled.length, 2));
  return {
    sampled,
    all,
    selected,
    reconstructed,
    error: reconstructionError(sampled, reconstructed),
  };
}

export function signalFromCoefficients(coeffs: Coefficient[], n: number): Complex[] {
  const bins: Complex[] = Array.from({ length: n }, () => ({ re: 0, im: 0 }));
  for (const c of coeffs) {
    const index = c.k >= 0 ? c.k : n + c.k;
    if (index >= 0 && index < n) bins[index] = { re: c.re, im: c.im };
  }
  return ifft(bins);
}
