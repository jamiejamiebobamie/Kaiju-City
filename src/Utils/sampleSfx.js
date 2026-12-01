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
  "lab-tech-wow-long": "/sounds/lab-tech-wow-long.wav"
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
