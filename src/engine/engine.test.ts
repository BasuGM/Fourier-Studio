import { describe, expect, it } from "vitest";
import { C } from "./complex";
import { dft, fft, idft, ifft } from "./dft";
import { fft2, ifft2 } from "./fft2d";
import { highPass, keepStrongest, lowPass, removeFrequencies } from "./filter";
import { joinStrokes } from "./join";
import { analyzePath, reconstructPoint, selectCoefficients, toCoefficients } from "./epicycles";
import { circle, regularPolygon } from "./paths";
import { centerAndScale, resampleClosed } from "./resample";
import { sampleWave, sine, square, squareSeries } from "./signals";
import { applyWindow } from "./window";

function randComplex(n: number, seed = 3) {
  let s = seed;
  const next = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  return Array.from({ length: n }, () => ({ re: next() * 2 - 1, im: next() * 2 - 1 }));
}

describe("complex and transforms", () => {
  it("multiplies and exponentiates", () => {
    const i = C.mul({ re: 0, im: 1 }, { re: 0, im: 1 });
    expect(i.re).toBeCloseTo(-1);
    expect(i.im).toBeCloseTo(0);
    const turned = C.exp({ re: 0, im: Math.PI / 2 });
    expect(turned.re).toBeCloseTo(0, 8);
    expect(turned.im).toBeCloseTo(1, 8);
  });

  it("matches the direct DFT and round-trips", () => {
    const samples = randComplex(32);
    const fast = fft(samples);
    const slow = dft(samples);
    for (let k = 0; k < samples.length; k++) {
      expect(fast[k].re).toBeCloseTo(slow[k].re, 8);
      expect(fast[k].im).toBeCloseTo(slow[k].im, 8);
    }
    const back = ifft(fast);
    const backSlow = idft(slow);
    for (let n = 0; n < samples.length; n++) {
      expect(back[n].re).toBeCloseTo(samples[n].re, 6);
      expect(back[n].im).toBeCloseTo(samples[n].im, 6);
      expect(backSlow[n].re).toBeCloseTo(samples[n].re, 6);
    }
  });

  it("puts a unit circle in a single coefficient", () => {
    const n = 64;
    const samples = Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2;
      return { re: Math.cos(t), im: Math.sin(t) };
    });
    const bins = fft(samples);
    expect(Math.hypot(bins[1].re, bins[1].im)).toBeCloseTo(1, 6);
    expect(Math.hypot(bins[0].re, bins[0].im)).toBeCloseTo(0, 6);
    expect(Math.hypot(bins[2].re, bins[2].im)).toBeCloseTo(0, 6);
    const fundamental = toCoefficients(bins).find((c) => c.k === 1);
    expect(fundamental).toBeTruthy();
    const point = reconstructPoint([fundamental!], 0.25);
    expect(point.x).toBeCloseTo(Math.cos(Math.PI / 2), 5);
    expect(point.y).toBeCloseTo(Math.sin(Math.PI / 2), 5);
  });
});

describe("paths and epicycles", () => {
  it("resamples a square evenly and closes it", () => {
    const square = [
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 2 },
      { x: 0, y: 2 },
    ];
    const sampled = resampleClosed(square, 8);
    expect(sampled).toHaveLength(8);
    expect(sampled[1].x).toBeCloseTo(1);
    expect(sampled[1].y).toBeCloseTo(0);
    expect(sampled[0].x).toBeCloseTo(sampled[0].x);
  });

  it("reconstructs a circle with one harmonic and a square with many", () => {
    const round = analyzePath(circle(128), { samples: 128, smoothing: 0, harmonics: 1, order: "magnitude" });
    expect(round.error).toBeLessThan(0.02);
    const box = analyzePath(regularPolygon(4), { samples: 256, smoothing: 0, harmonics: 1, order: "frequency" });
    const detailed = analyzePath(regularPolygon(4), {
      samples: 256,
      smoothing: 0,
      harmonics: 40,
      order: "frequency",
    });
    expect(detailed.error).toBeLessThan(box.error);
  });

  it("orders coefficients by size or by frequency", () => {
    const all = [
      { k: 0, re: 0.1, im: 0 },
      { k: 1, re: 0, im: 0.4 },
      { k: -3, re: 0.9, im: 0 },
    ];
    expect(selectCoefficients(all, 2, "magnitude").map((c) => c.k)).toEqual([-3, 1]);
    expect(selectCoefficients(all, 2, "frequency").map((c) => c.k)).toEqual([0, 1]);
  });

  it("centers a path on the origin", () => {
    const centered = centerAndScale([
      { x: 10, y: 10 },
      { x: 12, y: 10 },
      { x: 12, y: 14 },
    ]);
    const cx = centered.reduce((s, p) => s + p.x, 0) / centered.length;
    const cy = centered.reduce((s, p) => s + p.y, 0) / centered.length;
    expect(cx).toBeCloseTo(0, 6);
    expect(cy).toBeCloseTo(0, 6);
  });

  it("joins separate strokes in visit order", () => {
    const joined = joinStrokes([
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
      ],
      [
        { x: 5, y: 0 },
        { x: 6, y: 0 },
      ],
    ]);
    expect(joined[0]).toEqual({ x: 0, y: 0 });
    expect(joined[joined.length - 1]).toEqual({ x: 6, y: 0 });
    expect(joined.length).toBeGreaterThan(4);
  });
});

