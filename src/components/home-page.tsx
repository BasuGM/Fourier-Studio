"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { featuredExamples, getExample } from "@/data/catalog";
import { fft } from "@/engine/dft";
import { analyzePath } from "@/engine/epicycles";
import { sampleWave, sine } from "@/engine/signals";
import { EpicycleStage } from "./epicycle-stage";
import { Button } from "./ui/button";
import { SliderField } from "./ui/slider-field";

const CYCLE = ["star", "butterfly", "infinity", "flower", "saturn"];

export function HomePage() {
  const [index, setIndex] = useState(0);
  const [tuned, setTuned] = useState<{ id: string; harmonics: number } | null>(null);
  const example = getExample(CYCLE[index]) ?? getExample("star")!;
  const harmonics = tuned?.id === example.id ? tuned.harmonics : example.harmonics;
  const points = useMemo(() => example.create(), [example]);
  const analysis = useMemo(
    () => analyzePath(points, { samples: 512, smoothing: example.smoothing, harmonics, order: "magnitude" }),
    [points, example.smoothing, harmonics],
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const id = window.setInterval(() => setIndex((value) => (value + 1) % CYCLE.length), 8000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="grid gap-16 pb-8">
      <section className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-sm font-semibold tracking-wide text-blue uppercase">Interactive mathematics</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-6xl">Draw with circles. Think in frequencies.</h1>
          <p className="mt-4 max-w-xl text-lg leading-8 text-muted">
            Fourier Studio turns drawings, sounds, and pictures into spinning circles and spectra. Move a slider and the picture changes immediately.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/studio/"><Button>Open the Studio</Button></Link>
            <Link href="/gallery/"><Button variant="secondary">Browse examples</Button></Link>
          </div>
        </div>
        <div className="panel overflow-hidden">
          <div className="h-[380px]">
            <EpicycleStage
              analysis={analysis}
              drawing={false}
              onStroke={() => undefined}
              onPause={() => undefined}
              label={`${example.name} reconstructed by rotating circles`}
              view={{
                speed: 0.16,
                direction: 1,
                phase: 0,
                trail: 0.85,
                viewScale: 1,
                circleOpacity: 0.9,
                lineWidth: 2.4,
                palette: "Studio",
                showCircles: true,
                showVectors: true,
                showOriginal: false,
                showReconstruction: true,
                showParts: false,
                follow: false,
                playing: true,
                loop: true,
              }}
            />
          </div>
          <div className="border-t border-line px-4 py-4">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="font-medium">{example.name}</span>
              <span className="text-muted">Changes on its own</span>
            </div>
            <SliderField
              label="Harmonics"
              min={1}
              max={48}
              step={1}
              value={harmonics}
              onChange={(value) => setTuned({ id: example.id, harmonics: value })}
            />
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight">Three ideas</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <Idea title="Simple waves add up" text="A few sine waves, each with its own height and speed, already make a richer shape.">
            <WaveSum />
          </Idea>
          <Idea title="Circles can draw" text="Every circle is one frequency. Together they trace a path.">
            <p className="text-sm leading-6 text-muted">The hero is doing this now with {harmonics} circles. The coral line is their sum.</p>
          </Idea>
          <Idea title="Frequencies hide in signals" text="A bumpy wave often contains only a couple of strong tones.">
            <MiniSpectrum />
          </Idea>
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">Start from something curious</h2>
          <Link href="/gallery/" className="text-sm font-medium text-blue">All examples</Link>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featuredExamples().map((item) => (
            <Link key={item.id} href={`/studio/?example=${item.id}&harmonics=${item.harmonics}`} className="panel block p-4 hover:border-blue">
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">{item.category}</p>
              <h3 className="mt-1 text-lg font-semibold">{item.name}</h3>
              <p className="mt-1 text-sm leading-6 text-muted">{item.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Idea({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <article className="panel grid gap-3 p-4">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-sm leading-6 text-muted">{text}</p>
      {children}
    </article>
  );
}

function WaveSum() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [third, setThird] = useState(0.35);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    const draw = (color: string, fn: (t: number) => number, widthPx: number) => {
      ctx.beginPath();
      for (let x = 0; x < width; x++) {
        const t = x / width;
        const y = height / 2 - fn(t) * (height * 0.32);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = widthPx;
      ctx.stroke();
    };
    draw("#8B5CF6", (t) => sine(t, { ...sineDefaults, amplitude: 0.7 }), 1.5);
    draw("#06B6D4", (t) => sine(t, { ...sineDefaults, amplitude: third, frequency: 3 }), 1.5);
    draw("#F97360", (t) => sine(t, { ...sineDefaults, amplitude: 0.7 }) + sine(t, { ...sineDefaults, amplitude: third, frequency: 3 }), 2.4);
  }, [third]);
  return (
    <div>
      <canvas ref={canvasRef} width={320} height={120} className="h-28 w-full rounded-2xl bg-[#f8fafc]" aria-label="Two sine waves and their sum" />
      <div className="mt-3">
        <SliderField label="Third harmonic" min={0} max={1} step={0.01} value={third} display={third.toFixed(2)} onChange={setThird} />
      </div>
    </div>
  );
}

const sineDefaults = { amplitude: 1, frequency: 1, phase: 0, offset: 0, duty: 0.5 };

function MiniSpectrum() {
  const bins = fft(
    sampleWave((t) => Math.sin(2 * Math.PI * t) + 0.6 * Math.sin(2 * Math.PI * 4 * t), 64).map((value) => ({
      re: value,
      im: 0,
    })),
  )
    .slice(0, 8)
    .map((bin) => Math.hypot(bin.re, bin.im));
  const max = Math.max(...bins, 0.001);
  return (
    <div className="flex h-28 items-end gap-1 rounded-2xl bg-[#f8fafc] px-3 pb-2" aria-label="Spectrum with energy at the first and fourth harmonics">
      {bins.map((bin, index) => (
        <div key={index} className="flex flex-1 flex-col items-center justify-end gap-1">
          <div className="w-full rounded-t-md bg-coral" style={{ height: Math.round(Math.max(4, (bin / max) * 72)), opacity: bin / max > 0.2 ? 1 : 0.35 }} />
          <span className="font-mono text-[10px] text-muted">{index}</span>
        </div>
      ))}
    </div>
  );
}
