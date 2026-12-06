import { getAudio, getAudioNodes } from "./audio";
import { getSoundVolume, noteHeard } from "./soundVolumes";

/*
  Recorded sounds (Jamie, 2026-12-01: the first ones not made in code, from freesound.org by riippumattog, Creative
  Commons 0 (public domain): credited anyway, in README.md and the credits). Played through the sound effects' bus, so the monitor's
  volume, the sound effects' switch and each scene's volume (Sound (dev) panel, as "sfx:<id>") all apply.
  The files are in public/sounds/, so the game's loader fetches them as the monitor boots (assetManifest).
*/
export const SAMPLES = {
  // riippumattog, "Cartoon Scream 3": https://freesound.org/people/riippumattog/sounds/823503/
  "vat-scream": "/sounds/vat-scream.wav",
  // riippumattog, "Short Wow": https://freesound.org/people/riippumattog/sounds/848609/
  "lab-tech-wow-short": "/sounds/lab-tech-wow-short.wav",
  // riippumattog, "Longer Wow": https://freesound.org/people/riippumattog/sounds/848610/
  "lab-tech-wow-long": "/sounds/lab-tech-wow-long.wav",
  /*
    Playtest 46 (Jamie, 2026-12-01), each trimmed from the original by Claude (scratchpad cut.py: mono, 32 kHz, short fades,
    the loud part levelled):
  */
  // Mastersoundboy2005, "High Pitch Godzilla Roaring Sound Effect": https://freesound.org/people/Mastersoundboy2005/sounds/745198/
  "kaiju-roar-1": "/sounds/kaiju-roar-1.wav",
  "kaiju-roar-2": "/sounds/kaiju-roar-2.wav",
  // JSilverSound, "Monster Roars, Snarls, Grunts, Breaths": https://freesound.org/people/JSilverSound/sounds/620563/
  "kaiju-roar-3": "/sounds/kaiju-roar-3.wav",
  "kaiju-roar-4": "/sounds/kaiju-roar-4.wav",
  "kaiju-roar-5": "/sounds/kaiju-roar-5.wav",
  "kaiju-roar-6": "/sounds/kaiju-roar-6.wav",
  "kaiju-roar-7": "/sounds/kaiju-roar-7.wav",
  // Sea Fury, "Monster 2": https://freesound.org/people/Sea%20Fury/sounds/48673/
  "kaiju-roar-8": "/sounds/kaiju-roar-8.wav",
  // magnuswaker, "Gut Rip L to R": https://freesound.org/people/magnuswaker/sounds/522169/ (three crops of it)
  "kaiju-death-1": "/sounds/kaiju-death-1.wav",
  "kaiju-death-2": "/sounds/kaiju-death-2.wav",
  "kaiju-death-3": "/sounds/kaiju-death-3.wav",
  // peridactyloptrix, "Scream Female x2": https://freesound.org/people/peridactyloptrix/sounds/208893/ (split in two)
  "ghost-scream-1": "/sounds/ghost-scream-1.wav",
  "ghost-scream-2": "/sounds/ghost-scream-2.wav",
  // AlbertTrepat, "Female Scared Scream": https://freesound.org/people/AlbertTrepat/sounds/222531/
  "aquarium-scream": "/sounds/aquarium-scream.wav",
  /*
    newlocknew, "UIAlert_Glassy Tonal Alert Signal 1": https://freesound.org/people/newlocknew/sounds/808524/ (Jamie,
    playtest 47: the radio call's alarm). Punched up by Claude (scratchpad alert.py): two of its beeps in a 2.2 s loop, the
    second an octave up with a glint over it, a fuller low under the first, a little drive; each beep's loudest on the
    siren light's flash (its turn is 1.1 s: PlayWindow's SIREN_SECONDS).
  */
  "radio-alert": "/sounds/radio-alert.wav"
};

