"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { filterImage, makePattern, paintGray, type ImageFilter } from "@/lib/image-freq";
import { Button } from "./ui/button";
import { SliderField } from "./ui/slider-field";

const patterns = ["checker", "stripes", "vertical", "rings", "gradient", "text", "landscape", "portrait", "building"] as const;

export function ImageLab() {
  const [pattern, setPattern] = useState<(typeof patterns)[number]>("checker");
  const [mode, setMode] = useState<ImageFilter["kind"]>("low");
  const [cutoff, setCutoff] = useState(0.25);
  const [band, setBand] = useState(0.45);
  const [fraction, setFraction] = useState(0.08);
  const [spread, setSpread] = useState(0.35);
  const [axis, setAxis] = useState<"horizontal" | "vertical">("horizontal");
  const [upload, setUpload] = useState<Float32Array | null>(null);
  const size = 128;

  const source = useMemo(() => upload ?? makePattern(pattern, size), [upload, pattern]);
  const filtered = useMemo(() => {
    const filter: ImageFilter =
      mode === "low" ? { kind: "low", cutoff }
      : mode === "high" ? { kind: "high", cutoff }
      : mode === "band" ? { kind: "band", low: Math.min(cutoff, band), high: Math.max(cutoff, band) }
      : mode === "percent" ? { kind: "percent", fraction }
      : mode === "directional" ? { kind: "directional", axis, spread }
      : { kind: "phase-zero" };
    return filterImage(source, size, filter);
  }, [source, mode, cutoff, band, fraction, axis, spread]);

  useEffect(() => {
    const original = document.getElementById("freq-original") as HTMLCanvasElement | null;
    const spectrum = document.getElementById("freq-spectrum") as HTMLCanvasElement | null;
    const output = document.getElementById("freq-output") as HTMLCanvasElement | null;
    if (original) paintGray(original, source, size);
    if (spectrum) paintGray(spectrum, filtered.spectrum, size, true);
    if (output) paintGray(output, filtered.output, size);
  }, [source, filtered, size]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {patterns.map((item) => (
          <Button key={item} size="sm" variant={pattern === item && !upload ? "primary" : "secondary"} onClick={() => { setUpload(null); setPattern(item); }}>
            {item}
          </Button>
        ))}
        <label className="inline-flex h-9 cursor-pointer items-center rounded-full border border-line px-3 text-sm">
          Upload
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              const url = URL.createObjectURL(file);
              const image = new Image();
              image.onload = () => {
                const canvas = document.createElement("canvas");
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext("2d");
                if (!ctx) return;
                ctx.drawImage(image, 0, 0, size, size);
                const pixels = ctx.getImageData(0, 0, size, size).data;
                const gray = new Float32Array(size * size);
                for (let i = 0; i < gray.length; i++) gray[i] = (pixels[i * 4] + pixels[i * 4 + 1] + pixels[i * 4 + 2]) / (3 * 255);
                setUpload(gray);
                URL.revokeObjectURL(url);
              };
              image.src = url;
            }}
          />
        </label>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <Panel title="Original"><canvas id="freq-original" aria-label="Original image" className="w-full rounded-2xl bg-[#f8fafc]" /></Panel>
        <Panel title="Magnitude spectrum"><canvas id="freq-spectrum" aria-label="Magnitude spectrum" className="w-full rounded-2xl bg-[#0f172a]" /></Panel>
        <Panel title="Filtered"><canvas id="freq-output" aria-label="Filtered image" className="w-full rounded-2xl bg-[#f8fafc]" /></Panel>
      </div>
      <section className="panel grid gap-4 p-4 md:grid-cols-2">
        <div className="flex flex-wrap gap-2">
          {(["low", "high", "band", "percent", "directional", "phase-zero"] as const).map((item) => (
            <Button key={item} size="sm" variant={mode === item ? "primary" : "secondary"} onClick={() => setMode(item)}>{item}</Button>
          ))}
        </div>
        {mode === "low" || mode === "high" || mode === "band" ? (
          <SliderField label="Cutoff" min={0.02} max={1} step={0.01} value={cutoff} display={cutoff.toFixed(2)} onChange={setCutoff} hint="Low-pass blurs. High-pass keeps edges." />
        ) : null}
        {mode === "band" ? <SliderField label="Band high" min={0.05} max={1} step={0.01} value={band} display={band.toFixed(2)} onChange={setBand} /> : null}
        {mode === "percent" ? <SliderField label="Coefficients kept" min={0.01} max={0.5} step={0.01} value={fraction} display={`${Math.round(fraction * 100)}%`} onChange={setFraction} /> : null}
        {mode === "directional" ? <SliderField label="Wedge width" min={0.05} max={1.2} step={0.01} value={spread} display={spread.toFixed(2)} onChange={setSpread} /> : null}
        {mode === "directional" ? (
          <div className="flex gap-2">
            <Button size="sm" variant={axis === "horizontal" ? "primary" : "secondary"} onClick={() => setAxis("horizontal")}>Horizontal</Button>
            <Button size="sm" variant={axis === "vertical" ? "primary" : "secondary"} onClick={() => setAxis("vertical")}>Vertical</Button>
          </div>
        ) : null}
        <p className="text-sm leading-6 text-muted md:col-span-2">
          Photos stay in the browser. Clearing the phase while keeping magnitudes usually destroys a picture, which is the point of the phase experiment.
        </p>
      </section>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure className="panel p-3">
      <figcaption className="mb-2 text-sm font-medium">{title}</figcaption>
      {children}
    </figure>
  );
}
