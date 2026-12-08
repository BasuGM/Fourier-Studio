import type { Complex } from "@/engine/complex";
import { fft2, fftshift2, frequencyAt, ifft2 } from "@/engine/fft2d";

export type ImageFilter =
  | { kind: "low"; cutoff: number }
  | { kind: "high"; cutoff: number }
  | { kind: "band"; low: number; high: number }
  | { kind: "percent"; fraction: number }
  | { kind: "directional"; axis: "horizontal" | "vertical"; spread: number }
  | { kind: "phase-zero" };

function radiusOf(x: number, y: number, size: number) {
  return Math.hypot(frequencyAt(x, size), frequencyAt(y, size)) / (size / 2);
}

export function filterImage(gray: Float32Array, size: number, filter: ImageFilter) {
  const matrix: Complex[][] = [];
  for (let y = 0; y < size; y++) {
    const row: Complex[] = [];
    for (let x = 0; x < size; x++) row.push({ re: gray[y * size + x], im: 0 });
    matrix.push(row);
  }
  const freq = fft2(matrix);
  const shifted = fftshift2(freq);
  let peak = 1e-8;
  const logs = shifted.map((row) => row.map((bin) => {
    const value = Math.log(1 + Math.hypot(bin.re, bin.im));
    peak = Math.max(peak, value);
    return value;
  }));
  const spectrum = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) spectrum[y * size + x] = logs[y][x] / peak;
  }

  let masked = freq.map((row) => row.map((bin) => ({ ...bin })));
  if (filter.kind === "percent") {
    const ranked = masked
      .flatMap((row, y) => row.map((bin, x) => ({ x, y, mag: Math.hypot(bin.re, bin.im) })))
      .sort((a, b) => b.mag - a.mag);
    const keep = Math.max(1, Math.round(ranked.length * filter.fraction));
    const allowed = new Set(ranked.slice(0, keep).map((item) => `${item.x}:${item.y}`));
    masked = masked.map((row, y) => row.map((bin, x) => (allowed.has(`${x}:${y}`) ? bin : { re: 0, im: 0 })));
  } else if (filter.kind === "phase-zero") {
    masked = masked.map((row) => row.map((bin) => ({ re: Math.hypot(bin.re, bin.im), im: 0 })));
  } else {
    masked = masked.map((row, y) =>
      row.map((bin, x) => {
        if (x === 0 && y === 0) return bin;
        const radius = radiusOf(x, y, size);
        if (filter.kind === "low" && radius > filter.cutoff) return { re: 0, im: 0 };
        if (filter.kind === "high" && radius < filter.cutoff) return { re: 0, im: 0 };
        if (filter.kind === "band" && (radius < filter.low || radius > filter.high)) return { re: 0, im: 0 };
        if (filter.kind === "directional") {
          const angle = Math.atan2(Math.abs(frequencyAt(y, size)), Math.abs(frequencyAt(x, size)));
          const keep = filter.axis === "horizontal" ? angle < filter.spread : angle > Math.PI / 2 - filter.spread;
          if (!keep) return { re: 0, im: 0 };
        }
        return bin;
      }),
    );
  }

  const back = ifft2(masked);
  const output = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) output[y * size + x] = Math.min(1, Math.max(0, back[y][x].re));
  }
  return { output, spectrum };
}

export function paintGray(canvas: HTMLCanvasElement, gray: Float32Array, size: number, color = false) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = size;
  canvas.height = size;
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < gray.length; i++) {
    const value = Math.round(Math.min(1, Math.max(0, gray[i])) * 255);
    image.data[i * 4] = color ? Math.round(40 + gray[i] * 180) : value;
    image.data[i * 4 + 1] = color ? Math.round(30 + gray[i] * 40) : value;
    image.data[i * 4 + 2] = color ? Math.round(120 + gray[i] * 100) : value;
    image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}

export function makePattern(kind: string, size: number): Float32Array {
  const data = new Float32Array(size * size);
  const set = (x: number, y: number, value: number) => {
    data[y * size + x] = value;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      if (kind === "checker") set(x, y, (Math.floor(x / 8) + Math.floor(y / 8)) % 2);
      else if (kind === "stripes") set(x, y, Math.floor(x / 6) % 2);
      else if (kind === "vertical") set(x, y, Math.floor(y / 6) % 2);
      else if (kind === "rings") {
        const r = Math.hypot(x - size / 2, y - size / 2);
        set(x, y, Math.floor(r / 6) % 2);
      } else if (kind === "gradient") set(x, y, u);
      else if (kind === "text") set(x, y, 1);
      else if (kind === "landscape") {
        const sky = v < 0.45 ? 0.75 - v * 0.4 : 0.35;
        const mountain = v > 0.42 + 0.18 * Math.sin(u * 9) * Math.sin(u * 3) ? 0.28 : sky;
        set(x, y, mountain);
      } else if (kind === "portrait") {
        const dx = (x - size * 0.5) / (size * 0.22);
        const dy = (y - size * 0.46) / (size * 0.28);
        const face = dx * dx + dy * dy < 1 ? 0.72 : 0.18;
        const eye = Math.hypot(x - size * 0.42, y - size * 0.42) < size * 0.03 || Math.hypot(x - size * 0.58, y - size * 0.42) < size * 0.03;
        set(x, y, eye ? 0.1 : face);
      } else {
        const wall = 0.82;
        const windowDark = x > size * 0.2 && x < size * 0.8 && y > size * 0.15 && y < size * 0.72 && (Math.floor(x / 10) + Math.floor(y / 14)) % 2 === 0;
        set(x, y, windowDark ? 0.25 : y > size * 0.78 ? 0.45 : wall);
      }
    }
  }
  if (kind === "text" && typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = "#111";
      ctx.font = `700 ${Math.round(size * 0.28)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Wave", size / 2, size / 2);
      const pixels = ctx.getImageData(0, 0, size, size).data;
      for (let i = 0; i < data.length; i++) data[i] = pixels[i * 4] / 255;
    }
  }
  return data;
}