/*
  A sound (sfx.js's id) played from recordings instead of made in code: one of its clips at random (or 'take', counted
  from 0), whatever style it's set to. Until they're loaded, the made sound plays.
*/
export const RECORDED = {
  "kaiju-roar": ["kaiju-roar-1", "kaiju-roar-2", "kaiju-roar-3", "kaiju-roar-4", "kaiju-roar-5", "kaiju-roar-6", "kaiju-roar-7", "kaiju-roar-8"],
  "kaiju-death": ["kaiju-death-1", "kaiju-death-2", "kaiju-death-3"],
  "rooftop-scream": ["ghost-scream-1", "ghost-scream-2"],
  "stop-scream": ["aquarium-scream"],
  "radio-alert": ["radio-alert"]
};

/*
  The Kaiju siren's "ah-woo-gah" (Jamie, 2026-12-04: "for kaiju siren: can you make an 'ah-woo-gah, ah-woo-gah' like
  siren?"), made in code as a recording would be: a klaxon's buzzing reed (a sawtooth driven hard), its horn's resonance,
  its diaphragm's rattle; each call a short "ah", the pitch sweeping up through "woo", dropping on "gah". Two calls a
  loop of 2.2 s, one on each of the siren light's flashes (1.1 s: PlayWindow's SIREN_SECONDS), like the alert it can
  replace. 'horn': an old car's; 'dive': lower and longer, a submarine's dive alarm, in a steel room.
*/
const SIREN_LOOP_SECONDS = 2.2;
const makeBiquad = (type, f, q, rate) => {
  const w = (2 * Math.PI * f) / rate;
  const alpha = Math.sin(w) / (2 * q);
  const cos = Math.cos(w);
  const [b0, b1, b2] = type == "bandpass" ? [alpha, 0, -alpha] : [(1 - cos) / 2, 1 - cos, (1 - cos) / 2];
  const a0 = 1 + alpha;
  const a1 = -2 * cos;
  const a2 = 1 - alpha;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return x => {
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  };
};
const makeAhWooGah = (ctx, { base, ah, woo, gah, horn, drive, rattle, room }) => {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * SIREN_LOOP_SECONDS);
  const buffer = ctx.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0);
  const call = ah + woo + gah;
  [0, SIREN_LOOP_SECONDS / 2].forEach(offset => {
    const bell = makeBiquad("bandpass", horn, 1.4, rate);
    const top = makeBiquad("lowpass", 3400, 0.7, rate);
    let phase = 0;
    for (let k = 0; k < rate * (call + 0.08); k++) {
      const t = k / rate;
      // the pitch: "ah" steady, "woo" sweeping up an octave, "gah" dropping back a little
      const f = t < ah ? base : t < ah + woo ? base * Math.pow(2, (t - ah) / woo) : base * 2 * Math.pow(0.8, (t - ah - woo) / gah);
      phase = (phase + f / rate) % 1;
      const reed = Math.tanh(drive * (2 * phase - 1));
      // the level: in fast, a catch before "gah", out
      const env = Math.min(1, t / 0.015) * (t > call ? Math.max(0, 1 - (t - call) / 0.08) : 1) * (Math.abs(t - ah - woo) < 0.025 ? 0.55 : 1);
      const buzz = 1 + rattle * Math.sin(2 * Math.PI * 34 * t);
      const at = Math.floor(offset * rate) + k;
      if (at < length) data[at] += top(bell(reed) * 3 + reed * 0.25) * env * buzz;
    }
  });
  // (the dive alarm's steel room: two echoes)
  if (room) for (let k = length - 1; k >= 0; k--) [[0.09, 0.32], [0.17, 0.16]].forEach(([lag, gain]) => { const from = k - Math.floor(lag * rate); if (from >= 0) data[k] += data[from] * gain; });
  let peak = 0;
  for (let k = 0; k < length; k++) peak = Math.max(peak, Math.abs(data[k]));
  // (about as loud as the glassy alert it replaces: measured, 2026-12-04)
  for (let k = 0; k < length; k++) data[k] *= 0.95 / peak;
  return buffer;
};
/*
  The Kaiju's death as crackling fire (Jamie, 2026-12-04, its /sounds note: "can you make it like crackling fire. do
  several attempts and let me choose"), made in code: a flame's roar (noise, darkened, swaying), crackles (tiny bursts
  of noise, a few milliseconds each, at random, thick then thinning) and snaps (bigger, with a wooden tick in them); some
  with a thump and a whoosh, a recorded roar sinking under it, or the old gut rip before it. The same each time (seeded).
*/
const makeRandom = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/*
  (Jamie, 2026-12-04, on fires 3 and 5: "both have drips… the kaiju exploding outward from his own internal fire… short
  and… not grating… the player will listen to it over and over again (30 times at most per match)") 'soft': the
  crackles darkened and rounder, the snaps without their pitched tick (a fading tone is a drip), the top rolled off;
  'swell': a rumble rising inside before it bursts (seconds); 'beforeSeconds': only that much of the recording first
*/
const makeFire = (ctx, { seconds, seed, flame, crackles, snaps, fade, level = -19, thump = 0, whoosh = 0, under = undefined, underRate = [1, 1], underGain = 0, before = undefined, soft = false, swell = 0, beforeSeconds = 0 }) => {
  const rate = ctx.sampleRate;
  const beforeLength = before ? (beforeSeconds || before.duration) : 0;
  const lead = before ? beforeLength * 0.85 : 0;
  const length = Math.floor(rate * (seconds + lead));
  const buffer = ctx.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0);
  const random = makeRandom(seed);
  // (the old recording first: the gut rip, the fire catching as it ends)
  if (before) {
    const from = before.getChannelData(0);
    const step = before.sampleRate / rate;
    const span = Math.min(length, beforeLength * rate);
    for (let k = 0; k < span; k++) data[k] += (from[Math.floor(k * step)] || 0) * Math.min(1, (span - k) / (0.12 * rate));
  }
  const start = Math.floor((lead + swell) * rate);
  const life = t => Math.exp(-t / fade);
  // a rumble rising inside it, before the burst
  if (swell) {
    let rumble = 0;
    const from = Math.floor(lead * rate);
    for (let k = 0; k < swell * rate; k++) {
      const t = k / rate;
      rumble += ((random() * 2 - 1) - rumble) * 0.015;
      data[from + k] += (rumble * 1.6 + Math.sin(2 * Math.PI * (40 + 30 * t / swell) * t) * 0.3) * Math.pow(t / swell, 2);
    }
  }
  let low = 0, wind = 0;
  for (let k = 0; k < length - start; k++) {
    const t = k / rate;
    const n = random() * 2 - 1;
    // the flame's roar: dark, swaying
    low += (n - low) * 0.06;
    const sway = 1 + 0.35 * Math.sin(2 * Math.PI * 0.8 * t + 1) + 0.25 * Math.sin(2 * Math.PI * 1.9 * t);
    let v = low * flame * sway * life(t) * Math.min(1, t / 0.08);
    // a whoosh: the flame catching, opening up
    if (whoosh) {
      wind += (n - wind) * (0.02 + 0.25 * Math.exp(-t / 0.35));
      v += wind * whoosh * Math.min(1, t / 0.12) * Math.exp(-t / 0.6);
    }
    // a thump as it goes up
    if (thump && t < 0.5) v += Math.sin(2 * Math.PI * (55 - 20 * t) * t) * thump * Math.exp(-t / 0.12);
    data[start + k] += v;
  }
  // crackles and snaps, thick at first, thinning as it burns down
  const addBurst = (at, amp, tau, tick) => {
    const from = start + Math.floor(at * rate);
    let last = 0;
    let dark = 0;
    const freq = 700 + random() * 1300;
    for (let k = 0; k < tau * 6 * rate && from + k < length; k++) {
      const n = random() * 2 - 1;
      const hp = n - last;
      last = n;
      dark += (n - dark) * 0.35;
      const decay = Math.exp(-k / (tau * rate));
      // (soft: a rounder, darker crackle and no tone in it: no drips)
      data[from + k] += (soft ? dark * 0.9 : hp * 0.6 + (tick ? Math.sin(2 * Math.PI * freq * k / rate) * 0.8 : 0)) * amp * decay;
    }
  };
  for (let t = 0; t < seconds; ) {
    const density = crackles * (0.3 + life(t));
    t += -Math.log(1 - random()) / density;
    if (t < seconds) addBurst(t, (0.15 + random() * 0.6) * (0.4 + life(t)), 0.0008 + random() * 0.0025, false);
  }
  for (let t = 0; t < seconds; ) {
    t += -Math.log(1 - random()) / (snaps * (0.2 + life(t)));
    if (t < seconds) addBurst(t, (0.5 + random() * 0.7) * (0.3 + life(t)), 0.004 + random() * 0.008, true);
  }
  // a roar sinking under it (slowed as it goes: the last breath)
  if (under) {
    const from = under.getChannelData(0);
    let pos = 0;
    for (let k = 0; k < length - start; k++) {
      const t = k / rate;
      const speed = (underRate[0] + (underRate[1] - underRate[0]) * Math.min(1, t / seconds)) * (under.sampleRate / rate);
      pos += speed;
      if (pos >= from.length - 1) break;
      const i = Math.floor(pos);
      data[start + k] += (from[i] + (from[i + 1] - from[i]) * (pos - i)) * underGain * Math.exp(-t / (seconds * 0.5));
    }
  }
  // (soft: the top rolled off, nothing sharp to tire of)
  if (soft) {
    let smooth = 0;
    for (let k = 0; k < length; k++) { smooth += (data[k] - smooth) * 0.45; data[k] = smooth; }
  }
  // the end faded; its loudest half-second at 'level' dB, as loud as the recorded deaths (about -19: measured,
  // 2026-12-04); the crackles' sharpest peaks rounded off
  for (let k = 0; k < length; k++) {
    const left = (length - k) / rate;
    const tail = Math.min(0.4, seconds * 0.3);
    if (left < tail) data[k] *= left / tail;
  }
  let loudest = 0;
  const window = Math.floor(rate * 0.5);
  for (let from = 0; from + window <= length; from += Math.floor(window / 2)) {
    let energy = 0;
    for (let k = from; k < from + window; k++) energy += data[k] * data[k];
    loudest = Math.max(loudest, energy / window);
  }
  const scale = Math.pow(10, level / 20) / Math.sqrt(loudest || 1);
  for (let k = 0; k < length; k++) data[k] = Math.tanh(data[k] * scale);
  return buffer;
};
/*
  Kate's dunk scream (Jamie, 2026-12-04: "can we try modulating the pitch so that the scream sounds more feminine?"): the
  recording sped up (as it was, x1.25) raises the voice's whole character with its pitch, a chipmunk's. These raise the
  pitch alone, keeping its length and the voice's body (pitch-synchronous overlap-add: each cycle of the voice cut out
  and laid down closer together); 'rate' then brightens it a little, as a tape would.
*/
/*
  (made in slices, a few milliseconds each, letting the page draw between: made all at once as the vat opened, it held a
  phone's page still for over a second. Jamie, mobile playtest 4, M54. The same sound)
*/
const SLICE_MS = 8;
const shiftPitch = async (ctx, from, { ratio, rate = 1 }) => {
  const sr = from.sampleRate;
  const x = from.getChannelData(0);
  const n = x.length;
  // each 5 ms, the voice's period by autocorrelation (80 Hz to 1 kHz), found on a copy at a quarter of the rate; unvoiced:
  // a 6 ms grain
  const D = 4;
  const small = new Float32Array(Math.floor(n / D));
  for (let k = 0; k < small.length; k++) small[k] = (x[k * D] + x[k * D + 1] + x[k * D + 2] + x[k * D + 3]) / 4;
  const hop = Math.floor(sr * 0.005), win = Math.floor((sr * 0.03) / D);
  const minLag = Math.floor(sr / 1000 / D), maxLag = Math.floor(sr / 80 / D);
  const periods = [];
  let sliceFrom = performance.now();
  for (let at = 0; at < n; at += hop) {
    if (performance.now() - sliceFrom > SLICE_MS) {
      await new Promise(resolve => setTimeout(resolve, 0));
      sliceFrom = performance.now();
    }
    const a = Math.floor(at / D);
    let best = 0, bestLag = 0, energy = 0;
    for (let k = a; k < Math.min(small.length, a + win); k++) energy += small[k] * small[k];
    for (let lag = minLag; lag <= maxLag; lag++) {
      let sum = 0;
      for (let k = a; k < Math.min(small.length - lag, a + win); k++) sum += small[k] * small[k + lag];
      if (sum > best) { best = sum; bestLag = lag; }
    }
    periods.push({ lag: bestLag * D, isVoiced: energy > 0 && best / energy > 0.4 });
  }
  const getPeriod = t => periods[Math.min(periods.length - 1, Math.floor(t / hop))];
  // the recording's cycle marks, one period apart
  const getP = t => { const { lag, isVoiced } = getPeriod(t); return { P: isVoiced && lag ? lag : Math.floor(sr * 0.006), isVoiced }; };
  const marks = [];
  for (let m = 0; m < n; m += getP(m).P) marks.push(m);
  // laid down again: at each new mark (closer together where it's voiced), the grain round the recording's nearest mark
  const out = new Float32Array(n);
  let near = 0;
  for (let s = 0; s < n; ) {
    while (near + 1 < marks.length && Math.abs(marks[near + 1] - s) <= Math.abs(marks[near] - s)) near++;
    const m = marks[near];
    const { P, isVoiced } = getP(m);
    for (let k = -P; k < P; k++) {
      const to = s + k, from = m + k;
      if (to < 0 || to >= n || from < 0 || from >= n) continue;
      out[to] += x[from] * (0.5 + 0.5 * Math.cos(Math.PI * k / P));
    }
    s += isVoiced ? Math.max(1, Math.round(P / ratio)) : P;
  }
  // (the grains at the closer spacing overlap more: back to the recording's own peak)
  let peakIn = 0, peakOut = 0;
  for (let k = 0; k < n; k++) { peakIn = Math.max(peakIn, Math.abs(x[k])); peakOut = Math.max(peakOut, Math.abs(out[k])); }
  const length = Math.floor(n / rate);
  const buffer = ctx.createBuffer(1, length, sr);
  const data = buffer.getChannelData(0);
  const gain = peakOut ? peakIn / peakOut : 1;
  for (let k = 0; k < length; k++) {
    const pos = k * rate, i = Math.floor(pos), frac = pos - i;
    data[k] = ((out[i] || 0) + ((out[i + 1] || 0) - (out[i] || 0)) * frac) * gain;
  }
  return buffer;
};
// Kate's dunk scream, picked at /sounds ('vat-scream-girl'); the game's until Jamie picks: take 1
export const GIRL_SCREAMS = [
  { id: "vat-scream-girl-0", name: "As it was", source: "the recording sped up x1.25: higher and shorter, a chipmunk's" },
  { id: "vat-scream-girl-1", name: "Take 1", source: "pitch up a fifth (x1.5), the length and the voice kept" },
  { id: "vat-scream-girl-2", name: "Take 2", source: "pitch up a sixth (x1.6), a touch brighter (x1.06)" },
  { id: "vat-scream-girl-3", name: "Take 3", source: "pitch up an octave (x1.9), a touch brighter (x1.1): shrill" },
  { id: "vat-scream-girl-4", name: "Take 4", source: "pitch up a fourth (x1.33), brighter (x1.12): the gentlest" }
];
export const DEFAULT_GIRL_SCREAM = "vat-scream-girl-1";

