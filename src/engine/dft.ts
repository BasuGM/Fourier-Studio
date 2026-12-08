import { C, type Complex } from "./complex";

function isPowerOfTwo(n: number): boolean {
  return n > 0 && (n & (n - 1)) === 0;
}

/** Forward DFT. c_k = (1/N) Σ z_n exp(-2πi k n / N). */
export function dft(samples: Complex[]): Complex[] {
  const n = samples.length;
  const out: Complex[] = new Array(n);
  for (let k = 0; k < n; k++) {
    let re = 0;
    let im = 0;
    for (let i = 0; i < n; i++) {
      const angle = (-2 * Math.PI * k * i) / n;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const z = samples[i];
      re += z.re * cos - z.im * sin;
      im += z.re * sin + z.im * cos;
    }
    out[k] = { re: re / n, im: im / n };
  }
  return out;
}

/** Inverse of `dft`: z_n = Σ c_k exp(+2πi k n / N). No 1/N factor. */
export function idft(coeffs: Complex[]): Complex[] {
  const n = coeffs.length;
  const out: Complex[] = new Array(n);
  for (let i = 0; i < n; i++) {
    let re = 0;
    let im = 0;
    for (let k = 0; k < n; k++) {
      const angle = (2 * Math.PI * k * i) / n;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const c = coeffs[k];
      re += c.re * cos - c.im * sin;
      im += c.re * sin + c.im * cos;
    }
    out[i] = { re, im };
  }
  return out;
}

function bitReverse(samples: Complex[]): Complex[] {
  const n = samples.length;
  const a = samples.map((s) => ({ re: s.re, im: s.im }));
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
  }
  return a;
}

/** Unnormalized forward FFT (power-of-two only). */
function fftUnnormalized(samples: Complex[]): Complex[] {
  const n = samples.length;
  const a = bitReverse(samples);
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wlen = { re: Math.cos(ang), im: Math.sin(ang) };
    for (let i = 0; i < n; i += len) {
      let w = { re: 1, im: 0 };
      const half = len >> 1;
      for (let j = 0; j < half; j++) {
        const u = a[i + j];
        const v = C.mul(a[i + j + half], w);
        a[i + j] = C.add(u, v);
        a[i + j + half] = C.sub(u, v);
        w = C.mul(w, wlen);
      }
    }
  }
  return a;
}

/**
 * Forward transform matching `dft`.
 * Uses radix-2 FFT when N is a power of two, otherwise the direct DFT.
 */
export function fft(samples: Complex[]): Complex[] {
  const n = samples.length;
  if (n === 0) return [];
  if (!isPowerOfTwo(n)) return dft(samples);
  const unnormalized = fftUnnormalized(samples);
  const scale = 1 / n;
  return unnormalized.map((c) => C.scale(c, scale));
}

/** Inverse transform matching `idft`. */
export function ifft(coeffs: Complex[]): Complex[] {
  const n = coeffs.length;
  if (n === 0) return [];
  if (!isPowerOfTwo(n)) return idft(coeffs);
  const conjugated = coeffs.map((c) => ({ re: c.re, im: -c.im }));
  const transformed = fftUnnormalized(conjugated);
  return transformed.map((c) => ({ re: c.re, im: -c.im }));
}
