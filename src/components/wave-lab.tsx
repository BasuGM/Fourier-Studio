"use client";

import { Copy, Plus, Trash2, Volume2, VolumeX } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { fft } from "@/engine/dft";
import {
  addNoise,
  defaultWave,
  mixOscillators,
  pulse,
  rectifiedSine,
  sampleWave,
  sawSeries,
  sawtooth,
  sine,
  square,
  squareSeries,
  triangle,
  triangleSeries,
  type Oscillator,
} from "@/engine/signals";
import { playTones, stopAudio } from "@/lib/audio";
import { loadJson, saveJson, STORAGE_KEYS } from "@/lib/storage";
import { waveSchema } from "@/schema/studio";
import { Button } from "./ui/button";
import { SliderField } from "./ui/slider-field";

const targets = ["sine", "cosine", "square", "triangle", "sawtooth", "pulse", "rectified", "noise", "custom"] as const;

function targetValue(kind: (typeof targets)[number], t: number, harmonics: number) {
  if (kind === "sine") return sine(t);
  if (kind === "cosine") return Math.cos(2 * Math.PI * t);
  if (kind === "square") return square(t);
  if (kind === "triangle") return triangle(t);
  if (kind === "sawtooth") return sawtooth(t);
  if (kind === "pulse") return pulse(t, { ...defaultWave, duty: 0.25 });
  if (kind === "rectified") return rectifiedSine(t);
  if (kind === "noise") return sine(t) + 0;
  return squareSeries(t, harmonics);
}

