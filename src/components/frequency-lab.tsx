"use client";

import { useMemo, useState } from "react";
import { fft, ifft } from "@/engine/dft";
import { signedFrequency } from "@/engine/epicycles";
import { removeFrequencies } from "@/engine/filter";
import { addNoise, sampleWave, sine } from "@/engine/signals";
import { applyWindow, type WindowName } from "@/engine/window";
import { wavePoints } from "@/lib/plot";
import { Button } from "./ui/button";
import { SliderField } from "./ui/slider-field";

const presets = [
  { id: "hidden", label: "Hidden tones" },
  { id: "denoise", label: "Remove noise" },
  { id: "strong", label: "Strongest only" },
  { id: "phase", label: "Phase swap" },
  { id: "leak", label: "Window length" },
  { id: "alias", label: "Aliasing" },
] as const;

export function FrequencyLab() {
  const [preset, setPreset] = useState<(typeof presets)[number]["id"]>("hidden");
  const [noise, setNoise] = useState(0.8);
  const [kept, setKept] = useState(4);
  const [length, setLength] = useState(128);
  const [sampleRate, setSampleRate] = useState(32);
  const [tone, setTone] = useState(3);
  const [removed, setRemoved] = useState<number[]>([]);
  const [zeroPhase, setZeroPhase] = useState(false);
  const [windowName, setWindowName] = useState<WindowName>("rectangular");

  const count = preset === "leak" ? length : 128;
  const result = useMemo(() => {
    const clean = sampleWave((t) => sine(t, { amplitude: 1, frequency: 3, phase: 0, offset: 0, duty: 0.5 }) + 0.7 * sine(t, { amplitude: 1, frequency: 8, phase: 0.4, offset: 0, duty: 0.5 }), count);
    let values = preset === "alias"
      ? Array.from({ length: sampleRate }, (_, i) => Math.sin((2 * Math.PI * tone * i) / sampleRate))
      : preset === "hidden" || preset === "denoise"
        ? addNoise(clean, noise, 11)
        : clean;
    if (preset === "leak") values = applyWindow(values, windowName);
    let bins = fft(values.map((value) => ({ re: value, im: 0 })));
    if (preset === "denoise") {
      bins = bins.map((bin, index) => (Math.abs(signedFrequency(index, bins.length)) > 12 ? { re: 0, im: 0 } : bin));
    }
    if (preset === "strong") {
      const order = bins.map((bin, index) => ({ index, mag: Math.hypot(bin.re, bin.im) })).sort((a, b) => b.mag - a.mag);
      const allow = new Set(order.slice(0, kept).map((item) => item.index));
      bins = bins.map((bin, index) => (allow.has(index) ? bin : { re: 0, im: 0 }));
    }
    if (zeroPhase || preset === "phase") {
      bins = bins.map((bin) => (preset === "phase" && !zeroPhase ? { re: Math.hypot(bin.re, bin.im), im: 0 } : zeroPhase ? { re: Math.hypot(bin.re, bin.im), im: 0 } : bin));
    }
    bins = removeFrequencies(bins, removed);
    const rebuilt = ifft(bins).map((bin) => bin.re);
    const spectrum = bins.slice(0, Math.min(32, Math.floor(bins.length / 2))).map((bin, index) => ({
      index,
      mag: Math.hypot(bin.re, bin.im),
    }));
    return { values, rebuilt, spectrum };
  }, [preset, noise, kept, count, sampleRate, tone, removed, zeroPhase, windowName]);

  const nyquist = sampleRate / 2;
  const max = Math.max(...result.spectrum.map((bin) => bin.mag), 0.001);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {presets.map((item) => (
          <Button key={item.id} size="sm" variant={preset === item.id ? "primary" : "secondary"} onClick={() => { setPreset(item.id); setRemoved([]); }}>
            {item.label}
          </Button>
        ))}
      </div>
      <section className="panel p-4">
        <WaveRow label="Time" values={result.values} color="#3b82f6" />
        <WaveRow label="Rebuilt" values={result.rebuilt} color="#f97360" />
        <div className="mt-4 flex h-32 items-end gap-1">
          {result.spectrum.map((bin) => (
            <button
              key={bin.index}
              type="button"
              aria-label={`Frequency ${bin.index}, ${removed.includes(bin.index) ? "removed" : "kept"}`}
              onClick={() => setRemoved((list) => (list.includes(bin.index) ? list.filter((item) => item !== bin.index) : [...list, bin.index]))}
              className="flex flex-1 flex-col items-center gap-1"
            >
              <span className="w-full rounded-t" style={{ height: `${Math.round((bin.mag / max) * 96)}px`, background: removed.includes(bin.index) ? "#e2e8f0" : "#8b5cf6" }} />
              <span className="font-mono text-[10px] text-muted">{bin.index}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm leading-6 text-muted">Click a bar to remove that frequency, then compare the blue original with the coral rebuild.</p>
      </section>
      <aside className="panel grid gap-4 p-4 md:grid-cols-2">
        {preset === "hidden" || preset === "denoise" ? <SliderField label="Noise" min={0} max={1.5} step={0.01} value={noise} display={noise.toFixed(2)} onChange={setNoise} /> : null}
        {preset === "strong" ? <SliderField label="Strongest bins" min={1} max={16} step={1} value={kept} onChange={setKept} hint="Each real tone uses two bins, one for each direction of spin." /> : null}
        {preset === "leak" ? (
          <>
            <SliderField label="Record length" min={32} max={256} step={32} value={length} onChange={setLength} hint="A tone that does not fit the window leaks into neighboring bars." />
            <label className="grid gap-1 text-sm">
              Window
              <select value={windowName} onChange={(event) => setWindowName(event.target.value as WindowName)} className="h-10 rounded-xl border border-line px-3">
                <option value="rectangular">Rectangular</option>
                <option value="hann">Hann</option>
                <option value="hamming">Hamming</option>
              </select>
            </label>
          </>
        ) : null}
        {preset === "alias" ? (
          <>
            <SliderField label="Samples per second" min={8} max={64} step={1} value={sampleRate} onChange={setSampleRate} />
            <SliderField label="Tone frequency" min={1} max={40} step={1} value={tone} display={`${tone} Hz`} onChange={setTone} hint={`Nyquist is ${nyquist} Hz. Above that, the samples pretend the tone is slower.`} />
          </>
        ) : null}
        <Button size="sm" variant={zeroPhase ? "primary" : "secondary"} onClick={() => setZeroPhase((value) => !value)}>
          {zeroPhase ? "Phase cleared" : "Clear phase"}
        </Button>
      </aside>
    </div>
  );
}

function WaveRow({ values, color, label }: { values: number[]; color: string; label: string }) {
  const width = 640;
  const height = 90;
  return (
    <div className="mb-2">
      <p className="text-xs text-muted">{label}</p>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-20 w-full" role="img" aria-label={label}>
        <polyline fill="none" stroke={color} strokeWidth="2" points={wavePoints(values, width, height)} />
      </svg>
    </div>
  );
}
