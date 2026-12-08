type Tone = { frequency: number; amplitude: number; phase: number };

let context: AudioContext | null = null;
let active: AudioNode[] = [];

export function stopAudio() {
  for (const node of active) {
    if ("stop" in node && typeof node.stop === "function") node.stop();
    node.disconnect();
  }
  active = [];
}

/** Loop one cycle of samples so the sound matches the drawn wave. */
export async function playSamples(samples: number[], fundamental: number, volume: number) {
  stopAudio();
  if (samples.length < 2) return;
  const AudioCtx = window.AudioContext;
  if (!context) context = new AudioCtx();
  await context.resume();
  const rate = context.sampleRate;
  const period = Math.max(2, Math.round(rate / Math.max(20, fundamental)));
  const buffer = context.createBuffer(1, period, rate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < period; i++) {
    const index = (i / period) * (samples.length - 1);
    const lo = Math.floor(index);
    const hi = Math.min(samples.length - 1, lo + 1);
    const frac = index - lo;
    data[i] = samples[lo] * (1 - frac) + samples[hi] * frac;
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const master = context.createGain();
  master.gain.value = Math.min(0.4, Math.max(0, volume));
  source.connect(master);
  master.connect(context.destination);
  source.start();
  active = [master, source];
}

export async function playTones(tones: Tone[], fundamental: number, volume: number) {
  stopAudio();
  const AudioCtx = window.AudioContext;
  if (!context) context = new AudioCtx();
  await context.resume();
  const master = context.createGain();
  master.gain.value = Math.min(0.4, Math.max(0, volume));
  master.connect(context.destination);
  active = [master];
  for (const tone of tones) {
    if (tone.amplitude <= 0) continue;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = "sine";
    osc.frequency.value = Math.max(20, fundamental * tone.frequency);
    gain.gain.value = Math.min(0.8, tone.amplitude);
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    active.push(osc, gain);
  }
}
