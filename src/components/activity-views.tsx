"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CHALLENGES, EXPERIMENTS } from "@/data/activities";
import { getExample } from "@/data/catalog";
import { fft, ifft } from "@/engine/dft";
import { analyzePath, coefficientMagnitude, reconstructPath, type Coefficient } from "@/engine/epicycles";
import { keepStrongest } from "@/engine/filter";
import { circle, regularPolygon, starPolygon } from "@/engine/paths";
import type { Vec2 } from "@/engine/resample";
import { addNoise, mixOscillators, sampleWave, sine, squareSeries, type Oscillator } from "@/engine/signals";
import { filterImage, makePattern, paintGray } from "@/lib/image-freq";
import { formatMiss, wavePoints } from "@/lib/plot";
import { playTones, stopAudio } from "@/lib/audio";
import { EpicycleStage } from "./epicycle-stage";
import { Button } from "./ui/button";
import { SliderField } from "./ui/slider-field";

const view = {
  speed: 0.16,
  direction: 1 as const,
  phase: 0,
  trail: 0.85,
  viewScale: 1,
  circleOpacity: 0.85,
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

export function ExperimentIndex() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {EXPERIMENTS.map((item) => (
        <Link key={item.slug} href={`/experiments/${item.slug}/`} className="panel p-4 hover:border-blue">
          <h2 className="font-semibold">{item.title}</h2>
          <p className="mt-1 text-sm leading-6 text-muted">{item.summary}</p>
        </Link>
      ))}
    </div>
  );
}

export function ExperimentView({ slug }: { slug: string }) {
  const meta = EXPERIMENTS.find((item) => item.slug === slug);
  if (!meta) return <p>That experiment is not in the collection.</p>;
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{meta.title}</h1>
        <p className="mt-1 text-sm text-muted">{meta.summary}</p>
      </header>
      <ExperimentBody slug={slug} />
    </div>
  );
}

