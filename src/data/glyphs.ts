import { joinStrokes } from "@/engine/join";
import type { Vec2 } from "@/engine/resample";

function arc(cx: number, cy: number, r: number, a0: number, a1: number, steps = 12): number[] {
  const out: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    out.push(cx + r * Math.cos(a), cy + r * Math.sin(a));
  }
  return out;
}

const glyphs: Record<string, number[]> = {
  A: [0, 0, 18, 40, 36, 0, 27, 16, 9, 16],
  B: [0, 0, 0, 40, 18, 40, ...arc(18, 30, 10, Math.PI / 2, -Math.PI / 2, 6), 0, 20, 20, 20, ...arc(18, 10, 10, Math.PI / 2, -Math.PI / 2, 6), 0, 0],
  C: arc(18, 20, 16, 0.7, Math.PI * 2 - 0.7, 16),
  D: [0, 0, 0, 40, 14, 40, ...arc(14, 20, 20, Math.PI / 2, -Math.PI / 2, 12), 0, 0],
  E: [30, 40, 0, 40, 0, 0, 30, 0, 0, 0, 0, 20, 22, 20],
  F: [30, 40, 0, 40, 0, 0, 0, 20, 22, 20],
  G: [...arc(18, 20, 16, 0.2, Math.PI * 2 - 0.8, 16), 18, 20, 30, 20],
  H: [0, 0, 0, 40, 0, 20, 32, 20, 32, 40, 32, 0],
  I: [6, 0, 26, 0, 16, 0, 16, 40, 6, 40, 26, 40],
  J: [4, 40, 28, 40, 28, 12, ...arc(16, 12, 12, 0, -Math.PI, 8)],
  K: [0, 0, 0, 40, 0, 22, 30, 40, 10, 22, 32, 0],
  L: [0, 40, 0, 0, 30, 0],
  M: [0, 0, 0, 40, 16, 16, 32, 40, 32, 0],
  N: [0, 0, 0, 40, 32, 0, 32, 40],
  O: arc(18, 20, 16, 0, Math.PI * 2, 20),
  P: [0, 0, 0, 40, 16, 40, ...arc(16, 30, 10, Math.PI / 2, -Math.PI / 2, 8), 0, 20],
  Q: [...arc(18, 22, 15, 0, Math.PI * 2, 18), 22, 12, 34, 0],
  R: [0, 0, 0, 40, 16, 40, ...arc(16, 30, 10, Math.PI / 2, -Math.PI / 2, 8), 8, 20, 32, 0],
  S: [...arc(18, 28, 10, Math.PI * 0.2, Math.PI * 1.15, 8), ...arc(18, 12, 10, Math.PI * 1.2, Math.PI * 2.15, 8)],
  T: [0, 40, 32, 40, 16, 40, 16, 0],
  U: [0, 40, 0, 14, ...arc(16, 14, 16, Math.PI, 0, 10), 32, 40],
  V: [0, 40, 16, 0, 32, 40],
  W: [0, 40, 8, 0, 16, 22, 24, 0, 32, 40],
  X: [0, 0, 32, 40, 16, 20, 0, 40, 32, 0],
  Y: [0, 40, 16, 18, 32, 40, 16, 18, 16, 0],
  Z: [0, 40, 32, 40, 0, 0, 32, 0],
  "0": arc(16, 20, 14, 0, Math.PI * 2, 18),
  "1": [8, 30, 16, 40, 16, 0, 8, 0, 24, 0],
  "2": [...arc(16, 28, 10, Math.PI * 0.9, -0.2, 8), 6, 0, 28, 0],
  "3": [...arc(14, 30, 10, Math.PI * 0.8, -Math.PI / 2, 6), ...arc(14, 12, 10, Math.PI / 2, Math.PI * 1.3, 6)],
  "4": [24, 0, 24, 40, 0, 14, 28, 14],
  "5": [26, 40, 6, 40, 6, 22, ...arc(14, 12, 10, Math.PI / 2, Math.PI * 1.35, 8)],
  "6": [...arc(16, 14, 12, Math.PI * 1.7, Math.PI * 2.2, 6), ...arc(16, 14, 12, 0, Math.PI * 2, 12)],
  "7": [0, 40, 30, 40, 8, 0],
  "8": [...arc(16, 29, 9, 0, Math.PI * 2, 12), ...arc(16, 12, 10, 0, Math.PI * 2, 12)],
  "9": [...arc(16, 26, 12, 0, Math.PI * 2, 12), 28, 26, 12, 0],
  π: [2, 34, 34, 34, 10, 34, 10, 2, 22, 34, 22, 6],
  "∑": [32, 40, 4, 40, 20, 20, 4, 0, 32, 0],
  "∫": [...arc(18, 34, 8, Math.PI, Math.PI * 1.7, 5), 14, 30, 22, 8, ...arc(18, 6, 8, Math.PI * 0.7, 0, 5)],
  α: [28, 8, 8, 8, ...arc(16, 22, 12, Math.PI, 0, 8), 28, 8],
  β: [8, 0, 8, 40, ...arc(8, 30, 10, Math.PI / 2, -Math.PI / 2, 6), ...arc(8, 12, 10, Math.PI / 2, -Math.PI / 2, 6)],
  γ: [4, 40, 16, 20, 28, 40, 16, 20, 10, 0],
  Δ: [0, 0, 18, 40, 36, 0, 0, 0],
  θ: [...arc(16, 20, 14, 0, Math.PI * 2, 16), 4, 20, 28, 20],
  λ: [0, 0, 16, 40, 16, 22, 32, 0],
  μ: [0, 28, 0, 4, ...arc(12, 12, 12, Math.PI, 0, 6), 24, 28],
  Σ: [32, 40, 4, 40, 20, 20, 4, 0, 32, 0],
  Ω: [...arc(18, 24, 16, Math.PI * 1.05, -0.05, 14), 8, 4, 4, 4, 30, 4, 34, 4],
  "∞": [8, 20, ...arc(12, 20, 8, Math.PI, Math.PI * 3, 14), ...arc(28, 20, 8, 0, -Math.PI * 2, 14)],
};

function toPoints(flat: number[]): Vec2[] {
  const points: Vec2[] = [];
  for (let i = 0; i < flat.length - 1; i += 2) points.push({ x: flat[i], y: flat[i + 1] });
  return points;
}

export function textToPath(text: string): Vec2[] {
  const strokes: Vec2[][] = [];
  let cursor = 0;
  const source = text.trim();
  if (!source) return [];
  for (const char of source) {
    const glyph = glyphs[char] ?? glyphs[char.toUpperCase()];
    if (!glyph) {
      cursor += 18;
      continue;
    }
    strokes.push(toPoints(glyph).map((p) => ({ x: p.x + cursor, y: p.y })));
    cursor += 46;
  }
  if (strokes.length === 0) return [];
  const drawn = joinStrokes(strokes, 4);
  drawn.push({ x: cursor - 10, y: -8 });
  drawn.push({ x: 0, y: -8 });
  return drawn;
}

export function hasGlyph(char: string): boolean {
  return Boolean(glyphs[char] ?? glyphs[char.toUpperCase()]);
}
