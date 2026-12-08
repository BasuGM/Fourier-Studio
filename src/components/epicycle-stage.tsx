"use client";

import { ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Ref } from "react";
import { epicycleFrame, coefficientMagnitude, type PathAnalysis } from "@/engine/epicycles";
import type { Vec2 } from "@/engine/resample";
import { paletteColor } from "@/data/palettes";
import { fitFrame, type ViewFrame } from "@/lib/frame";

export type StageHandle = {
  step: (delta: number) => void;
  restart: () => void;
  setTime: (time: number) => void;
  getCanvas: () => HTMLCanvasElement | null;
};

export type StageView = {
  speed: number;
  direction: 1 | -1;
  phase: number;
  trail: number;
  viewScale: number;
  circleOpacity: number;
  lineWidth: number;
  palette: string;
  showCircles: boolean;
  showVectors: boolean;
  showOriginal: boolean;
  showReconstruction: boolean;
  showParts: boolean;
  follow: boolean;
  playing: boolean;
  loop: boolean;
};

type Props = {
  analysis: PathAnalysis;
  view: StageView;
  drawing: boolean;
  onStroke: (points: Vec2[]) => void;
  onPause: () => void;
  onFrame?: (time: number) => void;
  handle?: Ref<StageHandle | null>;
  label: string;
};

const ZOOM_MIN = 0.5;
const ZOOM_MAX = 4;
const ZOOM_STEP = 1.25;

function clampZoom(value: number) {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, value));
}

function wrap(time: number) {
  const value = time % 1;
  return value < 0 ? value + 1 : value;
}

function trailOf(path: Vec2[], time: number, amount: number): Vec2[] {
  const count = path.length;
  if (count < 2 || amount <= 0) return [];
  const end = Math.round(wrap(time) * count) % count;
  const keep = Math.max(2, Math.round(amount * count));
  const out: Vec2[] = [];
  for (let i = keep - 1; i >= 0; i--) out.push(path[(end - i + count) % count]);
  return out;
}