export const DEATH_FIRES = [
  { id: "kaiju-death-fire-1", name: "Fire 1: bonfire (a big, steady crackling blaze)" },
  { id: "kaiju-death-fire-2", name: "Fire 2: burst into flames (a thump, a whoosh, then crackling)" },
  { id: "kaiju-death-fire-3", name: "Fire 3: embers (sparse snaps and hiss, dying out)" },
  { id: "kaiju-death-fire-4", name: "Fire 4: burning out, its last roar (your roar 5, slowed, under the crackle)" },
  { id: "kaiju-death-fire-5", name: "Fire 5: the gut rip, then fire (the old death 1, a crackling tail)" },
  // (no drips, short, soft: Jamie liked 3 and 5 but for their drips, 2026-12-04)
  { id: "kaiju-death-fire-6", name: "Fire 6: inside-out (a rumble rising in him, the fire bursting out, a short crackle)" },
  { id: "kaiju-death-fire-7", name: "Fire 7: whumpf (a muffled fireball, a few soft crackles)" },
  { id: "kaiju-death-fire-8", name: "Fire 8: embers, short (fire 3, no drips)" },
  { id: "kaiju-death-fire-9", name: "Fire 9: the gut rip into fire, short (fire 5, no drips)" },
  { id: "kaiju-death-fire-10", name: "Fire 10: soft flare (the gentlest: a fwoosh and a few crackles)" }
];
const MADE = {
  "kaiju-death-fire-1": ctx => makeFire(ctx, { seconds: 3, seed: 11, flame: 0.5, crackles: 70, snaps: 6, fade: 1.6 }),
  "kaiju-death-fire-2": ctx => makeFire(ctx, { seconds: 3, seed: 23, flame: 0.4, crackles: 60, snaps: 7, fade: 1.2, thump: 0.9, whoosh: 0.7 }),
  "kaiju-death-fire-3": ctx => makeFire(ctx, { seconds: 3.5, seed: 37, flame: 0.18, crackles: 22, snaps: 4, fade: 1.4, level: -22 }),
  "kaiju-death-fire-4": ctx => loadSample("kaiju-roar-5").then(roar => makeFire(ctx, { seconds: 3.5, seed: 41, flame: 0.35, crackles: 45, snaps: 5, fade: 1.5, under: roar, underRate: [0.85, 0.45], underGain: 1.1 })),
  "kaiju-death-fire-5": ctx => loadSample("kaiju-death-1").then(rip => makeFire(ctx, { seconds: 2.6, seed: 53, flame: 0.3, crackles: 55, snaps: 6, fade: 1.1, before: rip })),
  "vat-scream-girl-0": ctx => loadSample("vat-scream").then(scream => scream && shiftPitch(ctx, scream, { ratio: 1, rate: 1.25 })),
  "vat-scream-girl-1": ctx => loadSample("vat-scream").then(scream => scream && shiftPitch(ctx, scream, { ratio: 1.5 })),
  "vat-scream-girl-2": ctx => loadSample("vat-scream").then(scream => scream && shiftPitch(ctx, scream, { ratio: 1.6, rate: 1.06 })),
  "vat-scream-girl-3": ctx => loadSample("vat-scream").then(scream => scream && shiftPitch(ctx, scream, { ratio: 1.9, rate: 1.1 })),
  "vat-scream-girl-4": ctx => loadSample("vat-scream").then(scream => scream && shiftPitch(ctx, scream, { ratio: 1.33, rate: 1.12 })),
  "kaiju-death-fire-6": ctx => makeFire(ctx, { seconds: 1, seed: 61, flame: 0.35, crackles: 40, snaps: 5, fade: 0.45, thump: 0.6, whoosh: 0.8, swell: 0.25, soft: true }),
  "kaiju-death-fire-7": ctx => makeFire(ctx, { seconds: 1.1, seed: 67, flame: 0.3, crackles: 30, snaps: 4, fade: 0.4, thump: 0.8, whoosh: 0.9, soft: true }),
  "kaiju-death-fire-8": ctx => makeFire(ctx, { seconds: 1.3, seed: 71, flame: 0.2, crackles: 28, snaps: 5, fade: 0.6, level: -21, soft: true }),
  "kaiju-death-fire-9": ctx => loadSample("kaiju-death-1").then(rip => makeFire(ctx, { seconds: 0.8, seed: 73, flame: 0.25, crackles: 40, snaps: 5, fade: 0.4, before: rip, beforeSeconds: 0.5, soft: true })),
  "kaiju-death-fire-10": ctx => makeFire(ctx, { seconds: 0.9, seed: 79, flame: 0.25, crackles: 18, snaps: 2, fade: 0.35, whoosh: 0.7, level: -21, soft: true }),
  "siren-ahwoogah-horn": ctx => makeAhWooGah(ctx, { base: 175, ah: 0.09, woo: 0.36, gah: 0.2, horn: 820, drive: 3.5, rattle: 0.22 }),
  "siren-ahwoogah-dive": ctx => makeAhWooGah(ctx, { base: 118, ah: 0.12, woo: 0.42, gah: 0.26, horn: 560, drive: 2.5, rattle: 0.12, room: true })
};
// the Kaiju siren's choices (/sounds: the radar call's loop); the game's default: the ah-woo-gah horn
export const SIREN_CHOICES = [
  { id: "siren-ahwoogah-horn", name: "Ah-woo-gah: an old car's horn (new)" },
  { id: "siren-ahwoogah-dive", name: "Ah-woo-gah: a submarine's dive alarm (new)" },
  { id: "radio-alert", name: "The glassy alert (playtest 47, was in the game)" }
];
export const DEFAULT_SIREN = "siren-ahwoogah-horn";

