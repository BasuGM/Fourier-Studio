export type WindowName = "rectangular" | "hann" | "hamming";

export function windowValue(name: WindowName, index: number, length: number): number {
  if (length <= 1 || name === "rectangular") return 1;
  const u = index / (length - 1);
  if (name === "hann") return 0.5 * (1 - Math.cos(2 * Math.PI * u));
  return 0.54 - 0.46 * Math.cos(2 * Math.PI * u);
}

export function applyWindow(values: number[], name: WindowName): number[] {
  return values.map((value, index) => value * windowValue(name, index, values.length));
}