export function EpicycleStage({ analysis, view, drawing, onStroke, onPause, onFrame, handle, label }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analysisRef = useRef(analysis);
  const viewRef = useRef(view);
  const drawingRef = useRef(drawing);
  const timeRef = useRef(0);
  const strokeRef = useRef<Vec2[]>([]);
  const visibleRef = useRef(true);
  const reducedRef = useRef(false);
  const endedRef = useRef(false);
  const camera = useRef({ x: 0, y: 0, zoom: 1 });
  const [zoom, setZoom] = useState(1);
  const size = useRef({ w: 1, h: 1, dpr: 1 });
  const drag = useRef<{ px: number; py: number; cx: number; cy: number } | null>(null);
  const onStrokeRef = useRef(onStroke);
  const onPauseRef = useRef(onPause);
  const onFrameRef = useRef(onFrame);
  const reportRef = useRef(0);
  const paintRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    analysisRef.current = analysis;
    viewRef.current = view;
    drawingRef.current = drawing;
    onStrokeRef.current = onStroke;
    onPauseRef.current = onPause;
    onFrameRef.current = onFrame;
  });

  useImperativeHandle(handle, () => ({
    step(delta) {
      timeRef.current = wrap(timeRef.current + delta);
      endedRef.current = false;
    },
    restart() {
      timeRef.current = 0;
      endedRef.current = false;
    },
    setTime(time) {
      timeRef.current = wrap(time);
      endedRef.current = false;
    },
    getCanvas: () => canvasRef.current,
  }));

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      reducedRef.current = media.matches;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  function applyZoom(next: number) {
    const clamped = clampZoom(next);
    camera.current.zoom = clamped;
    setZoom(clamped);
  }

  function resetView() {
    camera.current = { x: 0, y: 0, zoom: 1 };
    setZoom(1);
  }

  const [wasDrawing, setWasDrawing] = useState(drawing);
  if (drawing !== wasDrawing) {
    setWasDrawing(drawing);
    if (drawing) setZoom(1);
  }

  useEffect(() => {
    if (drawing) camera.current = { x: 0, y: 0, zoom: 1 };
  }, [drawing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      size.current = { w, h, dpr };
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    const seen = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
    });
    seen.observe(parent);

    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const current = viewRef.current;
      const hidden = document.hidden || !visibleRef.current;
      if (!hidden && current.playing && !reducedRef.current && !drawingRef.current) {
        const next = timeRef.current + dt * current.speed * current.direction;
        if (!current.loop && (next > 1 || next < 0)) {
          timeRef.current = current.direction > 0 ? 1 : 0;
          if (!endedRef.current) {
            endedRef.current = true;
            onPauseRef.current();
          }
        } else {
          timeRef.current = wrap(next);
          endedRef.current = false;
        }
      }
      if (!hidden) paintRef.current();
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      seen.disconnect();
    };
  }, []);

  function currentFrame(w: number, h: number): ViewFrame {
    const options = viewRef.current;
    const path = analysisRef.current;
    let radius = 0;
    for (const coeff of path.selected) radius = Math.max(radius, coefficientMagnitude(coeff));
    const fitted = fitFrame(path.sampled, w, h, Math.min(0.3, radius * 0.4));
    const scale = options.viewScale * camera.current.zoom;
    return { cx: fitted.cx, cy: fitted.cy, fit: fitted.fit * (scale > 0 ? scale : 1) };
  }

  function worldFromEvent(event: { clientX: number; clientY: number }): Vec2 | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const { w, h } = size.current;
    const x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * w;
    const y = ((event.clientY - rect.top) / Math.max(1, rect.height)) * h;
    const frame = currentFrame(w, h);
    if (frame.fit === 0) return null;
    return {
      x: (x - w / 2) / frame.fit + frame.cx + camera.current.x,
      y: -(y - h / 2) / frame.fit + frame.cy + camera.current.y,
    };
  }

  function paint() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { w, h, dpr } = size.current;
    const options = viewRef.current;
    const path = analysisRef.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    const placed = currentFrame(w, h);
    const toScreen = (point: Vec2) => ({
      x: w / 2 + (point.x - placed.cx - camera.current.x) * placed.fit,
      y: h / 2 - (point.y - placed.cy - camera.current.y) * placed.fit,
    });
    const time = wrap(timeRef.current + options.phase);

    if (path.sampled.length > 1) {
      const frame = epicycleFrame(path.selected, time);
      const pen = frame.points[frame.points.length - 1] ?? { x: 0, y: 0 };
      if (options.follow && !drawingRef.current) {
        camera.current.x += (pen.x - placed.cx - camera.current.x) * 0.12;
        camera.current.y += (pen.y - placed.cy - camera.current.y) * 0.12;
      }
      if (options.showOriginal) stroke(ctx, path.sampled.map(toScreen), "#94a3b8", 1.5, [5, 6]);
      if (options.showParts) {
        const origin = toScreen({ x: 0, y: 0 });
        path.selected.slice(0, 10).forEach((coeff, index) => {
          const radius = Math.hypot(coeff.re, coeff.im) * placed.fit;
          ctx.beginPath();
          ctx.arc(origin.x, origin.y, radius, 0, Math.PI * 2);
          ctx.strokeStyle = paletteColor(options.palette, index);
          ctx.globalAlpha = 0.2;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });
        ctx.globalAlpha = 1;
      }
      if (options.showReconstruction) {
        strokeFaded(ctx, trailOf(path.reconstructed, time, options.trail).map(toScreen), "#f97360", options.lineWidth);
      }
      frame.points.forEach((point, index) => {
        if (index === frame.points.length - 1) return;
        const next = frame.points[index + 1];
        const color = paletteColor(options.palette, index);
        const start = toScreen(point);
        const end = toScreen(next);
        ctx.globalAlpha = options.circleOpacity;
        ctx.strokeStyle = color;
        ctx.lineCap = "round";
        if (options.showVectors) {
          ctx.beginPath();
          ctx.moveTo(start.x, start.y);
          ctx.lineTo(end.x, end.y);
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        const radius = (frame.radii[index] ?? 0) * placed.fit;
        if (options.showCircles && radius > 0.75 && index < 96) {
          ctx.beginPath();
          ctx.arc(start.x, start.y, radius, 0, Math.PI * 2);
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      });
      const dot = toScreen(pen);
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#243247";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    }

    if (strokeRef.current.length > 1) {
      stroke(ctx, strokeRef.current.map(toScreen), "#3b82f6", 2.5);
    }
    const now = performance.now();
    if (now - reportRef.current > 80) {
      reportRef.current = now;
      onFrameRef.current?.(timeRef.current);
    }
  }

  useEffect(() => {
    paintRef.current = paint;
  });

  return (
    <div className="relative h-full w-full">
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className="h-full w-full touch-none"
      onPointerDown={(event) => {
        const point = worldFromEvent(event);
        if (!point) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        if (drawing) {
          strokeRef.current = [point];
          drag.current = null;
          return;
        }
        drag.current = { px: event.clientX, py: event.clientY, cx: camera.current.x, cy: camera.current.y };
      }}
      onPointerMove={(event) => {
        if (drawing && event.currentTarget.hasPointerCapture(event.pointerId)) {
          const point = worldFromEvent(event);
          const stroke = strokeRef.current;
          if (!point || stroke.length === 0) return;
          const last = stroke[stroke.length - 1];
          if (Math.hypot(point.x - last.x, point.y - last.y) > 0.012) stroke.push(point);
          return;
        }
        if (!drag.current) return;
        const { w, h } = size.current;
        const frame = currentFrame(w, h);
        if (frame.fit === 0) return;
        camera.current.x = drag.current.cx - (event.clientX - drag.current.px) / frame.fit;
        camera.current.y = drag.current.cy + (event.clientY - drag.current.py) / frame.fit;
      }}
      onPointerUp={(event) => {
        if (drawing && strokeRef.current.length > 3) onStrokeRef.current(strokeRef.current.slice());
        strokeRef.current = [];
        drag.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      }}
      onDoubleClick={() => {
        resetView();
      }}
    />
      {drawing ? null : (
        <div className="absolute right-3 bottom-3 flex items-center gap-1 rounded-md border border-line bg-white/95 p-1 shadow-sm">
          <button
            type="button"
            aria-label="Zoom out"
            disabled={zoom <= ZOOM_MIN + 0.001}
            className="inline-flex size-8 items-center justify-center rounded-md text-ink hover:bg-[#f1f5f9] disabled:opacity-40"
            onClick={() => applyZoom(zoom / ZOOM_STEP)}
          >
            <ZoomOut size={16} />
          </button>
          <button
            type="button"
            aria-label="Reset zoom to fit"
            className="h-8 min-w-12 rounded-md px-1 font-mono text-xs text-ink hover:bg-[#f1f5f9]"
            onClick={resetView}
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            disabled={zoom >= ZOOM_MAX - 0.001}
            className="inline-flex size-8 items-center justify-center rounded-md text-ink hover:bg-[#f1f5f9] disabled:opacity-40"
            onClick={() => applyZoom(zoom * ZOOM_STEP)}
          >
            <ZoomIn size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

function strokeFaded(
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number }[],
  color: string,
  width: number,
) {
  const count = points.length;
  if (count < 2) return;
  const bands = Math.min(48, count - 1);
  const previous = ctx.globalAlpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.setLineDash([]);
  for (let band = 0; band < bands; band++) {
    const start = Math.floor((band / bands) * (count - 1));
    const end = Math.floor(((band + 1) / bands) * (count - 1));
    if (end <= start) continue;
    const fade = (band + 1) / bands;
    ctx.globalAlpha = previous * fade * fade;
    ctx.beginPath();
    ctx.moveTo(points[start].x, points[start].y);
    for (let i = start + 1; i <= end; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
  }
  ctx.globalAlpha = previous;
}

function stroke(
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number }[],
  color: string,
  width: number,
  dash?: number[],
) {
  if (points.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.setLineDash(dash ?? []);
  ctx.stroke();
  ctx.setLineDash([]);
}
