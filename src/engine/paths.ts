import type { Vec2 } from "./resample";

function loop(count: number, fn: (t: number) => Vec2): Vec2[] {
  const n = Math.max(8, count);
  return Array.from({ length: n }, (_, i) => fn((i / n) * Math.PI * 2));
}

export function circle(count = 256, radius = 1): Vec2[] {
  return loop(count, (t) => ({ x: radius * Math.cos(t), y: radius * Math.sin(t) }));
}

export function ellipse(count = 256, rx = 1, ry = 0.62): Vec2[] {
  return loop(count, (t) => ({ x: rx * Math.cos(t), y: ry * Math.sin(t) }));
}

export function regularPolygon(sides: number): Vec2[] {
  const n = Math.max(3, sides);
  return Array.from({ length: n }, (_, i) => {
    const t = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return { x: Math.cos(t), y: Math.sin(t) };
  });
}

export function starPolygon(points = 5, inner = 0.42): Vec2[] {
  const n = Math.max(3, points);
  const verts: Vec2[] = [];
  for (let i = 0; i < n * 2; i++) {
    const t = -Math.PI / 2 + (i / (n * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? 1 : inner;
    verts.push({ x: r * Math.cos(t), y: r * Math.sin(t) });
  }
  return verts;
}

export function infinity(count = 256): Vec2[] {
  return loop(count, (t) => {
    const s = Math.sin(t);
    const c = Math.cos(t);
    const d = 1 + s * s;
    return { x: c / d, y: (s * c) / d };
  });
}

export function heart(count = 320): Vec2[] {
  return loop(count, (t) => ({
    x: 16 * Math.sin(t) ** 3,
    y: 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t),
  }));
}

export function lissajous(a: number, b: number, delta = Math.PI / 2, count = 400): Vec2[] {
  return loop(count, (t) => ({ x: Math.sin(a * t + delta), y: Math.sin(b * t) }));
}

export function rose(k: number, count = 400): Vec2[] {
  return loop(count, (t) => {
    const r = Math.cos(k * t);
    return { x: r * Math.cos(t), y: r * Math.sin(t) };
  });
}

export function cardioid(count = 320): Vec2[] {
  return loop(count, (t) => {
    const r = 1 - Math.cos(t);
    return { x: r * Math.cos(t), y: r * Math.sin(t) };
  });
}

export function astroid(count = 320): Vec2[] {
  return loop(count, (t) => ({ x: Math.cos(t) ** 3, y: Math.sin(t) ** 3 }));
}

export function superellipse(n = 2.5, count = 320): Vec2[] {
  const exp = 2 / n;
  return loop(count, (t) => ({
    x: Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** exp,
    y: Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** exp,
  }));
}

export function hypotrochoid(R: number, r: number, d: number, count = 480): Vec2[] {
  return loop(count, (t) => ({
    x: (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t),
    y: (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t),
  }));
}

export function epitrochoid(R: number, r: number, d: number, count = 480): Vec2[] {
  return loop(count, (t) => ({
    x: (R + r) * Math.cos(t) - d * Math.cos(((R + r) / r) * t),
    y: (R + r) * Math.sin(t) - d * Math.sin(((R + r) / r) * t),
  }));
}

export function trefoil(count = 400): Vec2[] {
  return loop(count, (t) => ({
    x: Math.sin(t) + 2 * Math.sin(2 * t),
    y: Math.cos(t) - 2 * Math.cos(2 * t),
  }));
}

export function archimedeanSpiral(turns = 3, count = 480): Vec2[] {
  const pts: Vec2[] = [];
  const n = Math.max(16, count);
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * turns * Math.PI * 2;
    const r = t / (turns * Math.PI * 2);
    pts.push({ x: r * Math.cos(t), y: r * Math.sin(t) });
  }
  return pts;
}

export function goldenSpiral(turns = 2.5, count = 480): Vec2[] {
  const pts: Vec2[] = [];
  const n = Math.max(16, count);
  const growth = Math.log(1.618) / (Math.PI / 2);
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * turns * Math.PI * 2;
    const r = Math.exp(growth * t) / Math.exp(growth * turns * Math.PI * 2);
    pts.push({ x: r * Math.cos(t), y: r * Math.sin(t) });
  }
  return pts;
}

export function butterfly(count = 600): Vec2[] {
  return loop(count, (t) => {
    const r =
      Math.exp(Math.sin(t)) -
      2 * Math.cos(4 * t) +
      Math.sin((2 * t - Math.PI) / 24) ** 5;
    return { x: r * Math.cos(t), y: -r * Math.sin(t) };
  });
}

export function flower(count = 400): Vec2[] {
  return rose(6, count);
}

export function leaf(count = 240): Vec2[] {
  return loop(count, (t) => {
    const r = Math.sin(t) ** 2;
    return { x: r * Math.cos(t), y: r * Math.sin(t) * 1.4 };
  });
}

export function kochSnowflake(depth = 3): Vec2[] {
  const height = Math.sin(Math.PI / 3);
  const corners = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0.5, y: height },
  ];
  const points: Vec2[] = [];
  const side = (a: Vec2, b: Vec2, d: number) => {
    if (d === 0) {
      points.push(a);
      return;
    }
    const dx = (b.x - a.x) / 3;
    const dy = (b.y - a.y) / 3;
    const p1 = { x: a.x + dx, y: a.y + dy };
    const p2 = { x: a.x + 2 * dx, y: a.y + 2 * dy };
    const peak = {
      x: p1.x + dx * Math.cos(-Math.PI / 3) - dy * Math.sin(-Math.PI / 3),
      y: p1.y + dx * Math.sin(-Math.PI / 3) + dy * Math.cos(-Math.PI / 3),
    };
    side(a, p1, d - 1);
    side(p1, peak, d - 1);
    side(peak, p2, d - 1);
    side(p2, b, d - 1);
  };
  side(corners[0], corners[1], depth);
  side(corners[1], corners[2], depth);
  side(corners[2], corners[0], depth);
  return points;
}

export function hilbert(order = 4): Vec2[] {
  const n = 1 << order;
  const points: Vec2[] = [];
  const rot = (x: number, y: number, rx: number, ry: number, s: number) => {
    if (ry !== 0) return { x, y };
    if (rx === 1) return { x: s - 1 - y, y: s - 1 - x };
    return { x: y, y: x };
  };
  for (let d = 0; d < n * n; d++) {
    let x = 0;
    let y = 0;
    let t = d;
    for (let s = 1; s < n; s *= 2) {
      const rx = 1 & (t >> 1);
      const ry = 1 & (t ^ rx);
      const turned = rot(x, y, rx, ry, s);
      x = turned.x + s * rx;
      y = turned.y + s * ry;
      t >>= 2;
    }
    points.push({ x, y });
  }
  return points;
}

export function dragon(order = 8): Vec2[] {
  let points: Vec2[] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ];
  for (let step = 0; step < order; step++) {
    const end = points[points.length - 1];
    const added: Vec2[] = [];
    for (let i = points.length - 2; i >= 0; i--) {
      const dx = points[i].x - end.x;
      const dy = points[i].y - end.y;
      added.push({ x: end.x + dy, y: end.y - dx });
    }
    points = points.concat(added);
  }
  return points;
}

export function saturn(count = 280): Vec2[] {
  const planet = circle(count, 0.55);
  const ring = ellipse(count, 1, 0.28);
  return planet.concat(ring);
}

export function poly(pairs: number[][]): Vec2[] {
  return pairs.map(([x, y]) => ({ x, y }));
}