function ExperimentBody({ slug }: { slug: string }) {
  const [circles, setCircles] = useState([
    { radius: 0.62, frequency: 1, phase: 0 },
    { radius: 0.28, frequency: -2, phase: 0.6 },
  ]);
  const [terms, setTerms] = useState(5);
  const [harmonics, setHarmonics] = useState(12);
  const [noise, setNoise] = useState(0.45);
  const [keepBins, setKeepBins] = useState(4);
  const [sketch, setSketch] = useState<Vec2[] | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [rate, setRate] = useState(20);
  const [tone, setTone] = useState(7);
  const coeffs: Coefficient[] = useMemo(
    () =>
      circles.map((item) => ({
        k: item.frequency,
        re: item.radius * Math.cos(item.phase),
        im: item.radius * Math.sin(item.phase),
      })),
    [circles],
  );
  const drawn = useMemo(() => reconstructPath(coeffs, 400), [coeffs]);
  const analysis = { sampled: drawn, all: coeffs, selected: coeffs, reconstructed: drawn, error: 0 };

  if (slug === "circle-machine") {
    return (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="panel h-[420px]"><EpicycleStage analysis={analysis} drawing={false} onStroke={() => undefined} onPause={() => undefined} label="Circle machine" view={view} /></div>
        <div className="grid gap-3">
          {circles.map((item, index) => (
            <div key={index} className="panel grid gap-2 p-3">
              <SliderField label="Radius" min={0.05} max={1} step={0.01} value={item.radius} display={item.radius.toFixed(2)} onChange={(radius) => edit(index, { radius })} />
              <SliderField label="Turns per cycle" min={-6} max={6} step={1} value={item.frequency} onChange={(frequency) => edit(index, { frequency })} />
              <SliderField label="Start angle" min={0} max={Math.PI * 2} step={0.05} value={item.phase} display={item.phase.toFixed(2)} onChange={(phase) => edit(index, { phase })} />
            </div>
          ))}
          <Button size="sm" variant="secondary" onClick={() => setCircles((list) => [...list, { radius: 0.15, frequency: list.length + 1, phase: 0 }])}>Add a circle</Button>
        </div>
      </div>
    );
  }

  if (slug === "square-wave" || slug === "gibbs") {
    const wave = sampleWave((t) => squareSeries(t, terms), 240);
    const peak = Math.max(...wave);
    return (
      <div className="panel p-4">
        <Plot values={wave} />
        <SliderField label="Odd harmonics" min={1} max={40} step={1} value={terms} onChange={setTerms} />
        <p className="mt-2 text-sm text-muted">{slug === "gibbs" ? `Overshoot peak ${peak.toFixed(2)}. It settles near 1.18 — about nine percent of the jump from −1 to 1 — while the ripples get thinner.` : "The target is a jump between −1 and 1. Odd harmonics build the flat tops."}</p>
      </div>
    );
  }

  if (slug === "draw-anything") {
    const source = sketch ?? circle(128);
    const drawAnalysis = analyzePath(source, { samples: 256, smoothing: 0.15, harmonics, order: "magnitude" });
    return (
      <div className="grid gap-4">
        <div className="panel h-[420px]">
          <EpicycleStage
            analysis={drawAnalysis}
            drawing={drawing}
            onStroke={(points) => {
              setSketch(points);
              setDrawing(false);
            }}
            onPause={() => undefined}
            label="Sketch reconstructed with circles"
            view={view}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" variant={drawing ? "primary" : "secondary"} onClick={() => setDrawing((value) => !value)}>
            {drawing ? "Drawing" : "Draw"}
          </Button>
          <p className="text-sm text-muted">{drawing ? "Draw a loop, then lift your pointer." : "A quick sketch. The Studio has the full set of tools."}</p>
        </div>
        <SliderField label="Harmonics" min={1} max={40} step={1} value={harmonics} onChange={setHarmonics} />
        <p className="text-sm text-muted">Average miss {formatMiss(drawAnalysis.error)} with {drawAnalysis.selected.length} circles.</p>
      </div>
    );
  }

  if (slug === "shape-complexity" || slug === "fingerprints") {
    const shapes = [
      ["Circle", circle(128)],
      ["Square", regularPolygon(4)],
      ["Star", starPolygon()],
      ["Infinity", getExample("infinity")!.create()],
    ] as const;
    return (
      <div>
        <SliderField label="Shared harmonic budget" min={1} max={40} step={1} value={harmonics} onChange={setHarmonics} />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {shapes.map(([name, points]) => {
            const result = analyzePath(points, { samples: 256, smoothing: 0, harmonics, order: "magnitude" });
            const bars = result.selected.slice(0, 8);
            const max = Math.max(...bars.map(coefficientMagnitude), 0.001);
            return (
              <article key={name} className="panel p-3">
                <h2 className="font-medium">{name}</h2>
                <p className="font-mono text-sm text-muted">miss {formatMiss(result.error)}</p>
                {slug === "fingerprints" ? (
                  <div className="mt-2 flex h-16 items-end gap-1">
                    {bars.map((bar) => <div key={bar.k} className="flex-1 rounded-t bg-purple" style={{ height: `${Math.round((coefficientMagnitude(bar) / max) * 100)}%` }} />)}
                  </div>
                ) : <Plot values={result.reconstructed.map((point) => point.y)} />}
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  if (slug === "phase-matters") {
    const a = sampleWave((t) => sine(t) + 0.5 * sine(t, { amplitude: 1, frequency: 3, phase: 0, offset: 0, duty: 0.5 }), 160);
    const b = sampleWave((t) => sine(t) + 0.5 * sine(t, { amplitude: 1, frequency: 3, phase: 2.2, offset: 0, duty: 0.5 }), 160);
    return (
      <div className="panel grid gap-3 p-4">
        <p className="text-sm text-muted">Same two frequencies and heights. Only the phase of the faster wave changed.</p>
        <Plot values={a} />
        <Plot values={b} />
      </div>
    );
  }

  if (slug === "hidden-frequencies" || slug === "signal-cleaner") {
    const clean = sampleWave((t) => sine(t, { amplitude: 1, frequency: 2, phase: 0, offset: 0, duty: 0.5 }) + 0.6 * sine(t, { amplitude: 1, frequency: 7, phase: 0, offset: 0, duty: 0.5 }), 128);
    const noisy = addNoise(clean, noise, 5);
    const bins = fft(noisy.map((value) => ({ re: value, im: 0 })));
    const shown = slug === "signal-cleaner" ? ifft(keepStrongest(bins, keepBins / bins.length)).map((bin) => bin.re) : noisy;
    const mags = (slug === "signal-cleaner" ? keepStrongest(bins, keepBins / bins.length) : bins).slice(0, 16).map((bin) => Math.hypot(bin.re, bin.im));
    return (
      <div className="panel p-4">
        <Plot values={shown} label={slug === "signal-cleaner" ? "Cleaned wave" : "Noisy wave"} />
        <div className="mt-3 flex h-24 items-end gap-1" aria-label="Frequency bars">
          {mags.map((mag, index) => <div key={index} className="flex-1 rounded-t bg-coral" style={{ height: `${Math.round((mag / Math.max(...mags, 0.001)) * 100)}%` }} />)}
        </div>
        <div className="mt-3 grid gap-3">
          <SliderField label="Noise" min={0} max={1.2} step={0.01} value={noise} display={noise.toFixed(2)} onChange={setNoise} />
          {slug === "signal-cleaner" ? <SliderField label="Strong bins kept" min={2} max={16} step={1} value={keepBins} onChange={setKeepBins} hint="Frequencies 2 and 7, and their negative twins, are the four tallest bins." /> : null}
        </div>
        <p className="mt-2 text-sm text-muted">The tall bars sit on frequencies 2 and 7. The rest is the noise you added.</p>
      </div>
    );
  }

  if (slug === "sampling") {
    const samples = Array.from({ length: rate }, (_, i) => Math.sin((2 * Math.PI * tone * i) / rate));
    return (
      <div className="panel p-4">
        <Plot values={samples} />
        <SliderField label="True frequency" min={1} max={30} step={1} value={tone} onChange={setTone} />
        <SliderField label="Samples" min={8} max={48} step={1} value={rate} onChange={setRate} hint={`Nyquist limit: ${rate / 2}`} />
      </div>
    );
  }

  const tones: Oscillator[] = [
    { id: "1", amplitude: 0.5, frequency: 1, phase: 0, muted: false },
    { id: "3", amplitude: terms > 1 ? 0.5 / 3 : 0, frequency: 3, phase: 0, muted: false },
    { id: "5", amplitude: terms > 2 ? 0.5 / 5 : 0, frequency: 5, phase: 0, muted: false },
  ];
  return (
    <div className="panel grid gap-3 p-4">
      <Plot values={sampleWave((t) => mixOscillators(tones, t), 160)} />
      <SliderField label="How many odd harmonics to include" min={1} max={3} step={1} value={Math.min(3, terms)} onChange={setTerms} />
      <div className="flex gap-2">
        <Button size="sm" onClick={() => void playTones(tones.map((item) => ({ frequency: item.frequency, amplitude: item.amplitude, phase: item.phase })), 220, 0.2)}>Listen</Button>
        <Button size="sm" variant="secondary" onClick={stopAudio}>Stop</Button>
      </div>
      <p className="text-sm text-muted">Audio starts only when you press Listen.</p>
    </div>
  );

  function edit(index: number, partial: Partial<(typeof circles)[number]>) {
    setCircles((list) => list.map((item, i) => (i === index ? { ...item, ...partial } : item)));
  }
}

export function ChallengeIndex() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {CHALLENGES.map((item) => (
        <Link key={item.slug} href={`/challenges/${item.slug}/`} className="panel p-4 hover:border-blue">
          <h2 className="font-semibold">{item.title}</h2>
          <p className="mt-1 text-sm leading-6 text-muted">{item.summary}</p>
        </Link>
      ))}
    </div>
  );
}

export function ChallengeView({ slug }: { slug: string }) {
  const meta = CHALLENGES.find((item) => item.slug === slug);
  if (!meta) return <p>That challenge is not in the collection.</p>;
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">{meta.title}</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">{meta.summary} Hints stay one click away.</p>
      </header>
      <ChallengeBody slug={slug} />
    </div>
  );
}

function ChallengeBody({ slug }: { slug: string }) {
  const secret = getExample("heart")!;
  const analysis = useMemo(() => analyzePath(secret.create(), { samples: 256, smoothing: 0, harmonics: 8, order: "magnitude" }), [secret]);
  const [guess, setGuess] = useState("");
  const [count, setCount] = useState(1);
  const [freqGuess, setFreqGuess] = useState(3);
  const [removed, setRemoved] = useState<number[]>([]);
  const [osc, setOsc] = useState<Oscillator[]>([
    { id: "1", amplitude: 0.5, frequency: 1, phase: 0, muted: false },
    { id: "2", amplitude: 0.2, frequency: 2, phase: 0, muted: false },
  ]);
  const squarePath = useMemo(() => analyzePath(regularPolygon(4), { samples: 256, smoothing: 0, harmonics: count, order: "frequency" }), [count]);
  if (slug === "guess") {
    const options = ["Star", "Heart", "Cat", "Square"];
    return (
      <div className="grid gap-4">
        <div className="panel h-80"><EpicycleStage analysis={analysis} drawing={false} onStroke={() => undefined} onPause={() => undefined} label="Mystery drawing" view={{ ...view, showCircles: true }} /></div>
        <div className="flex flex-wrap gap-2">
          {options.map((option) => (
            <Button key={option} size="sm" variant="secondary" onClick={() => setGuess(option)}>{option}</Button>
          ))}
        </div>
        {guess ? <p className="text-sm">{guess === "Heart" ? "Yes. The lobes of a heart are already visible in eight circles." : "Not that one. Look at the dent at the top."}</p> : null}
        <details className="text-sm text-muted"><summary>Hint</summary>It is a familiar symbol, not a polygon.</details>
      </div>
    );
  }

  if (slug === "minimum-harmonics") {
    const done = squarePath.error < 0.08;
    return (
      <div className="panel grid gap-3 p-4">
        <p className="text-sm">Get the average miss under 8% for a square.</p>
        <SliderField label="Circles" min={1} max={40} step={1} value={count} onChange={setCount} />
        <p className="font-mono text-lg">Miss {formatMiss(squarePath.error)}</p>
        <p className="text-sm text-muted">{done ? `There. ${count} circles are enough for this goal.` : "The corners are still soft. Add a few odd frequencies."}</p>
        <details className="text-sm"><summary>Hint</summary>Slowest first. The miss stays large until the third circle, the first odd harmonic, joins.</details>
      </div>
    );
  }

  if (slug === "match-wave") {
    const target = sampleWave((t) => squareSeries(t, 2), 128);
    const mine = sampleWave((t) => mixOscillators(osc, t), 128);
    const error = target.reduce((sum, value, index) => sum + (value - mine[index]) ** 2, 0) / target.length;
    return (
      <div className="panel grid gap-3 p-4">
        <Plot values={target} />
        <Plot values={mine} />
        {osc.map((item) => (
          <div key={item.id} className="grid gap-2">
            <SliderField label={`${item.id} amplitude`} min={0} max={1.4} step={0.01} value={item.amplitude} display={item.amplitude.toFixed(2)} onChange={(amplitude) => setOsc((list) => list.map((tone) => tone.id === item.id ? { ...tone, amplitude } : tone))} />
            <SliderField label={`${item.id} frequency`} min={1} max={8} step={1} value={item.frequency} onChange={(frequency) => setOsc((list) => list.map((tone) => tone.id === item.id ? { ...tone, frequency } : tone))} />
          </div>
        ))}
        <p className="text-sm">{error < 0.05 ? "Close enough. The target was the first two odd harmonics of a square wave." : `Still ${error.toFixed(3)} mean square error.`}</p>
        <details className="text-sm"><summary>Hint</summary>Try frequencies 1 and 3, with the second about one third as tall.</details>
      </div>
    );
  }

  if (slug === "hidden-frequency") {
    const hidden = 5;
    return (
      <div className="panel grid gap-3 p-4">
        <Plot values={addNoise(sampleWave((t) => sine(t, { amplitude: 1, frequency: hidden, phase: 0, offset: 0, duty: 0.5 }), 128), 0.7, 9)} />
        <SliderField label="Your guess" min={1} max={12} step={1} value={freqGuess} onChange={setFreqGuess} />
        <p className="text-sm">{Math.abs(freqGuess - hidden) === 0 ? "That's the tone." : "Not yet. Count the crests in one pass across the plot."}</p>
        <details className="text-sm"><summary>Hint</summary>Ignore the fuzz and count how many full swings fit in the window.</details>
      </div>
    );
  }

  if (slug === "fix-signal") {
    const signal = [1, 3, 5];
    const noiseBins = [2, 6];
    const success = signal.every((bin) => !removed.includes(bin)) && noiseBins.every((bin) => removed.includes(bin));
    return (
      <div className="panel grid gap-3 p-4">
        <p className="text-sm">The signal lives on frequencies 1, 3, and 5. Two other bars are clutter.</p>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 5, 6].map((bin) => (
            <Button key={bin} size="sm" variant={removed.includes(bin) ? "secondary" : "primary"} onClick={() => setRemoved((list) => list.includes(bin) ? list.filter((item) => item !== bin) : [...list, bin])}>
              {bin} {removed.includes(bin) ? "off" : "on"}
            </Button>
          ))}
        </div>
        <p className="text-sm">{success ? "The clutter is gone and the square-wave ingredients remain." : "Turn the extras off without muting 1, 3, or 5."}</p>
        <details className="text-sm"><summary>Hint</summary>Odd harmonics belong. The even ones here are the noise.</details>
      </div>
    );
  }

  return <ImageChallenge />;
}

function ImageChallenge() {
  const originalRef = useRef<HTMLCanvasElement>(null);
  const outputRef = useRef<HTMLCanvasElement>(null);
  const [fraction, setFraction] = useState(0.002);
  const source = useMemo(() => makePattern("building", 64), []);
  const output = useMemo(() => filterImage(source, 64, { kind: "percent", fraction }).output, [source, fraction]);
  const difference = useMemo(() => {
    let sum = 0;
    for (let i = 0; i < source.length; i++) sum += Math.abs(source[i] - output[i]);
    return sum / source.length;
  }, [source, output]);
  useEffect(() => {
    if (originalRef.current) paintGray(originalRef.current, source, 64);
    if (outputRef.current) paintGray(outputRef.current, output, 64);
  }, [source, output]);
  const done = difference < 0.08;
  return (
    <div className="panel grid gap-3 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <figure>
          <figcaption className="mb-2 text-sm font-medium">Original</figcaption>
          <canvas ref={originalRef} aria-label="Original building" className="w-full rounded-2xl bg-[#f8fafc]" />
        </figure>
        <figure>
          <figcaption className="mb-2 text-sm font-medium">Reconstructed</figcaption>
          <canvas ref={outputRef} aria-label="Reconstructed building" className="w-full rounded-2xl bg-[#f8fafc]" />
        </figure>
      </div>
      <SliderField label="Coefficients kept" min={0.002} max={0.2} step={0.002} value={fraction} display={`${(fraction * 100).toFixed(1)}%`} onChange={setFraction} />
      <p className="font-mono text-lg">Average difference {difference.toFixed(2)}</p>
      <p className="text-sm text-muted">{done ? "The outline is back." : "The building is still a blur. Keep more coefficients."}</p>
      <details className="text-sm"><summary>Hint</summary>Edges live in the smaller coefficients. The first fraction of a percent only keeps the smooth shape.</details>
    </div>
  );
}

function Plot({ values, label = "Plot" }: { values: number[]; label?: string }) {
  return (
    <svg viewBox="0 0 560 100" className="h-24 w-full" role="img" aria-label={label}>
      <polyline fill="none" stroke="#3b82f6" strokeWidth="2" points={wavePoints(values, 560, 100)} />
    </svg>
  );
}
