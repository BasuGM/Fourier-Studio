"use client";

import katex from "katex";
import Link from "next/link";
import { useMemo, useState } from "react";
import { getExample } from "@/data/catalog";
import { LESSONS, type Lesson } from "@/data/lessons";
import { analyzePath } from "@/engine/epicycles";
import { regularPolygon } from "@/engine/paths";
import { sampleWave, sine, squareSeries } from "@/engine/signals";
import { EpicycleStage } from "./epicycle-stage";
import { SliderField } from "./ui/slider-field";
import "katex/dist/katex.min.css";

export function LearnIndex() {
  return (
    <ol className="grid gap-3">
      {LESSONS.map((lesson, index) => (
        <li key={lesson.slug}>
          <Link href={`/learn/${lesson.slug}/`} className="panel flex gap-4 p-4 hover:border-blue">
            <span className="font-mono text-sm text-muted">{index + 1}</span>
            <span>
              <span className="block font-semibold">{lesson.title}</span>
              <span className="mt-1 block text-sm text-muted">{lesson.paragraphs[0]}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function LearnChapter({ lesson }: { lesson: Lesson }) {
  const index = LESSONS.findIndex((item) => item.slug === lesson.slug);
  const [revealed, setRevealed] = useState(false);
  const formula = lesson.formula
    ? katex.renderToString(lesson.formula, { throwOnError: false, displayMode: true })
    : "";

  return (
    <article className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="grid gap-4">
        <p className="text-sm text-muted">Chapter {index + 1} of {LESSONS.length}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{lesson.title}</h1>
        {lesson.paragraphs.map((paragraph) => (
          <p key={paragraph} className="max-w-2xl text-base leading-7 text-ink">{paragraph}</p>
        ))}
        {formula ? <div className="overflow-x-auto text-ink" dangerouslySetInnerHTML={{ __html: formula }} /> : null}
        <details className="rounded-2xl border border-line bg-white p-4" open={revealed} onToggle={(event) => setRevealed((event.target as HTMLDetailsElement).open)}>
          <summary className="cursor-pointer font-medium">Predict, then look</summary>
          <p className="mt-3 text-sm leading-6">{lesson.predict.question}</p>
          {revealed ? <p className="mt-2 text-sm leading-6 text-muted">{lesson.predict.answer}</p> : <p className="mt-2 text-sm text-blue">Open this after you have a guess.</p>}
        </details>
        <Link href={lesson.href} className="text-sm font-medium text-blue">{lesson.linkLabel}</Link>
        <div className="flex gap-4 text-sm">
          {index > 0 ? <Link href={`/learn/${LESSONS[index - 1].slug}/`}>Previous</Link> : <span />}
          {index < LESSONS.length - 1 ? <Link href={`/learn/${LESSONS[index + 1].slug}/`} className="ml-auto">Next</Link> : null}
        </div>
      </div>
      <div className="panel p-4">
        <LessonDemo kind={lesson.demo} />
      </div>
    </article>
  );
}

function LessonDemo({ kind }: { kind: Lesson["demo"] }) {
  const [amount, setAmount] = useState(0.4);
  const [terms, setTerms] = useState(3);
  const example = getExample(kind === "edges" ? "square" : "infinity")!;
  const analysis = useMemo(
    () => analyzePath((kind === "edges" ? regularPolygon(4) : example.create()), {
      samples: 256,
      smoothing: 0,
      harmonics: kind === "edges" ? terms : 12,
      order: "magnitude",
    }),
    [example, kind, terms],
  );
  if (kind === "epicycle" || kind === "edges") {
    return (
      <div>
        <div className="h-64">
          <EpicycleStage
            analysis={analysis}
            drawing={false}
            onStroke={() => undefined}
            onPause={() => undefined}
            label="Lesson animation"
            view={stageView}
          />
        </div>
        {kind === "edges" ? <SliderField label="Harmonics" min={1} max={40} step={1} value={terms} onChange={setTerms} /> : null}
        {kind === "edges" ? <p className="mt-2 text-xs text-muted">A circle with this budget is nearly exact. This square still misses the corners.</p> : null}
      </div>
    );
  }
  if (kind === "gibbs") {
    const wave = sampleWave((t) => squareSeries(t, terms), 200);
    const peak = Math.max(...wave);
    return (
      <div>
        <MiniWave values={wave} />
        <SliderField label="Odd harmonics" min={1} max={30} step={1} value={terms} onChange={setTerms} />
        <p className="mt-2 text-sm text-muted">Tallest point: {peak.toFixed(2)}. The jump wants to be 1.</p>
      </div>
    );
  }
  if (kind === "alias") {
    const rate = 12;
    const samples = Array.from({ length: rate }, (_, i) => Math.sin((2 * Math.PI * (3 + amount * 10) * i) / rate));
    return (
      <div>
        <MiniWave values={samples} />
        <SliderField label="How fast the true tone is" min={0} max={1} step={0.01} value={amount} display={(3 + amount * 10).toFixed(1)} onChange={setAmount} />
        <p className="mt-2 text-sm text-muted">Only {rate} samples. Past {rate / 2} Hz the dots start walking backward.</p>
      </div>
    );
  }
  const values = sampleWave((t) => sine(t, { amplitude: 0.8, frequency: 1, phase: amount, offset: 0, duty: 0.5 }) + 0.45 * Math.sin(2 * Math.PI * 3 * t), 160);
  return (
    <div>
      <MiniWave values={values} />
      <SliderField label="Phase of the first wave" min={0} max={Math.PI * 2} step={0.05} value={amount} display={amount.toFixed(2)} onChange={setAmount} />
    </div>
  );
}

const stageView = {
  speed: 0.18,
  direction: 1 as const,
  phase: 0,
  trail: 0.7,
  viewScale: 1,
  circleOpacity: 0.9,
  lineWidth: 2,
  palette: "Studio",
  showCircles: true,
  showVectors: true,
  showOriginal: false,
  showReconstruction: true,
  showParts: false,
  follow: false,
  playing: true,
  loop: true,
};

function MiniWave({ values }: { values: number[] }) {
  const max = Math.max(...values.map((value) => Math.abs(value)), 0.001);
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 280},${70 - (value / max) * 50}`).join(" ");
  return (
    <svg viewBox="0 0 280 90" className="mb-3 h-28 w-full" role="img" aria-label="Wave">
      <polyline fill="none" stroke="#3b82f6" strokeWidth="2" points={points} />
    </svg>
  );
}
