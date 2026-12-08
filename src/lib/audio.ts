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
