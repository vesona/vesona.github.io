// Quiet sound effects for the desktop, made in code so there is nothing to download. The recipes are cut down from
// Veyra Labs (web/src/places/madeSounds.js): a light switch, a drawer and keys. Music is separate and stays off.

const KEY = 'vylera-effects';
export let muted = false;
try { muted = localStorage.getItem(KEY) === 'off'; } catch {}

export function setMuted(off: boolean) {
  muted = off;
  try { localStorage.setItem(KEY, off ? 'off' : 'on'); } catch {}
}

let ctx: AudioContext | undefined;
let noise: AudioBuffer;
let out: GainNode;

/** Call from a click or a key press: a browser only lets sound start from one. */
export function wake() {
  if (muted) return;
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.35;
    out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
}

const near = (value: number, spread: number) => value + (Math.random() * 2 - 1) * spread;

/** A level that rises to `peak` and dies away. */
function envelope(at: number, peak: number, attack: number, length: number) {
  const gain = ctx!.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  gain.connect(out);
  return gain;
}

/** Filtered noise: a click when short, a slide when it is longer and its pitch moves. */
function rush(at: number, from: number, to: number, q: number, peak: number, attack: number, length: number) {
  const source = ctx!.createBufferSource();
  const filter = ctx!.createBiquadFilter();
  source.buffer = noise;
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.linearRampToValueAtTime(to, at + length);
  source.connect(filter).connect(envelope(at, peak, attack, length));
  source.start(at, Math.random() * 0.4, length + 0.02);
}

/** The low body under a click. */
function knock(at: number, from: number, to: number, peak: number, length: number) {
  const tone = ctx!.createOscillator();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(from, at);
  tone.frequency.exponentialRampToValueAtTime(to, at + length);
  tone.connect(envelope(at, peak, 0.002, length));
  tone.start(at);
  tone.stop(at + length + 0.02);
}

const click = (at: number) => {
  rush(at, near(2950, 200), 2900, 3.8, 0.45, 0.003, 0.02);
  knock(at, 240, 110, 0.24, 0.035);
};

const sounds = {
  in: (at: number) => { click(at); rush(at + 0.05, 420, 1500, 1.4, 0.3, 0.25, 0.6); knock(at + 0.6, 180, 95, 0.2, 0.12); },
  out: (at: number) => { click(at); rush(at + 0.05, 1500, 420, 1.4, 0.3, 0.1, 0.5); knock(at + 0.5, 150, 75, 0.22, 0.12); },
  open: (at: number) => { rush(at, 900, 1900, 1.4, 0.22, 0.03, 0.16); knock(at, 200, 130, 0.14, 0.05); },
  close: (at: number) => { rush(at, 1500, 600, 1.4, 0.2, 0.01, 0.12); knock(at + 0.07, 120, 60, 0.3, 0.1); },
  key: (at: number) => { rush(at, near(1650, 350), 1500, 2.2, near(0.3, 0.08), 0.002, 0.025); knock(at, near(190, 30), 95, 0.1, 0.03); },
};

export function play(name: keyof typeof sounds) {
  if (muted) return;
  wake();
  if (ctx) sounds[name](ctx.currentTime + 0.01);
}
