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
  // mugwood, "Warning Siren 1 Filtered": https://freesound.org/people/mugwood/sounds/273616/ (12 s, the birdsong
  // low-passed away, its end crossfaded into its start to loop)
  "kaiju-siren": "/sounds/kaiju-siren.wav",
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
const MADE = {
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

const decoded = {};
const decoding = {};
// fetched and decoded once (as soon as sound is allowed); 'undefined' until then, or if it can't be
// (or made: MADE's, the ah-woo-gah sirens)
export const loadSample = id => {
  if (decoded[id]) return Promise.resolve(decoded[id]);
  const ctx = getAudio();
  if (ctx && MADE[id]) return Promise.resolve((decoded[id] = MADE[id](ctx)));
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
  loadSamples(Object.keys(SAMPLES).concat(Object.keys(MADE)));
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
  const picked = take == undefined && choice && choice.clip && ids.includes(choice.clip) && decoded[choice.clip] ? [choice.clip] : undefined;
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
