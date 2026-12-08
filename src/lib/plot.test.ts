import { describe, expect, it } from "vitest";
import { formatMiss, wavePoints } from "./plot";

describe("plot helpers", () => {
  it("keeps small reconstruction errors visible", () => {
    expect(formatMiss(0)).toBe("0%");
    expect(formatMiss(0.0004)).toBe("<0.1%");
    expect(formatMiss(0.0329)).toBe("3.3%");
    expect(formatMiss(0.287)).toBe("29%");
  });

  it("keeps a wave inside its viewBox", () => {
    const points = wavePoints([1, -1, 0.5, -0.25], 560, 100);
    for (const pair of points.split(" ")) {
      const [x, y] = pair.split(",").map(Number);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(560);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThan(100);
    }
    expect(points).not.toMatch(/\./);
  });
});