export function WaveLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [target, setTarget] = useState<(typeof targets)[number]>("square");
  const [harmonics, setHarmonics] = useState(6);
  const [noise, setNoise] = useState(0.15);
  const [fundamental, setFundamental] = useState(220);
  const [volume, setVolume] = useState(0.2);
  const [listening, setListening] = useState(false);
  const [oscillators, setOscillators] = useState<Oscillator[]>([
    { id: "a", amplitude: 1, frequency: 1, phase: 0, muted: false },
    { id: "b", amplitude: 0.33, frequency: 3, phase: 0, muted: false },
    { id: "c", amplitude: 0.2, frequency: 5, phase: 0, muted: false },
  ]);

  useEffect(() => {
    const saved = loadJson(STORAGE_KEYS.waves, waveSchema);
    if (!saved) return;
    /* eslint-disable react-hooks/set-state-in-effect -- restore the last wave setup after mount */
    if (targets.includes(saved.target as (typeof targets)[number])) {
      setTarget(saved.target as (typeof targets)[number]);
    }
    setHarmonics(saved.harmonics);
    setOscillators(saved.oscillators);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    saveJson(STORAGE_KEYS.waves, { version: 1, target, harmonics, oscillators });
  }, [target, harmonics, oscillators]);

  useEffect(() => () => stopAudio(), []);

  const built = useMemo(() => {
    const count = 256;
    const ideal = sampleWave((t) => {
      if (target === "square") return squareSeries(t, harmonics);
      if (target === "triangle") return triangleSeries(t, harmonics);
      if (target === "sawtooth") return sawSeries(t, harmonics);
      if (target === "custom") return mixOscillators(oscillators, t);
      return targetValue(target, t, harmonics);
    }, count);
    const noisy = target === "noise" ? addNoise(sampleWave((t) => sine(t), count), noise, 7) : ideal;
    const spectrum = fft(noisy.map((value) => ({ re: value, im: 0 })))
      .slice(0, 24)
      .map((bin) => Math.hypot(bin.re, bin.im));
    return { wave: noisy, spectrum };
  }, [target, harmonics, oscillators, noise]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    ctx.beginPath();
    built.wave.forEach((value, index) => {
      const x = (index / (built.wave.length - 1)) * width;
      const y = height / 2 - value * height * 0.28;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "#f97360";
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [built]);

  const maxBin = Math.max(...built.spectrum, 0.001);

  async function listen(partial = false) {
    const tones = (target === "custom" ? oscillators : seriesTones(target, harmonics))
      .filter((tone) => !("muted" in tone) || !tone.muted)
      .map((tone) => ({
        frequency: tone.frequency,
        amplitude: partial ? tone.amplitude : tone.amplitude,
        phase: tone.phase,
      }));
    await playTones(tones, fundamental, volume);
    setListening(true);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="panel p-4">
        <canvas ref={canvasRef} width={720} height={280} className="h-64 w-full rounded-2xl bg-[#f8fafc]" aria-label="Combined waveform" />
        <div className="mt-4 flex h-28 items-end gap-1" aria-label="Amplitude spectrum">
          {built.spectrum.map((bin, index) => (
            <div key={index} className="flex flex-1 flex-col items-center gap-1">
              <div className="w-full rounded-t bg-purple" style={{ height: `${Math.round((bin / maxBin) * 90)}px` }} />
              <span className="font-mono text-[10px] text-muted">{index}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm leading-6 text-muted">
          The coral line is the sum. Each purple bar is one frequency. Nothing plays until you press listen.
        </p>
      </section>
      <aside className="panel grid gap-4 p-4">
        <label className="grid gap-1 text-sm">
          Target
          <select value={target} onChange={(event) => setTarget(event.target.value as (typeof targets)[number])} className="h-10 rounded-xl border border-line px-3">
            {targets.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <SliderField label="Harmonics in the sum" min={1} max={24} step={1} value={harmonics} onChange={setHarmonics} />
        {target === "noise" ? <SliderField label="Noise" min={0} max={1} step={0.01} value={noise} display={noise.toFixed(2)} onChange={setNoise} /> : null}
        <div className="grid gap-3">
          {oscillators.map((osc, index) => (
            <div key={osc.id} className="rounded-2xl border border-line p-3">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-medium">Oscillator {index + 1}</span>
                <span className="flex gap-1">
                  <button type="button" aria-label="Duplicate oscillator" onClick={() => setOscillators((list) => [...list, { ...osc, id: crypto.randomUUID() }])}><Copy size={14} /></button>
                  <button type="button" aria-label="Remove oscillator" onClick={() => setOscillators((list) => list.filter((item) => item.id !== osc.id))}><Trash2 size={14} /></button>
                </span>
              </div>
              <SliderField label="Amplitude" min={0} max={1} step={0.01} value={osc.amplitude} display={osc.amplitude.toFixed(2)} onChange={(amplitude) => update(osc.id, { amplitude })} />
              <SliderField label="Frequency" min={1} max={12} step={1} value={osc.frequency} onChange={(frequency) => update(osc.id, { frequency })} />
              <SliderField label="Phase" min={0} max={Math.PI * 2} step={0.05} value={osc.phase} display={osc.phase.toFixed(2)} onChange={(phase) => update(osc.id, { phase })} />
              <button type="button" className="mt-2 text-xs text-blue" onClick={() => update(osc.id, { muted: !osc.muted })}>{osc.muted ? "Unmute" : "Mute"}</button>
            </div>
          ))}
          <Button size="sm" variant="secondary" onClick={() => setOscillators((list) => [...list, { id: crypto.randomUUID(), amplitude: 0.2, frequency: list.length + 1, phase: 0, muted: false }])}>
            <Plus size={14} /> Add oscillator
          </Button>
        </div>
        <SliderField label="Fundamental" min={80} max={440} step={1} value={fundamental} display={`${fundamental} Hz`} onChange={setFundamental} />
        <SliderField label="Volume" min={0} max={0.4} step={0.01} value={volume} display={volume.toFixed(2)} onChange={setVolume} />
        <div className="flex gap-2">
          <Button size="sm" onClick={() => void listen(false)}><Volume2 size={14} /> Listen</Button>
          <Button size="sm" variant="secondary" onClick={() => { stopAudio(); setListening(false); }}><VolumeX size={14} /> Stop</Button>
        </div>
        {listening ? <p className="text-xs text-muted">Audio is on because you started it.</p> : null}
      </aside>
    </div>
  );

  function update(id: string, partial: Partial<Oscillator>) {
    setOscillators((list) => list.map((item) => (item.id === id ? { ...item, ...partial } : item)));
    if (target !== "custom") setTarget("custom");
  }
}

function seriesTones(target: string, harmonics: number): Oscillator[] {
  if (target === "sine" || target === "cosine" || target === "noise") {
    return [{ id: "f", amplitude: 0.8, frequency: 1, phase: target === "cosine" ? Math.PI / 2 : 0, muted: false }];
  }
  const tones: Oscillator[] = [];
  if (target === "triangle") {
    for (let i = 0, k = 1; i < harmonics; i++, k += 2) {
      tones.push({ id: String(k), amplitude: 0.6 / (k * k), frequency: k, phase: i % 2 ? Math.PI : 0, muted: false });
    }
    return tones;
  }
  const oddOnly = target === "square";
  for (let k = 1; k <= (oddOnly ? harmonics * 2 : harmonics); k++) {
    if (oddOnly && k % 2 === 0) continue;
    tones.push({ id: String(k), amplitude: 0.7 / k, frequency: k, phase: 0, muted: false });
  }
  return tones;
}
