export type WaveParams = {
  amplitude: number;
  frequency: number;
  phase: number;
  offset: number;
  duty: number;
};

export const defaultWave: WaveParams = {
  amplitude: 1,
  frequency: 1,
  phase: 0,
  offset: 0,
  duty: 0.5,
};

function wrap01(value: number): number {
  const x = value % 1;
  return x < 0 ? x + 1 : x;
}

export function sine(t: number, p: WaveParams = defaultWave): number {
  return p.offset + p.amplitude * Math.sin(2 * Math.PI * p.frequency * t + p.phase);
}

export function cosine(t: number, p: WaveParams = defaultWave): number {
  return p.offset + p.amplitude * Math.cos(2 * Math.PI * p.frequency * t + p.phase);
}

export function square(t: number, p: WaveParams = defaultWave): number {
  const u = wrap01(p.frequency * t + p.phase / (2 * Math.PI));
  return p.offset + p.amplitude * (u < p.duty ? 1 : -1);
}

export function sawtooth(t: number, p: WaveParams = defaultWave): number {
  const u = wrap01(p.frequency * t + p.phase / (2 * Math.PI));
  return p.offset + p.amplitude * (2 * u - 1);
}

export function triangle(t: number, p: WaveParams = defaultWave): number {
  const u = wrap01(p.frequency * t + p.phase / (2 * Math.PI));
  const folded = u < 0.5 ? u * 2 : (1 - u) * 2;
  return p.offset + p.amplitude * (folded * 2 - 1);
}

export function pulse(t: number, p: WaveParams = defaultWave): number {
  const u = wrap01(p.frequency * t + p.phase / (2 * Math.PI));
  return p.offset + (u < p.duty ? p.amplitude : 0);
}

export function rectifiedSine(t: number, p: WaveParams = defaultWave): number {
  return p.offset + p.amplitude * Math.abs(Math.sin(2 * Math.PI * p.frequency * t + p.phase));
}

/** Partial sum of a square wave using `terms` odd harmonics. */
export function squareSeries(t: number, terms: number): number {
  let sum = 0;
  const kept = Math.max(1, terms);
  for (let k = 1; k <= kept * 2; k += 2) {
    sum += Math.sin(2 * Math.PI * k * t) / k;
  }
  return (4 / Math.PI) * sum;
}

/** Partial sum of a triangle wave using `terms` odd harmonics. */
export function triangleSeries(t: number, terms: number): number {
  let sum = 0;
  for (let i = 0, k = 1; i < Math.max(1, terms); i++, k += 2) {
    const sign = i % 2 === 0 ? 1 : -1;
    sum += (sign * Math.sin(2 * Math.PI * k * t)) / (k * k);
  }
  return (8 / (Math.PI * Math.PI)) * sum;
}

/** Partial sum of a sawtooth wave using `terms` harmonics. */
export function sawSeries(t: number, terms: number): number {
  let sum = 0;
  for (let k = 1; k <= Math.max(1, terms); k++) sum += Math.sin(2 * Math.PI * k * t) / k;
  return (2 / Math.PI) * sum;
}

export type Oscillator = {
  id: string;
  amplitude: number;
  frequency: number;
  phase: number;
  muted: boolean;
};

export function mixOscillators(oscillators: Oscillator[], t: number): number {
  let sum = 0;
  for (const osc of oscillators) {
    if (osc.muted) continue;
    sum += osc.amplitude * Math.sin(2 * Math.PI * osc.frequency * t + osc.phase);
  }
  return sum;
}

export function sampleTimes(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i / count);
}

export function sampleWave(fn: (t: number) => number, count: number): number[] {
  return sampleTimes(count).map(fn);
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function addNoise(values: number[], amount: number, seed = 1): number[] {
  const rand = mulberry32(seed);
  return values.map((v) => v + (rand() * 2 - 1) * amount);
}
