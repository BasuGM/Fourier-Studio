import { joinStrokes } from "@/engine/join";
import type { Vec2 } from "@/engine/resample";

function samplePathData(d: string, count: number): Vec2[] {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  svg.style.position = "absolute";
  svg.style.width = "0";
  svg.style.height = "0";
  svg.appendChild(path);
  document.body.appendChild(svg);
  const length = path.getTotalLength();
  const points: Vec2[] = [];
  const steps = Math.max(2, count);
  if (length > 0) {
    for (let i = 0; i < steps; i++) {
      const point = path.getPointAtLength((i / (steps - 1)) * length);
      points.push({ x: point.x, y: -point.y });
    }
  }
  svg.remove();
  return points;
}

/** Sample an SVG path. Separate subpaths are ordered and joined with straight travel segments. */
export function pointsFromSvgPath(d: string): Vec2[] {
  const chunks = d
    .trim()
    .split(/(?=[Mm])/)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 1);
  if (chunks.length === 0) return [];
  const strokes = chunks.map((chunk) => samplePathData(chunk, 80)).filter((stroke) => stroke.length > 1);
  return joinStrokes(strokes, 8);
}
