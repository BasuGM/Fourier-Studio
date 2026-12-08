/** Average reconstruction miss, precise enough that small improvements stay visible. */
export function formatMiss(error: number): string {
  const percent = error * 100;
  if (!Number.isFinite(percent) || percent <= 0) return "0%";
  if (percent < 0.1) return "<0.1%";
  if (percent < 10) return `${percent.toFixed(1)}%`;
  return `${Math.round(percent)}%`;
}

/** Polyline points that stay inside the viewBox. Coordinates are rounded so server and client markup match. */
export function wavePoints(values: number[], width: number, height: number): string {
  if (values.length === 0) return "";
  const max = Math.max(...values.map((value) => Math.abs(value)), 0.001);
  const pad = Math.max(4, Math.round(height * 0.12));
  const usable = Math.max(1, height / 2 - pad);
  return values
    .map((value, index) => {
      const x = Math.round((index / Math.max(1, values.length - 1)) * (width - 1));
      const raw = height / 2 - (value / max) * usable;
      const y = Math.min(height - 1, Math.max(0, Math.round(raw)));
      return `${x},${y}`;
    })
    .join(" ");
}
