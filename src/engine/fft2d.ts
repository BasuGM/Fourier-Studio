import type { Complex } from "./complex";
import { fft, ifft } from "./dft";

export function fft2(matrix: Complex[][]): Complex[][] {
  const rows = matrix.length;
  if (rows === 0) return [];
  const cols = matrix[0].length;
  const rowTransformed = matrix.map((row) => fft(row));
  const out: Complex[][] = Array.from({ length: rows }, () => new Array(cols));
  for (let x = 0; x < cols; x++) {
    const column = rowTransformed.map((row) => row[x]);
    const transformed = fft(column);
    for (let y = 0; y < rows; y++) out[y][x] = transformed[y];
  }
  return out;
}

export function ifft2(matrix: Complex[][]): Complex[][] {
  const rows = matrix.length;
  if (rows === 0) return [];
  const cols = matrix[0].length;
  const colTransformed: Complex[][] = Array.from({ length: rows }, () => new Array(cols));
  for (let x = 0; x < cols; x++) {
    const column = matrix.map((row) => row[x]);
    const transformed = ifft(column);
    for (let y = 0; y < rows; y++) colTransformed[y][x] = transformed[y];
  }
  return colTransformed.map((row) => ifft(row));
}

export function fftshift2(matrix: Complex[][]): Complex[][] {
  const rows = matrix.length;
  if (rows === 0) return [];
  const cols = matrix[0].length;
  const halfY = rows >> 1;
  const halfX = cols >> 1;
  const out: Complex[][] = Array.from({ length: rows }, () => new Array(cols));
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      out[(y + halfY) % rows][(x + halfX) % cols] = matrix[y][x];
    }
  }
  return out;
}

export function frequencyAt(index: number, n: number): number {
  return index <= n / 2 ? index : index - n;
}