// (takes that can be picked at /sounds but aren't among the random ones: the death's fires)
export const PICKABLE = { "kaiju-death": DEATH_FIRES.map(({ id }) => id) };

const decoded = {};
const decoding = {};
// fetched and decoded once (as soon as sound is allowed); 'undefined' until then, or if it can't be
// (or made: MADE's, the ah-woo-gah sirens)
export const loadSample = id => {
  if (decoded[id]) return Promise.resolve(decoded[id]);
  const ctx = getAudio();
  if (ctx && MADE[id]) {
    // (some are made from recordings: they wait for those)
    if (!decoding[id]) decoding[id] = Promise.resolve(MADE[id](ctx)).then(buffer => { if (buffer) decoded[id] = buffer; else delete decoding[id]; return buffer; });
    return decoding[id];
  }
  if (!ctx || !SAMPLES[id]) return Promise.resolve(undefined);
  if (!decoding[id]) {
    decoding[id] = fetch(SAMPLES[id])
      .then(response => response.arrayBuffer())
      .then(data => new Promise((resolve, reject) => ctx.decodeAudioData(data, resolve, reject)))
      .then(buffer => { decoded[id] = buffer; return buffer; }, () => { delete decoding[id]; return undefined; });
  }
  return decoding[id];
};
export const loadSamples = ids => Promise.all(ids.map(loadSample));
// all of them, once sound is allowed (the first sound played asks: so they're in long before a Kaiju comes)
let isPreloading = false;
export const preloadSamples = () => {
  if (isPreloading || !getAudio()) return;
  isPreloading = true;
  // (not Kate's scream's takes: made when the vat or /sounds wants them)
  loadSamples(Object.keys(SAMPLES).concat(Object.keys(MADE).filter(id => !id.startsWith("vat-scream-girl"))));
};
export const getSampleBuffer = id => decoded[id];

