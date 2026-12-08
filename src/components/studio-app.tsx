"use client";

import * as Dialog from "@radix-ui/react-dialog";
import {
  Download,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Square,
  X,
} from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, EXAMPLES, getExample, randomExample } from "@/data/catalog";
import { PALETTE_NAMES } from "@/data/palettes";
import { textToPath } from "@/data/glyphs";
import { analyzePath, coefficientMagnitude } from "@/engine/epicycles";
import type { Vec2 } from "@/engine/resample";
import { downloadText } from "@/lib/download";
import { formatMiss } from "@/lib/plot";
import { pointsFromSvgPath } from "@/lib/svg-path";
import { loadJson, saveJson, STORAGE_KEYS } from "@/lib/storage";
import { storedStudioSchema } from "@/schema/studio";
import { snapshotOf, upgradeSnapshot, useStudio } from "@/stores/studio";
import { EpicycleStage, type StageHandle } from "./epicycle-stage";
import { Button } from "./ui/button";
import { SliderField } from "./ui/slider-field";
import { SwitchField } from "./ui/switch-field";

const SAMPLE_CHOICES = [128, 256, 512, 1024, 2048];

export function StudioApp() {
  const state = useStudio();
  const stage = useRef<StageHandle>(null);
  const [clock, setClock] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [buildup, setBuildup] = useState(false);
  const [revealed, setRevealed] = useState(state.harmonics);
  const [query, setQuery] = useState("");
  const [browserOpen, setBrowserOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [text, setText] = useState("Fourier");
  const [svg, setSvg] = useState("M 10 80 C 40 10, 65 10, 95 80");
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const exampleId = params.get("example");
    const harmonicParam = Number(params.get("harmonics"));
    if (exampleId && getExample(exampleId)) {
      useStudio.getState().loadExample(exampleId);
      if (Number.isFinite(harmonicParam) && harmonicParam > 0) {
        useStudio.getState().patch({ harmonics: Math.round(harmonicParam) });
      }
    } else {
      const saved = loadJson(STORAGE_KEYS.studio, storedStudioSchema);
      if (saved && saved.points.length > 1) {
        useStudio.getState().patch(upgradeSnapshot(saved));
        if (saved.version === 1) {
          try {
            saveJson(STORAGE_KEYS.studio, snapshotOf(useStudio.getState()));
          } catch {
            // Ignore a snapshot that fails validation.
          }
        }
      }
    }
    /* eslint-disable react-hooks/set-state-in-effect -- apply the share URL before the stage paints */
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    return useStudio.subscribe((next) => {
      try {
        saveJson(STORAGE_KEYS.studio, snapshotOf(next));
      } catch {
        // Ignore a snapshot that fails validation.
      }
    });
  }, []);

  useEffect(() => {
    if (!buildup) return;
    const id = window.setInterval(() => {
      setRevealed((count) => Math.min(useStudio.getState().harmonics, count + 1));
    }, 700);
    return () => window.clearInterval(id);
  }, [buildup]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLButtonElement ||
        (target instanceof HTMLElement && target.getAttribute("role") === "slider")
      ) {
        return;
      }
      if (event.key === " ") {
        event.preventDefault();
        setPlaying((value) => !value);
      } else if (event.key === "ArrowRight") stage.current?.step(0.02);
      else if (event.key === "ArrowLeft") stage.current?.step(-0.02);
      else if (event.key === "[" || event.key === "]") {
        const current = useStudio.getState();
        const next = event.key === "]" ? current.harmonics + 1 : current.harmonics - 1;
        current.patch({ harmonics: Math.max(1, Math.min(current.samples, next)) });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const harmonicCount = buildup ? revealed : state.harmonics;
  const analysis = useMemo(
    () =>
      analyzePath(state.points, {
        samples: state.samples,
        smoothing: state.smoothing,
        harmonics: harmonicCount,
        order: state.order,
      }),
    [state.points, state.samples, state.smoothing, harmonicCount, state.order],
  );

  const filtered = EXAMPLES.filter((example) => {
    const haystack = `${example.name} ${example.category} ${example.concepts.join(" ")}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });

  function load(id: string) {
    state.loadExample(id);
    setDrawing(false);
    setBrowserOpen(false);
    stage.current?.restart();
  }

  function exportSvg() {
    const body = analysis.sampled
      .map((point) => `${point.x.toFixed(4)},${(-point.y).toFixed(4)}`)
      .join(" ");
    downloadText(
      "fourier-path.svg",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1.3 -1.3 2.6 2.6"><polyline fill="none" stroke="#243247" stroke-width="0.02" points="${body}"/></svg>`,
      "image/svg+xml",
    );
  }

  function exportCoefficients(kind: "json" | "csv") {
    const rows = analysis.selected.map((coeff) => ({
      k: coeff.k,
      re: coeff.re,
      im: coeff.im,
      magnitude: coefficientMagnitude(coeff),
      phase: Math.atan2(coeff.im, coeff.re),
    }));
    if (kind === "json") {
      downloadText("coefficients.json", JSON.stringify(rows, null, 2), "application/json");
      return;
    }
    const csv = ["k,re,im,magnitude,phase", ...rows.map((row) => `${row.k},${row.re},${row.im},${row.magnitude},${row.phase}`)].join("\n");
    downloadText("coefficients.csv", csv, "text/csv");
  }

  function exportPng() {
    stage.current?.getCanvas()?.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "fourier-studio.png";
      link.click();
      URL.revokeObjectURL(url);
    });
  }

  async function share() {
    const url = new URL(window.location.href);
    url.search = "";
    if (state.exampleId) url.searchParams.set("example", state.exampleId);
    url.searchParams.set("harmonics", String(state.harmonics));
    try {
      await navigator.clipboard.writeText(url.toString());
      setNotice(state.exampleId ? "Link copied." : "Link copied. Custom drawings stay on this device.");
    } catch {
      setNotice("Could not copy the link.");
    }
  }

  if (!ready) {
    return <div className="panel h-full min-h-0" aria-hidden />;
  }
  const sampleIndex = Math.max(0, SAMPLE_CHOICES.indexOf(state.samples));

  return (
    <div className="grid h-full min-h-0 min-w-0 grid-rows-[minmax(0,1.2fr)_minmax(11rem,0.85fr)] gap-3 md:grid-cols-[minmax(0,1fr)_20.5rem] md:grid-rows-1 md:gap-4">
      <section className="panel flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line px-3 py-2.5 sm:px-4 sm:py-3">
          <Button size="sm" variant={drawing ? "primary" : "secondary"} onClick={() => setDrawing((value) => !value)}>
            <Pencil size={16} /> {drawing ? "Drawing" : "Draw"}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              const example = randomExample();
              load(example.id);
            }}
          >
            <Shuffle size={16} /> Random
          </Button>
          <Dialog.Root open={browserOpen} onOpenChange={setBrowserOpen}>
            <Dialog.Trigger asChild>
              <Button size="sm" variant="secondary">Examples</Button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-[#243247]/40" />
              <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[80vh] w-[min(720px,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-3xl bg-surface p-5 shadow-xl">
                <div className="flex items-start justify-between gap-3">
                  <Dialog.Title className="text-lg font-semibold">Example library</Dialog.Title>
                  <Dialog.Close className="rounded-md p-2 hover:bg-[#eef2ff]" aria-label="Close">
                    <X size={16} />
                  </Dialog.Close>
                </div>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search shapes, letters, ideas"
                  className="mt-3 h-11 w-full rounded-2xl border border-line px-3 text-sm"
                />
                <div className="mt-4 grid gap-4">
                  {CATEGORIES.map((category) => {
                    const items = filtered.filter((example) => example.category === category);
                    if (items.length === 0) return null;
                    return (
                      <div key={category}>
                        <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">{category}</h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {items.map((example) => (
                            <button
                              key={example.id}
                              type="button"
                              onClick={() => load(example.id)}
                              className="rounded-md border border-line px-3 py-1.5 text-sm hover:border-blue hover:text-blue"
                            >
                              {example.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
          <span className="max-w-full min-w-0 flex-1 basis-full truncate text-sm text-muted sm:basis-auto sm:text-right">
            {state.exampleId ? getExample(state.exampleId)?.name : "Custom drawing"}
          </span>
        </div>
        <div className="relative min-h-0 flex-1 bg-white">
          <EpicycleStage
            analysis={analysis}
            drawing={drawing}
            onStroke={(points: Vec2[]) => {
              state.setPoints(points);
              setDrawing(false);
              stage.current?.restart();
            }}
            onPause={() => setPlaying(false)}
            onFrame={setClock}
            handle={stage}
            label={state.exampleId ? `${getExample(state.exampleId)?.name} drawn with rotating circles` : "Your drawing, reconstructed with rotating circles"}
            view={{
              speed: state.speed,
              direction: state.direction,
              phase: state.phase,
              trail: state.trail,
              viewScale: state.viewScale,
              circleOpacity: state.circleOpacity,
              lineWidth: state.lineWidth,
              palette: state.palette,
              showCircles: state.showCircles,
              showVectors: state.showVectors,
              showOriginal: state.showOriginal,
              showReconstruction: state.showReconstruction,
              showParts: state.showParts,
              follow: state.follow,
              playing,
              loop: state.loop,
            }}
          />
          {drawing ? (
            <p className="pointer-events-none absolute bottom-4 left-4 rounded-md bg-white/90 px-3 py-1 text-sm text-muted">
              Draw a loop, then lift your pointer.
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-line px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="flex items-center gap-1.5">
            <Button size="icon" variant="secondary" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying((value) => !value)}>
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </Button>
            <Button size="icon" variant="secondary" aria-label="Restart" onClick={() => stage.current?.restart()}>
              <RotateCcw size={16} />
            </Button>
            <Button size="icon" variant="secondary" aria-label="Step back" onClick={() => stage.current?.step(-0.02)}>
              <SkipBack size={16} />
            </Button>
            <Button size="icon" variant="secondary" aria-label="Step forward" onClick={() => stage.current?.step(0.02)}>
              <SkipForward size={16} />
            </Button>
          </div>
          <label className="flex min-w-[8.5rem] flex-1 items-center gap-2 text-xs text-muted">
            <span className="sr-only sm:not-sr-only">Time</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={clock}
              aria-label="Timeline"
              className="h-8 w-full min-w-0 accent-blue"
              onChange={(event) => {
                const time = Number(event.target.value);
                setPlaying(false);
                setClock(time);
                stage.current?.setTime(time);
              }}
            />
          </label>
          <Button
            size="sm"
            variant={buildup ? "primary" : "secondary"}
            className="w-full sm:w-auto"
            onClick={() => {
              setRevealed(1);
              setBuildup((value) => !value);
              setPlaying(true);
            }}
          >
            Add circles slowly
          </Button>
        </div>
      </section>

      <aside className="panel grid min-h-0 min-w-0 content-start gap-4 overflow-x-hidden overflow-y-auto overscroll-y-contain p-4 [&>*]:min-w-0">
        <div>
          <p className="text-sm font-medium">Average miss</p>
          <p className="font-mono text-2xl text-ink">{formatMiss(analysis.error)}</p>
          <p className="text-xs leading-5 text-muted">of the shape&apos;s size, with {analysis.selected.length} circles.</p>
        </div>
        <SliderField
          label="Harmonics"
          min={1}
          max={Math.min(160, state.samples)}
          step={1}
          value={state.harmonics}
          onChange={(harmonics) => state.patch({ harmonics })}
          hint="More circles rebuild sharper corners."
        />
        <SliderField label="Speed" min={0.04} max={0.8} step={0.01} value={state.speed} display={`${state.speed.toFixed(2)} turns/s`} onChange={(speed) => state.patch({ speed })} />
        <SliderField label="Scale" min={0.5} max={2} step={0.01} value={state.viewScale} display={state.viewScale.toFixed(2)} onChange={(viewScale) => state.patch({ viewScale })} />
        <SliderField label="Trail" min={0.02} max={1} step={0.01} value={state.trail} display={`${Math.round(state.trail * 100)}%`} onChange={(trail) => state.patch({ trail })} />
        <SliderField label="Start phase" min={0} max={1} step={0.01} value={state.phase} display={state.phase.toFixed(2)} onChange={(phase) => state.patch({ phase })} />
        <SliderField label="Smoothing" min={0} max={1} step={0.01} value={state.smoothing} display={state.smoothing.toFixed(2)} onChange={(smoothing) => state.patch({ smoothing })} />
        <SliderField label="Circle opacity" min={0.15} max={1} step={0.01} value={state.circleOpacity} display={state.circleOpacity.toFixed(2)} onChange={(circleOpacity) => state.patch({ circleOpacity })} />
        <SliderField label="Line thickness" min={1} max={6} step={0.1} value={state.lineWidth} display={state.lineWidth.toFixed(1)} onChange={(lineWidth) => state.patch({ lineWidth })} />
        <SliderField
          label="Samples"
          min={0}
          max={SAMPLE_CHOICES.length - 1}
          step={1}
          value={sampleIndex}
          display={String(state.samples)}
          onChange={(index) => state.patch({ samples: SAMPLE_CHOICES[index] ?? 512 })}
          hint="Points taken evenly along the path before the transform."
        />
        <label className="grid gap-1 text-sm">
          Circle order
          <select
            value={state.order}
            onChange={(event) => state.patch({ order: event.target.value as "magnitude" | "frequency" })}
            className="h-10 w-full min-w-0 rounded-xl border border-line bg-white px-3"
          >
            <option value="magnitude">Largest circles first</option>
            <option value="frequency">Slowest circles first</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Palette
          <select
            value={state.palette}
            onChange={(event) => state.patch({ palette: event.target.value })}
            className="h-10 w-full min-w-0 rounded-xl border border-line bg-white px-3"
          >
            {PALETTE_NAMES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={state.direction === 1 ? "primary" : "secondary"} onClick={() => state.patch({ direction: 1 })}>Forward</Button>
          <Button size="sm" variant={state.direction === -1 ? "primary" : "secondary"} onClick={() => state.patch({ direction: -1 })}>Backward</Button>
        </div>
        <div className="grid gap-2">
          <SwitchField label="Circles" checked={state.showCircles} onChange={(showCircles) => state.patch({ showCircles })} />
          <SwitchField label="Vectors" checked={state.showVectors} onChange={(showVectors) => state.patch({ showVectors })} />
          <SwitchField label="Original path" checked={state.showOriginal} onChange={(showOriginal) => state.patch({ showOriginal })} />
          <SwitchField label="Reconstruction" checked={state.showReconstruction} onChange={(showReconstruction) => state.patch({ showReconstruction })} />
          <SwitchField label="Spectrum" checked={state.showSpectrum} onChange={(showSpectrum) => state.patch({ showSpectrum })} />
          <SwitchField label="Harmonic circles" checked={state.showParts} onChange={(showParts) => state.patch({ showParts })} />
          <SwitchField label="Follow the pen" checked={state.follow} onChange={(follow) => state.patch({ follow })} />
          <SwitchField label="Loop" checked={state.loop} onChange={(loop) => state.patch({ loop })} />
        </div>
        {state.showSpectrum ? <Spectrum analysis={analysis} /> : null}
        <details className="rounded-2xl border border-line p-3 text-sm">
          <summary className="cursor-pointer font-medium">Text, SVG, and export</summary>
          <div className="mt-3 grid gap-3">
            <p className="text-xs leading-5 text-muted">Separate SVG pieces are joined so one set of circles can draw the whole shape.</p>
            <form
              className="flex flex-wrap gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const points = textToPath(text);
                if (points.length > 1) state.setPoints(points);
              }}
            >
              <input value={text} onChange={(event) => setText(event.target.value)} aria-label="Text to draw" className="h-10 min-w-0 flex-1 basis-32 rounded-xl border border-line px-3" />
              <Button type="submit" size="sm" variant="secondary">Draw text</Button>
            </form>
            <textarea value={svg} onChange={(event) => setSvg(event.target.value)} aria-label="SVG path data" rows={3} className="rounded-xl border border-line p-2 font-mono text-xs" />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                const points = pointsFromSvgPath(svg);
                if (points.length > 1) state.setPoints(points);
              }}
            >
              Import path
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={exportSvg}><Download size={14} /> SVG</Button>
              <Button size="sm" variant="secondary" onClick={exportPng}><Download size={14} /> PNG</Button>
              <Button size="sm" variant="secondary" onClick={() => exportCoefficients("json")}>JSON</Button>
              <Button size="sm" variant="secondary" onClick={() => exportCoefficients("csv")}>CSV</Button>
              <Button size="sm" variant="secondary" onClick={() => void share()}>Share</Button>
            </div>
            {notice ? <p className="text-xs text-green">{notice}</p> : null}
          </div>
        </details>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            state.loadExample("star");
            setDrawing(false);
          }}
        >
          <Square size={14} /> Reset to the star
        </Button>
      </aside>
    </div>
  );
}

function Spectrum({ analysis }: { analysis: ReturnType<typeof analyzePath> }) {
  const bars = [...analysis.selected].sort((a, b) => a.k - b.k);
  const max = Math.max(...bars.map((bar) => coefficientMagnitude(bar)), 0.0001);
  const labeled = bars.length > 0 && bars.length <= 16;
  return (
    <div className="min-w-0">
      <p className="mb-2 text-sm font-medium">Frequency spectrum</p>
      <div className={`flex h-24 min-w-0 items-stretch ${labeled ? "gap-1" : "gap-px"}`}>
        {bars.map((bar) => (
          <div key={bar.k} title={`Frequency ${bar.k}`} className="flex h-full min-w-0 flex-1 flex-col justify-end">
            <div className="flex w-full min-h-0 flex-1 items-end">
              <div
                className="w-full rounded-t-sm bg-purple"
                style={{ height: `${Math.max(4, Math.round((coefficientMagnitude(bar) / max) * 100))}%` }}
              />
            </div>
            {labeled ? <span className="mt-1 text-center font-mono text-[9px] leading-none text-muted">{bar.k}</span> : null}
          </div>
        ))}
      </div>
      {labeled || bars.length === 0 ? null : (
        <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
          <span>{bars[0].k}</span>
          <span>{bars[bars.length - 1].k}</span>
        </div>
      )}
    </div>
  );
}
