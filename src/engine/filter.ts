import type { Complex } from "./complex";
import { signedFrequency } from "./epicycles";

export type Band = { low: number; high: number };

/** Keep bins whose absolute frequency lies inside any band. Frequencies are in cycles per record. */
export function maskBins(bins: Complex[], bands: Band[]): Complex[] {
  const n = bins.length;
  return bins.map((bin, index) => {
    const freq = Math.abs(signedFrequency(index, n));
    const keep = bands.some((band) => freq >= band.low && freq <= band.high);
    return keep ? bin : { re: 0, im: 0 };
  });
}

export function lowPass(bins: Complex[], cutoff: number): Complex[] {
  return maskBins(bins, [{ low: 0, high: cutoff }]);
}

export function highPass(bins: Complex[], cutoff: number): Complex[] {
  const n = bins.length;
  return maskBins(bins, [{ low: cutoff, high: n / 2 }]);
}

/** Positive frequency bin and its negative twin. A real signal needs both removed. */
export function conjugateIndexes(index: number, n: number): number[] {
  if (n <= 0) return [];
  const i = ((index % n) + n) % n;
  const mirror = (n - i) % n;
  return i === mirror ? [i] : [i, mirror];
}

export function removeFrequencies(bins: Complex[], indexes: number[]): Complex[] {
  const drop = new Set(indexes.flatMap((index) => conjugateIndexes(index, bins.length)));
  return bins.map((bin, index) => (drop.has(index) ? { re: 0, im: 0 } : bin));
}

export function keepStrongest(bins: Complex[], fraction: number): Complex[] {
  const n = bins.length;
  const keep = Math.max(1, Math.round(n * Math.min(1, Math.max(0, fraction))));
  const order = bins
    .map((bin, index) => ({ index, mag: Math.hypot(bin.re, bin.im) }))
    .sort((a, b) => b.mag - a.mag);
  const allowed = new Set(order.slice(0, keep).map((item) => item.index));
  return bins.map((bin, index) => (allowed.has(index) ? bin : { re: 0, im: 0 }));
}

export function zeroPhase(bins: Complex[]): Complex[] {
  return bins.map((bin) => ({ re: Math.hypot(bin.re, bin.im), im: 0 }));
}
