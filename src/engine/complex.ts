export type Complex = { re: number; im: number };

export const C = {
  zero(): Complex {
    return { re: 0, im: 0 };
  },
  add(a: Complex, b: Complex): Complex {
    return { re: a.re + b.re, im: a.im + b.im };
  },
  sub(a: Complex, b: Complex): Complex {
    return { re: a.re - b.re, im: a.im - b.im };
  },
  mul(a: Complex, b: Complex): Complex {
    return {
      re: a.re * b.re - a.im * b.im,
      im: a.re * b.im + a.im * b.re,
    };
  },
  scale(a: Complex, s: number): Complex {
    return { re: a.re * s, im: a.im * s };
  },
  exp(a: Complex): Complex {
    const mag = Math.exp(a.re);
    return { re: mag * Math.cos(a.im), im: mag * Math.sin(a.im) };
  },
  fromPolar(radius: number, angle: number): Complex {
    return { re: radius * Math.cos(angle), im: radius * Math.sin(angle) };
  },
  mag(a: Complex): number {
    return Math.hypot(a.re, a.im);
  },
  phase(a: Complex): number {
    return Math.atan2(a.im, a.re);
  },
};

export function almostEqual(a: number, b: number, eps = 1e-9): boolean {
  return Math.abs(a - b) <= eps;
}