/*
  A clip with Jamie's edits from /sounds (2026-12-04: "add the clips to the tool… select one? and maybe we can make edits
  to it?"): { start, length } in seconds (length 0: to its end), 'pitch' in semitones (as a tape: higher is shorter),
  'volume' in dB. Into 'dest'.
*/
export const playClipInto = (sampleId, ctx, dest, edits = {}, rate = 1) => {
  const buffer = decoded[sampleId];
  if (!buffer) return false;
  const { start = 0, length = 0, pitch = 0, volume = 0 } = edits;
  const speed = rate * Math.pow(2, pitch / 12);
  const from = Math.min(Math.max(0, start), buffer.duration - 0.05);
  const span = length > 0 ? Math.min(length, buffer.duration - from) : buffer.duration - from;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = speed;
  const level = ctx.createGain();
  const gain = Math.pow(10, volume / 20);
  const ends = ctx.currentTime + span / speed;
  level.gain.setValueAtTime(gain, ctx.currentTime);
  // (cut short: a quick fade, no click)
  if (length > 0) {
    level.gain.setValueAtTime(gain, Math.max(ctx.currentTime, ends - 0.06));
    level.gain.linearRampToValueAtTime(0.0001, ends);
  }
  source.connect(level).connect(dest);
  source.onended = () => level.disconnect();
  source.start(ctx.currentTime, from, span + 0.02);
  return true;
};
// a clip with its edits on the sound effects' bus (/sounds' play buttons)
export const playClip = (sampleId, edits = {}) => {
  const ctx = getAudio();
  const nodes = getAudioNodes();
  preloadSamples();
  if (!ctx || !nodes) return false;
  if (!decoded[sampleId]) { loadSample(sampleId); return false; }
  return playClipInto(sampleId, ctx, nodes.sfx, edits);
};
export const getClipSeconds = sampleId => (decoded[sampleId] ? decoded[sampleId].duration : 0);

