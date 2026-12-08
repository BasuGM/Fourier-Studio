import { describe, expect, it } from "vitest";
import { fitFrame } from "./frame";

describe("fitFrame", () => {
  it("fits a tall shape to the canvas height", () => {
    const frame = fitFrame(
      [
        { x: -0.2, y: -1 },
        { x: 0.2, y: 1 },
      ],
      800,
      400,
    );
    const pixelH = 2 * frame.fit;
    expect(pixelH).toBeLessThanOrEqual(400 * 0.92 + 0.01);
    expect(pixelH).toBeGreaterThan(400 * 0.9);
    expect(frame.cx).toBeCloseTo(0);
    expect(frame.cy).toBeCloseTo(0);
  });

  it("fits a wide shape to the canvas width", () => {
    const frame = fitFrame(
      [
        { x: -1, y: -0.1 },
        { x: 1, y: 0.1 },
      ],
      400,
      800,
    );
    const pixelW = 2 * frame.fit;
    expect(pixelW).toBeLessThanOrEqual(400 * 0.92 + 0.01);
    expect(pixelW).toBeGreaterThan(400 * 0.9);
  });

  it("reserves world-space padding around the box", () => {
    const frame = fitFrame(
      [
        { x: 0, y: 0 },
        { x: 1, y: 2 },
      ],
      200,
      200,
      0.5,
    );
    expect(frame.cx).toBeCloseTo(0.5);
    expect(frame.cy).toBeCloseTo(1);
    expect(frame.fit).toBeCloseTo((200 * 0.92) / 3, 5);
  });
});