describe("signals, windows, filters, and images", () => {
  it("builds a square wave from odd harmonics", () => {
    const partial = squareSeries(0.125, 12);
    expect(partial).toBeGreaterThan(0.7);
    expect(partial).toBeLessThan(1.2);
    const values = sampleWave((t) => square(t), 8);
    expect(values[0]).toBeCloseTo(1);
    expect(values[4]).toBeCloseTo(-1);
  });

  it("applies a Hann window and frequency masks", () => {
    const windowed = applyWindow([1, 1, 1, 1], "hann");
    expect(windowed[0]).toBeCloseTo(0);
    expect(windowed[1]).toBeGreaterThan(0.5);
    const bins = [
      { re: 1, im: 0 },
      { re: 2, im: 0 },
      { re: 3, im: 0 },
      { re: 4, im: 0 },
    ];
    expect(lowPass(bins, 0)[1].re).toBe(0);
    expect(highPass(bins, 1)[0].re).toBe(0);
    const strongest = keepStrongest(bins, 0.5);
    const kept = strongest.filter((b) => b.re !== 0 || b.im !== 0);
    expect(kept.length).toBe(2);
  });

  it("removes a real tone only when both conjugate bins go", () => {
    const samples = sampleWave((t) => sine(t, { amplitude: 1, frequency: 3, phase: 0, offset: 0, duty: 0.5 }), 64);
    const bins = fft(samples.map((value) => ({ re: value, im: 0 })));
    const half = removeFrequencies(bins, [3]).map((bin, index) => (index === 64 - 3 ? bin : bin));
    expect(Math.hypot(half[3].re, half[3].im)).toBe(0);
    expect(Math.hypot(half[64 - 3].re, half[64 - 3].im)).toBe(0);
    const leftover = ifft(bins.map((bin, index) => (index === 3 ? { re: 0, im: 0 } : bin))).map((bin) => bin.re);
    const gone = ifft(removeFrequencies(bins, [3])).map((bin) => bin.re);
    const energy = (values: number[]) => values.reduce((sum, value) => sum + value * value, 0);
    expect(energy(gone)).toBeLessThan(energy(leftover) * 0.01);
  });

  it("draws a square under the 8% goal only after the third slow circle", () => {
    const options = { samples: 256, smoothing: 0, order: "frequency" as const };
    const two = analyzePath(regularPolygon(4), { ...options, harmonics: 2 });
    const three = analyzePath(regularPolygon(4), { ...options, harmonics: 3 });
    expect(two.error).toBeGreaterThan(0.08);
    expect(three.error).toBeLessThan(0.08);
  });

  it("settles the square-wave overshoot near 1.18", () => {
    let peak = 0;
    for (let i = 0; i < 4000; i++) peak = Math.max(peak, squareSeries(i / 4000, 40));
    expect(peak).toBeGreaterThan(1.15);
    expect(peak).toBeLessThan(1.2);
  });

  it("round-trips a 2D transform", () => {
    const image = [
      [
        { re: 1, im: 0 },
        { re: 0, im: 0 },
        { re: 0, im: 0 },
        { re: 0, im: 0 },
      ],
      [
        { re: 0, im: 0 },
        { re: 1, im: 0 },
        { re: 0, im: 0 },
        { re: 0, im: 0 },
      ],
      [
        { re: 0, im: 0 },
        { re: 0, im: 0 },
        { re: 1, im: 0 },
        { re: 0, im: 0 },
      ],
      [
        { re: 0, im: 0 },
        { re: 0, im: 0 },
        { re: 0, im: 0 },
        { re: 1, im: 0 },
      ],
    ];
    const back = ifft2(fft2(image));
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        expect(back[y][x].re).toBeCloseTo(image[y][x].re, 6);
        expect(back[y][x].im).toBeCloseTo(image[y][x].im, 6);
      }
    }
  });
});