/*
  One of a recorded sound's clips into 'dest' (false: it has none, or none loaded yet): 'take' (counted from 0), or
  the one picked at /sounds ('choice.clip', with 'choice.edits'), or one at random
*/
export const playRecordedInto = (id, ctx, dest, { take = undefined, rate = 1, choice = undefined } = {}) => {
  const ids = RECORDED[id];
  if (!ids) return false;
  preloadSamples();
  const picked = take == undefined && choice && choice.clip && (ids.includes(choice.clip) || (PICKABLE[id] || []).includes(choice.clip)) && decoded[choice.clip] ? [choice.clip] : undefined;
  const ready = picked || (take != undefined ? [ids[take % ids.length]].filter(key => decoded[key]) : ids.filter(key => decoded[key]));
  if (!ready.length) return false;
  const clip = ready[Math.floor(Math.random() * ready.length)];
  try {
    return playClipInto(clip, ctx, dest, (choice && choice.edits && choice.edits[clip]) || {}, rate);
  } catch {
    return false;
  }
};
/*
  A recording looped through the sound effects' bus, from now until the returned stop() (the radio call's alert, started
  with the siren light so they keep time). Nothing if it isn't loaded yet.
*/
// ('volume': Jamie's edit from /sounds, in dB)
export const startSampleLoop = (id, { gain = 1, volume = 0 } = {}) => {
  const ctx = getAudio();
  const nodes = getAudioNodes();
  const buffer = decoded[id];
  if (!ctx || !nodes || !buffer) {
    loadSample(id);
    return () => {};
  }
  const key = `sfx:${id}`;
  noteHeard(key);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const level = ctx.createGain();
  level.gain.value = gain * Math.pow(10, volume / 20) * getSoundVolume(key);
  source.connect(level).connect(nodes.sfx);
  source.start();
  return () => {
    level.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05);
    setTimeout(() => { try { source.stop(); } catch { /* (stopped) */ } level.disconnect(); }, 400);
  };
};
// how long it plays at this rate, in ms (0 if not loaded yet)
export const getSampleMs = (id, rate = 1) => (decoded[id] ? (decoded[id].duration * 1000) / rate : 0);

/*
  'rate': its speed, and so its pitch (1.25: about four semitones higher, and a fifth shorter). Returns false if it
  couldn't play (not loaded, or no sound yet), so a caller can fall back to a made sound.
*/
export const playSample = (id, { rate = 1, gain = 1 } = {}) => {
  const ctx = getAudio();
  const nodes = getAudioNodes();
  const buffer = decoded[id];
  if (!ctx || !nodes || !buffer) {
    loadSample(id);
    return false;
  }
  const key = `sfx:${id}`;
  noteHeard(key);
  try {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const level = ctx.createGain();
    level.gain.value = gain * getSoundVolume(key);
    source.connect(level).connect(nodes.sfx);
    source.onended = () => level.disconnect();
    source.start();
    return true;
  } catch {
    return false;
  }
};
