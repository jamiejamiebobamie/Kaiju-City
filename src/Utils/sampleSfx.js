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

const decoded = {};
const decoding = {};
// fetched and decoded once (as soon as sound is allowed); 'undefined' until then, or if it can't be
export const loadSample = id => {
  if (decoded[id]) return Promise.resolve(decoded[id]);
  const ctx = getAudio();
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
  loadSamples(Object.keys(SAMPLES));
};
export const getSampleBuffer = id => decoded[id];

// one of a recorded sound's clips into 'dest' (false: it has none, or none loaded yet)
export const playRecordedInto = (id, ctx, dest, { take = undefined, rate = 1 } = {}) => {
  const ids = RECORDED[id];
  if (!ids) return false;
  preloadSamples();
  const ready = take != undefined ? [ids[take % ids.length]].filter(key => decoded[key]) : ids.filter(key => decoded[key]);
  if (!ready.length) return false;
  try {
    const source = ctx.createBufferSource();
    source.buffer = decoded[ready[Math.floor(Math.random() * ready.length)]];
    source.playbackRate.value = rate;
    source.connect(dest);
    source.start();
    return true;
  } catch {
    return false;
  }
};
/*
  A recording looped through the sound effects' bus, from now until the returned stop() (the radio call's alert, started
  with the siren light so they keep time). Nothing if it isn't loaded yet.
*/
export const startSampleLoop = (id, { gain = 1 } = {}) => {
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
  level.gain.value = gain * getSoundVolume(key);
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
