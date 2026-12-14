/*
  The game's music (Jamie, 2026-11-26): every theme written in code as note patterns (musicThemes.js) and played by this
  little sound-chip-style player, in either of two styles:
  - 'chip': 8-bit, as an old console's chip: pulse-wave lead and chords, triangle bass, noise drums;
  - 'synth': not 8-bit: a sawtooth lead with an echo, soft pads, a deep bass, punchier drums in a room;
  - 'synthwave' (Jamie, 2026-11-28: the music re-themed as 80s synthwave): detuned saw leads with a long echo, brass
    stabs, wide chorused pads under it all, a rolling or pumping bass, plucky arpeggios, a punchy kick, the gated-reverb
    snare and big toms, in a large hall. Each theme can have its own synthwave take ('synthwave' in musicThemes.js:
    tempo, bass, harmony, drums, voices).
  Each theme's style is Jamie's pick at /music (musicReview.json); 'synthwave' until then (was 'chip').

  playMusic(id) crossfades to a theme (looping); setMusicIntensity(1) brings in a theme's tense layer (the ghost rings,
  the flood); { isLight: true } is a lighter take (training and sparring: no chords, fewer drums); playMusicSting(id)
  plays a theme's opening bars over the music, turned down under it (an Agent showing).
*/
import { AUDIO_LEVEL, getAudio, getAudioNodes, onAudioRebuilt, onAudioUnlock } from "./audio";
import { getNoiseBuffer } from "./sfx";
import { getSoundVolume, noteHeard, onSoundVolumes } from "./soundVolumes";
import { THEMES, DRUMS } from "./musicThemes";
import { getSampleBuffer, preloadSamples } from "./sampleSfx";
import REVIEW from "../Game/ReactComponents/MusicReview/musicReview.json";
import MUSIC_RECORDINGS from "./musicRecordings.json";

/*
  'noir' (Jamie, playtest 46: the title theme in a genre of its own, the others as they were): a dark film score, Blade
  Runner's brooding brass in a deep hall, and the dread of Vampire Hunter D: Bloodlust's approach to the castle. Slow
  brass that swells in, dark strings, a sub, big taiko-like booms, a very long hall; a theme's 'roarSteps' put a Kaiju's
  recorded roar in it. A theme's 'noir' take (musicThemes.js) over the rest, as 'synthwave' is.
*/
/*
  'cyber' (Jamie, playtest 47: the title again, with energy): synthwave's chain with a breakbeat kit, gamelan-like metal
  bells, a bright supersaw lead and an acid bass; the roar in it chopped and crushed into the electronic. Only for a
  theme with a 'cyber' take (the title's).
*/
export const MUSIC_STYLES = ["chip", "synth", "synthwave", "noir", "cyber"];
// Jamie's verdicts, notes and picked styles (the dev panel adds to them in the game: MusicReview's save)
export const MUSIC_REVIEW = { ...REVIEW };
// dev (Jamie, 2026-11-26): every theme in one style, to hear it in the game: 'chip', 'synth', or undefined (each its pick)
export const MUSIC_STYLE_OVERRIDE = { value: undefined };
// (a theme's own 'defaultStyle' before synthwave: the title's is noir, Jamie, playtest 46)
export const getThemeStyle = id => MUSIC_STYLE_OVERRIDE.value || (MUSIC_REVIEW[id] && MUSIC_REVIEW[id].style) || (THEMES[id] && THEMES[id].defaultStyle) || "synthwave";
// a theme as a style plays it: synthwave's own take over the theme's ('synthwave' in musicThemes.js); noir's ('noir'), or
// without one, the synthwave take in noir's sounds
export const getStyledTheme = (theme, style) => {
  if (style == "synthwave" && theme.synthwave) return { ...theme, ...theme.synthwave };
  if (style == "noir" && (theme.noir || theme.synthwave)) return { ...theme, ...(theme.noir || theme.synthwave) };
  if (style == "cyber" && (theme.cyber || theme.synthwave)) return { ...theme, ...(theme.cyber || theme.synthwave) };
  return theme;
};

// - - - notes and chords - - -

const LETTERS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const getMidi = name => {
  const match = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!match) throw new Error(`not a note: ${name}`);
  return 12 * (Number(match[3]) + 1) + LETTERS[match[1]] + (match[2] == "#" ? 1 : match[2] == "b" ? -1 : 0);
};
const getFrequency = midi => 440 * Math.pow(2, (midi - 69) / 12);
const CHORD_SHAPES = {
  "": [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6], m7b5: [0, 3, 6, 10],
  sus4: [0, 5, 7], sus2: [0, 2, 7], aug: [0, 4, 8], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], add9: [0, 4, 7, 14], 5: [0, 7, 12],
  // (jazz's ninths: the Aquarium battle's dueling pianos, 2026-12-04; since gone from it)
  9: [0, 4, 7, 10, 14], m9: [0, 3, 7, 10, 14]
};
export const getChord = token => {
  const match = /^([A-G][#b]?)(maj7|m7b5|m7|m6|m9|m|7|9|dim|sus4|sus2|aug|6|add9|5)?$/.exec(token);
  if (!match) throw new Error(`not a chord: ${token}`);
  const rootClass = (getMidi(`${match[1]}4`) - 60 + 12) % 12;
  return { rootClass, shape: CHORD_SHAPES[match[2] || ""] };
};

// "E5:2 ~F5:1 .:4 | ..." to [{ step, midi, steps, isGlide }], and its length in steps
export const parseLine = (line = "") => {
  const notes = [];
  let step = 0;
  line.split(/\s+/).filter(token => token && token != "|").forEach(token => {
    const [name, length] = token.split(":");
    const steps = Number(length || 1);
    if (name != ".") {
      const isGlide = name.startsWith("~");
      notes.push({ step, midi: getMidi(isGlide ? name.slice(1) : name), steps, isGlide });
    }
    step += steps;
  });
  return { notes, length: step };
};
// "Em7 Am7:8 D7:8 | ..." (a bar each, unless given) to [{ step, steps, rootClass, shape }]
export const parseChords = (line = "") => {
  const chords = [];
  let step = 0;
  line.split(/\s+/).filter(token => token && token != "|").forEach(token => {
    const [name, length] = token.split(":");
    const steps = Number(length || 16);
    chords.push({ step, steps, ...getChord(name) });
    step += steps;
  });
  return { chords, length: step };
};

// - - - a theme's parts, step by step - - -

const BASS_PATTERNS = {
  long: () => [[0, 16, 0]],
  rootFifth: () => [[0, 8, 0], [8, 8, 7]],
  root8: () => [0, 2, 4, 6, 8, 10, 12, 14].map(step => [step, 2, 0]),
  octave8: () => [0, 2, 4, 6, 8, 10, 12, 14].map((step, k) => [step, 2, k % 2 ? 12 : 0]),
  pulse16: () => Array.from({ length: 16 }, (_, step) => [step, 1, 0]),
  arp: () => [0, 2, 4, 6, 8, 10, 12, 14].map((step, k) => [step, 2, [0, 7, 12, 7][k % 4]]),
  stomp: () => [[0, 4, 0], [6, 2, 0], [8, 4, 0], [12, 2, 12], [14, 2, 0]],
  // (Saloon showdown 2, 2026-12-04) a honky-tonk left hand's low notes: the root on one, the fifth on three
  oompah: () => [[0, 3, 0], [8, 3, 7]],
  // (Recruited 2, M55) trance's: the root on every offbeat, between the kicks
  offbeat: () => [2, 6, 10, 14].map(step => [step, 2, 0]),
  // synthwave's: the root pumping in eighths; rolling sixteenths with the octave on the offbeats
  pump8: () => [0, 2, 4, 6, 8, 10, 12, 14].map(step => [step, 2, 0]),
  roll16: () => Array.from({ length: 16 }, (_, step) => [step, 1, step % 4 == 2 ? 12 : 0]),
  // (Jamie, playtest 42) funk's: syncopated, octave pops; the Lab's bounce: short root and octave hops
  funk: () => [[0, 1, 0], [3, 1, 0], [4, 1, 12], [6, 1, 0], [8, 1, 0], [10, 1, 12], [11, 1, 0], [14, 1, 7]],
  bounce: () => [[0, 1, 0], [2, 1, 12], [4, 1, 0], [6, 1, 12], [8, 1, 0], [10, 1, 12], [12, 1, 0], [14, 1, 7]],
  // (the teammate's cyber take, Jamie, 2026-12-03) trip-hop's: the root held, a pickup, the fifth late in the bar
  lazy: () => [[0, 6, 0], [6, 2, 0], [10, 6, 7]],
  walk: (chord, next) => {
    const third = chord.shape[1];
    const nextRoot = next ? next.rootClass : chord.rootClass;
    const approach = ((nextRoot - chord.rootClass + 12) % 12) - 1; // a half step below the next root
    return [[0, 4, 0], [4, 4, third], [8, 4, 7], [12, 4, approach <= 0 ? 11 : approach]];
  }
};
// [step, steps, which chord tones ('all', or indexes), octave up]
const HARMONY_PATTERNS = {
  pad: () => [[0, 16, "all", 0]],
  stabs: () => [2, 6, 10, 14].map(step => [step, 1, "all", 0]),
  chug: () => [0, 2, 4, 6, 8, 10, 12, 14].map(step => [step, 1, "all", 0]),
  tremolo: () => Array.from({ length: 16 }, (_, step) => [step, 1, "all", 0]),
  arp8: () => [0, 2, 4, 6, 8, 10, 12, 14].map((step, k) => [step, 2, [k % 3], 0]),
  arp16: () => Array.from({ length: 16 }, (_, step) => [step, 1, [[0, 1, 2, 1][step % 4]], step % 8 >= 4 ? 1 : 0]),
  musicbox: () => [0, 2, 4, 6, 8, 10, 12, 14].map((step, k) => [step, 2, [[0, 2, 1, 2][k % 4]], 1]),
  underPad: () => [[0, 16, "all", 0]], // (synthwave's pad under another harmony)
  // (Jamie, playtest 42) a string section holding the chord an octave up; a funk clav's syncopated stabs
  strings: () => [[0, 16, "all", 1]],
  clav: () => [0, 3, 6, 8, 11, 14].map(step => [step, 1, "all", 1]),
  // (the teammate's cyber take) an electric piano's comping: the chord held, pushed early into beat 3, a late touch
  comp: () => [[0, 6, "all", 0], [7, 5, "all", 0], [14, 2, "all", 0]],
  // (the Mermaid's cyber take, Jamie, 2026-12-04) a saloon piano's left hand: the chord on beats 2 and 4
  stride: () => [[4, 3, "all", 0], [12, 3, "all", 0]],
  // (a 90s rave piano's chords, pushed: the Recruited theme, M48)
  ravePiano: () => [[0, 2, "all", 0], [3, 2, "all", 0], [6, 3, "all", 0], [10, 2, "all", 0], [12, 3, "all", 0]],
  /*
    (the Aquarium battle, Jamie, 2026-12-04: a march "for a spider that is drunk", from Jamie's reference recording) the
    left hand's crooked step, one bar: a low chord on the one, a chord a sixteenth late on two, one on three, then
    nothing; 'march2' (the flood) presses on into the empty half
  */
  // (Terminated 2, M55) a power chord rung out low, then hit again on three and four, the amp ringing
  power: () => [[0, 7, "all", -1], [8, 4, "all", -1], [12, 4, "all", -1]],
  /*
    (the screens' 11-second takes, Jamie, 2026-12-06)
    - circuit: three notes up the chord against four beats, two octaves, so the pattern slips round the bar (a circuit
      ticking over: 90s rave arps)
    - hoover: a rave stab, pushed: on one, the and of two, and held from the and of three
    - house: the house piano/organ's offbeat chords, a push before the bar
    - grind: an industrial guitar's chug, palm-muted eighths with gaps, low
  */
  circuit: () => Array.from({ length: 16 }, (_, step) => [step, 1, [step % 3], Math.floor(step / 3) % 2]),
  hoover: () => [[0, 3, "all", 0], [6, 2, "all", 0], [10, 6, "all", 0]],
  // (a chord struck once and left to ring, low: the last power chord)
  ring: () => [[0, 16, "all", -1]],
  house: () => [[2, 2, "all", 0], [6, 2, "all", 0], [10, 2, "all", 0], [14, 2, "all", 0]],
  grind: () => [[0, 1, "all", -1], [1, 1, "all", -1], [3, 1, "all", -1], [4, 1, "all", -1], [6, 1, "all", -1], [8, 1, "all", -1], [9, 1, "all", -1], [11, 1, "all", -1], [12, 2, "all", -1], [14, 1, "all", -1]],
  march: () => [[0, 3, "all", -1], [5, 2, [1, 2], 0], [8, 2, [0, 2], 0]],
  march2: () => [[0, 3, "all", -1], [5, 2, [1, 2], 0], [8, 2, [0, 2], 0], [11, 1, [1, 2], 0], [13, 2, "all", -1]]
};

// synthwave's bass, from the theme's (when the theme has no synthwave bass of its own)
const SYNTHWAVE_BASS = { root8: "roll16", rootFifth: "pump8" };
const compileTheme = (theme, mods = {}) => {
  const melody = parseLine(theme.melody);
  const counter = parseLine(theme.counter);
  const { chords, length: chordLength } = parseChords(theme.chords);
  const length = Math.max(melody.length, chordLength, 16);
  const events = Array.from({ length }, () => []);
  const add = (step, event) => events[step % length].push(event);

  /*
    'pulseLead' (Jamie, playtest 42: more staccato): a long note of the tune (a quarter or more) struck again on each
    eighth, each strike a sixteenth long, as the 80s sequenced leads were
  */
  // ('leadOctave': the tune moved by octaves: the cyber title's, an octave down. Jamie, 2026-12-03)
  if (theme.leadOctave) melody.notes.forEach(note => { if (note.midi !== undefined) note.midi += 12 * theme.leadOctave; });
  melody.notes.forEach(note => {
    if (!theme.pulseLead || note.steps < 4) return add(note.step, { part: "lead", ...note });
    for (let at = 0; at < note.steps; at += 2) add(note.step + at, { part: "lead", ...note, steps: 1, isGlide: at == 0 && note.isGlide });
  });
  if (!mods.isLight) counter.notes.forEach(note => add(note.step, { part: "counter", ...note, layer: theme.isCounterAlways ? undefined : "intense" }));
  // ('counter2': a second line, always (light too): the Aquarium battle's second piano, trading the tune with the first)
  parseLine(theme.counter2).notes.forEach(note => add(note.step, { part: "counter2", ...note }));

  const addChordParts = (part, styleName, layer) => {
    if (!styleName) return;
    chords.forEach((chord, k) => {
      const next = chords[(k + 1) % chords.length];
      for (let bar = 0; bar < chord.steps; bar += 16) {
        const span = Math.min(16, chord.steps - bar);
        if (part == "bass") {
          const pattern = BASS_PATTERNS[styleName](chord, bar + 16 >= chord.steps ? next : chord);
          pattern.filter(([step]) => step < span).forEach(([step, steps, interval]) => {
            const root = 40 + ((chord.rootClass - 4 + 12) % 12); // (from E2 up to D#3: low, but not mud)
            add(chord.step + bar + step, { part, midi: root + interval + 12 * (theme.bassOctave || 0), steps: Math.min(steps, span - step), layer });
          });
        } else {
          HARMONY_PATTERNS[styleName]().filter(([step]) => step < span).forEach(([step, steps, tones, octave]) => {
            const root = 55 + ((chord.rootClass - 7 + 12) % 12); // (voiced from G3 up)
            const intervals = tones == "all" ? chord.shape : tones.map(index => chord.shape[index % chord.shape.length]);
            intervals.forEach(interval => add(chord.step + bar + step, { part, pattern: styleName, midi: root + interval + 12 * octave + 12 * (theme.harmonyOctave || 0), steps: Math.min(steps, span - step), layer, isChord: tones == "all" }));
          });
        }
      }
    });
  };
  const isWave = mods.style == "synthwave";
  addChordParts("bass", mods.bass || (isWave && !theme.synthwave?.bass && SYNTHWAVE_BASS[theme.bass]) || theme.bass, undefined);
  // (synthwave: a wide pad under the chords too, unless the theme's harmony is a pad already or it says not)
  if (isWave && !mods.isLight && theme.harmony != "pad" && theme.wavePad !== false && chords.length) addChordParts("harmony", "underPad", undefined);
  if (!mods.isLight) addChordParts("harmony", mods.harmony || theme.harmony, theme.intense && theme.intense.harmony ? "calm" : undefined);
  if (!mods.isLight && theme.intense && theme.intense.harmony) addChordParts("harmony", theme.intense.harmony, "intense");
  if (!mods.isLight && theme.harmony2) addChordParts("harmony", theme.harmony2, undefined); // (a second chord part: Jamie, playtest 42)
  if (!mods.isLight && theme.harmony3) addChordParts("harmony", theme.harmony3, undefined); // (a third: a screen take's last chord, struck once)

  const addDrums = (presets, layer) => {
    const list = [].concat(presets || []);
    if (!list.length) return;
    for (let bar = 0; bar < length / 16; bar++) {
      const pattern = DRUMS[list[bar % list.length]] || {};
      Object.entries(pattern).forEach(([drum, hits]) => {
        if (mods.isLight && !["k", "h", "r", "n", "b", "d"].includes(drum)) return;
        [...hits].forEach((hit, step) => {
          if (hit == ".") return;
          if (mods.isLight && drum == "h" && step % 4 != 0) return;
          add(bar * 16 + step, { part: "drums", drum, isAccent: hit == "X" || hit == "f", isFlam: hit == "f", layer }); // ('f': a flam, a soft grace hit just before)
        });
      });
    }
  };
  const hasIntenseDrums = theme.intense && theme.intense.drums;
  addDrums(mods.drums || theme.drums, hasIntenseDrums ? "calm" : undefined);
  if (hasIntenseDrums && !mods.isLight) addDrums(theme.intense.drums, "intense");
  // ('partBars': a part only in some bars, { [mixer layer]: [first bar, last bar] }: the final battle's bass and gated
  // pulse only once its horn has broken. Jamie, 2026-12-04)
  if (theme.partBars) events.forEach((list, step) => {
    const bar = Math.floor(step / 16) + 1;
    for (let k = list.length - 1; k >= 0; k--) {
      const range = theme.partBars[getEventLayer(list[k])];
      if (range && (bar < range[0] || bar > range[1])) list.splice(k, 1);
    }
  });
  return { events, length };
};

// a 'wobble' at a step: two bumps, one a little bigger, -1 to 1 together (see the player's scheduling)
const getWobble = ({ periods: [a, b] }, step) => 0.6 * Math.sin((2 * Math.PI * step) / a) + 0.4 * Math.sin((2 * Math.PI * step) / b + 1);

// - - - the instruments - - -

const waveCache = new WeakMap();
const getPulseWave = (ctx, duty) => {
  const waves = waveCache.get(ctx) || {};
  waveCache.set(ctx, waves);
  if (waves[duty]) return waves[duty];
  const count = 48;
  const real = new Float32Array(count);
  const imag = new Float32Array(count);
  for (let n = 1; n < count; n++) {
    real[n] = (2 / (n * Math.PI)) * Math.sin(2 * Math.PI * n * duty);
    imag[n] = (2 / (n * Math.PI)) * (1 - Math.cos(2 * Math.PI * n * duty));
  }
  return (waves[duty] = ctx.createPeriodicWave(real, imag));
};

// { wave, gain, attack, decay, sustain, release, filter, detunePair, vibrato, send }
const INSTRUMENTS = {
  pulse50: { wave: 0.5, gain: 0.07, attack: 0.004, decay: 0.08, sustain: 0.7, release: 0.03, vibrato: 10 },
  pulse25: { wave: 0.25, gain: 0.08, attack: 0.004, decay: 0.08, sustain: 0.7, release: 0.03, vibrato: 12 },
  pulse12: { wave: 0.125, gain: 0.045, attack: 0.004, decay: 0.06, sustain: 0.6, release: 0.03 },
  triangle: { wave: "triangle", gain: 0.13, attack: 0.004, decay: 0.05, sustain: 0.9, release: 0.03 },
  triangleLead: { wave: "triangle", gain: 0.16, attack: 0.01, decay: 0.1, sustain: 0.8, release: 0.06, vibrato: 14 },
  chipBox: { wave: "triangle", gain: 0.09, attack: 0.002, decay: 0.25, sustain: 0.15, release: 0.1 },
  saw: { wave: "sawtooth", gain: 0.05, attack: 0.02, decay: 0.15, sustain: 0.75, release: 0.12, filter: 2600, detunePair: 7, vibrato: 14, send: "echo" },
  softLead: { wave: "sine", gain: 0.1, attack: 0.03, decay: 0.2, sustain: 0.7, release: 0.2, vibrato: 16, send: "echo" },
  pad: { wave: "sawtooth", gain: 0.018, attack: 0.35, decay: 0.4, sustain: 0.8, release: 0.5, filter: 1300, detunePair: 9, send: "reverb" },
  pluck: { wave: "sawtooth", gain: 0.03, attack: 0.003, decay: 0.16, sustain: 0.1, release: 0.08, filter: 1800, send: "reverb" },
  pluckLow: { wave: "sawtooth", gain: 0.035, attack: 0.003, decay: 0.1, sustain: 0.4, release: 0.04, filter: 900, detunePair: 8 },
  bell: { wave: "sine", gain: 0.06, attack: 0.002, decay: 0.5, sustain: 0.1, release: 0.3, partial: 2.76, send: "reverb" },
  sub: { wave: "sine", gain: 0.17, attack: 0.008, decay: 0.1, sustain: 0.85, release: 0.06, layer: { wave: "sawtooth", gain: 0.1, filter: 380 } },
  // synthwave's ('filterEnv': the filter opening bright and closing, from 'from' to 'to' Hz over 'seconds'; 'send' one
  // or more of echo, reverb, chorus)
  waveLead: { wave: "sawtooth", gain: 0.045, attack: 0.012, decay: 0.3, sustain: 0.75, release: 0.25, filter: 3400, detunePair: 11, vibrato: 12, send: ["echo", "reverb"] },
  waveSoftLead: { wave: "triangle", gain: 0.17, attack: 0.03, decay: 0.3, sustain: 0.75, release: 0.35, vibrato: 14, partial: 2, send: ["echo", "reverb"] },
  waveBrass: { wave: "sawtooth", gain: 0.03, attack: 0.015, decay: 0.25, sustain: 0.45, release: 0.18, filter: 900, filterEnv: { from: 3600, to: 900, seconds: 0.22 }, detunePair: 9, send: ["reverb", "chorus"] },
  wavePad: { wave: "sawtooth", gain: 0.02, attack: 0.7, decay: 0.6, sustain: 0.85, release: 1.1, filter: 1500, detunePair: 14, send: ["reverb", "chorus"] },
  waveUnderPad: { wave: "sawtooth", gain: 0.008, attack: 0.9, decay: 0.6, sustain: 0.85, release: 1.2, filter: 1100, detunePair: 16, send: ["reverb", "chorus"] },
  waveArp: { wave: 0.5, gain: 0.03, attack: 0.002, decay: 0.12, sustain: 0.15, release: 0.12, filter: 2600, send: ["echo", "chorus"] },
  waveGate: { wave: "sawtooth", gain: 0.022, attack: 0.003, decay: 0.08, sustain: 0.55, release: 0.04, filter: 1900, detunePair: 12, send: ["chorus"] },
  waveGrowl: { wave: "sawtooth", gain: 0.03, attack: 0.004, decay: 0.1, sustain: 0.5, release: 0.05, filter: 1200, filterEnv: { from: 2600, to: 700, seconds: 0.1 }, detunePair: 18 },
  waveBell: { wave: "sine", gain: 0.09, attack: 0.002, decay: 0.9, sustain: 0.08, release: 0.5, partial: 3.5, send: ["echo", "reverb"] },
  // (Jamie, playtest 42) the staccato lead, strings, the funk's clav and slap bass, the Lab's mallets
  wavePluckLead: { wave: "sawtooth", gain: 0.05, attack: 0.004, decay: 0.12, sustain: 0.35, release: 0.08, filter: 3000, filterEnv: { from: 5200, to: 1500, seconds: 0.14 }, detunePair: 10, send: ["echo"] },
  waveStrings: { wave: "sawtooth", gain: 0.016, attack: 0.25, decay: 0.5, sustain: 0.85, release: 0.6, filter: 2800, detunePair: 7, vibrato: 10, send: ["reverb", "chorus"] },
  waveClav: { wave: 0.25, gain: 0.026, attack: 0.002, decay: 0.07, sustain: 0.2, release: 0.03, filter: 2200, filterEnv: { from: 4200, to: 900, seconds: 0.06 } },
  waveSlap: { wave: "sawtooth", gain: 0.07, attack: 0.002, decay: 0.08, sustain: 0.4, release: 0.04, filter: 800, filterEnv: { from: 3000, to: 600, seconds: 0.08 }, layer: { wave: "sine", gain: 0.12, filter: 300 } },
  waveMallet: { wave: "sine", gain: 0.13, attack: 0.002, decay: 0.22, sustain: 0.08, release: 0.15, partial: 4, send: ["echo"] },
  // noir's (playtest 46): brass that swells in and opens up, a low horn, dark strings, a slow pad, a sub you feel
  noirBrass: { wave: "sawtooth", gain: 0.05, attack: 0.09, decay: 0.6, sustain: 0.8, release: 0.9, filter: 1500, filterEnv: { from: 600, to: 2200, seconds: 0.5 }, detunePair: 16, vibrato: 7, send: ["echo", "reverb", "chorus"] },
  noirHorn: { wave: "sawtooth", gain: 0.04, attack: 0.2, decay: 0.6, sustain: 0.85, release: 1, filter: 700, detunePair: 10, send: ["reverb"] },
  noirStab: { wave: "sawtooth", gain: 0.035, attack: 0.01, decay: 0.5, sustain: 0.3, release: 0.6, filter: 800, filterEnv: { from: 2600, to: 700, seconds: 0.4 }, detunePair: 14, send: ["reverb", "chorus"] },
  noirPad: { wave: "sawtooth", gain: 0.016, attack: 1.4, decay: 1, sustain: 0.85, release: 2, filter: 900, detunePair: 18, vibrato: 4, send: ["reverb", "chorus"] },
  noirStrings: { wave: "sawtooth", gain: 0.012, attack: 0.9, decay: 0.8, sustain: 0.85, release: 1.6, filter: 2000, detunePair: 9, vibrato: 9, send: ["reverb", "chorus"] },
  noirSub: { wave: "sine", gain: 0.2, attack: 0.04, decay: 0.4, sustain: 0.9, release: 0.8, layer: { wave: "sawtooth", gain: 0.06, filter: 220 } },
  // cyber's (playtest 47): a bright supersaw lead, an acid bass that snaps open, gamelan-like bells, punchy brass stabs
  /*
    cyTape (Jamie, 2026-12-03: the cyber lead too "squee", too modern; Ghost in the Shell's "One Minute Warning", Eno):
    a treated, sustained guitar-like tone, an octave down: two saws close together, dark (the filter low, opening only a
    little), a slow swell in, a long tail into the echo and hall, and a tape's slow wow in the pitch
  */
  cyTape: { wave: "sawtooth", gain: 0.035, attack: 0.07, decay: 0.5, sustain: 0.85, release: 0.45, filter: 1500, filterEnv: { from: 2200, to: 1300, seconds: 0.4 }, detunePair: 7, wow: { rate: 0.6, cents: 9 }, layer: { wave: "triangle", gain: 0.035, filter: 900 }, send: ["echo", "reverb"] },
  /*
    (the credits' cyber take, Jamie, 2026-12-03: dancier, crazier, horns and trumpets, a Spanish guitar solo)
    cyTrumpet: a trumpet's blat (the filter opening as it speaks), a little vibrato; cyHorns: a horn section's stabs;
    cyGuitar: a nylon-string guitar, plucked (a plucked-string model: playNote's 'pluck')
  */
  cyTrumpet: { wave: "sawtooth", gain: 0.14, attack: 0.025, decay: 0.2, sustain: 0.75, release: 0.12, filter: 2600, filterEnv: { from: 700, to: 2800, seconds: 0.07 }, detunePair: 6, vibrato: 14, send: ["reverb", "echo"] },
  cyHorns: { wave: "sawtooth", gain: 0.028, attack: 0.012, decay: 0.12, sustain: 0.4, release: 0.08, filter: 2200, filterEnv: { from: 700, to: 2600, seconds: 0.045 }, detunePair: 12, layer: { wave: "square", gain: 0.012, filter: 1600 }, send: ["reverb"] },
  cyGuitar: { pluck: true, gain: 0.6, attack: 0.001, decay: 1, sustain: 1, release: 0.12, send: ["reverb", "echo"] },
  cyLead: { wave: "sawtooth", gain: 0.05, attack: 0.006, decay: 0.2, sustain: 0.7, release: 0.18, filter: 4200, filterEnv: { from: 7000, to: 3000, seconds: 0.18 }, detunePair: 15, vibrato: 10, send: ["echo", "reverb", "chorus"] },
  cyBass: { wave: "sawtooth", gain: 0.06, attack: 0.002, decay: 0.09, sustain: 0.45, release: 0.04, filter: 500, filterEnv: { from: 2600, to: 380, seconds: 0.09 }, layer: { wave: "sine", gain: 0.12, filter: 260 } },
  cyBell: { wave: "sine", gain: 0.07, attack: 0.001, decay: 0.45, sustain: 0.05, release: 0.3, partial: 2.76, send: ["echo", "reverb"] },
  cyStab: { wave: "sawtooth", gain: 0.03, attack: 0.004, decay: 0.16, sustain: 0.3, release: 0.1, filter: 1800, filterEnv: { from: 5200, to: 1400, seconds: 0.12 }, detunePair: 12, send: ["reverb", "chorus"] },
  /*
    (the teammate's cyber take, Jamie, 2026-12-03: a full redo from the references: "One Minute Warning", Cowboy
    Bebop, Club Baroness's piano) cyKeys: an electric piano: a sine with its octave, a bell-like tine struck at the
    start, a slow tremolo; cySub: a warm, round trip-hop bass
  */
  cyKeys: { wave: "sine", gain: 0.064, attack: 0.004, decay: 1.4, sustain: 0.35, release: 0.5, filter: 2400, partial: 2, tine: { ratio: 4, gain: 0.5, seconds: 0.18 }, tremolo: { rate: 4.5, depth: 0.25 }, layer: { wave: "triangle", gain: 0.03, filter: 1200 }, send: ["reverb", "chorus"] },
  cySub: { wave: "sine", gain: 0.065, attack: 0.012, decay: 0.3, sustain: 0.8, release: 0.12, layer: { wave: "triangle", gain: 0.016, filter: 500 } },
  // (the title's treated lead, a little louder: the teammate's tune, over the piano)
  cyTapeUp: { wave: "sawtooth", gain: 0.065, attack: 0.07, decay: 0.5, sustain: 0.85, release: 0.45, filter: 1500, filterEnv: { from: 2200, to: 1300, seconds: 0.4 }, detunePair: 7, wow: { rate: 0.6, cents: 9 }, layer: { wave: "triangle", gain: 0.065, filter: 900 }, send: ["echo", "reverb"] },
  /*
    (the final battle's cyber take, Jamie, 2026-12-04: "have this horn be the rising action that breaks and then a drum
    part starts with the main melody, maybe on bells or cymbals") cyHornSwell: noir's brass, each note swelling open;
    cyBellLead: the gamelan bells as a lead, struck, ringing, a metal partial on the strike
  */
  cyHornSwell: { wave: "sawtooth", gain: 0.095, attack: 0.35, decay: 0.8, sustain: 0.9, release: 0.9, filter: 2400, filterEnv: { from: 400, to: 2400, seconds: 1.4 }, detunePair: 12, vibrato: 8, layer: { wave: "square", gain: 0.032, filter: 900 }, send: ["echo", "reverb", "chorus"] },
  cyBellLead: { wave: "sine", gain: 0.19, attack: 0.001, decay: 0.8, sustain: 0.25, release: 0.5, partial: 2.76, tine: { ratio: 5.4, gain: 0.4, seconds: 0.12 }, layer: { wave: "triangle", gain: 0.048, filter: 2000 }, send: ["echo", "reverb"] },
  // (the Lab escape's cyber take, Jamie, 2026-12-04: "fuller and more serious", not 2D Mario) a dark, thick chase lead:
  // two saws apart, a square under them, the filter snapping shut on each note
  cyChase: { wave: "sawtooth", gain: 0.11, attack: 0.006, decay: 0.15, sustain: 0.75, release: 0.08, filter: 2200, filterEnv: { from: 3800, to: 1900, seconds: 0.1 }, detunePair: 14, layer: { wave: "square", gain: 0.055, filter: 1100 }, send: ["echo", "reverb"] },
  /*
    (the Mermaid's cyber take, Jamie, 2026-12-04: "Club Baroness", Phantom Dust: "a piano inside a saloon", dreamy and
    futuristic like Cowboy Bebop) cySaloon: an old upright piano, its two strings a little apart (honky-tonk), the
    hammer's knock, warm (the top rolled off); cyUpright: a plucked upright bass (the plucked-string model, low)
  */
  cySaloon: { wave: "triangle", gain: 0.18, attack: 0.002, decay: 1, sustain: 0.15, release: 0.3, filter: 2400, filterEnv: { from: 4200, to: 1600, seconds: 0.35 }, detunePair: 9, partial: 2, tine: { ratio: 3, gain: 0.4, seconds: 0.06 }, send: ["reverb"] },
  // (its left hand, under the tune)
  cySaloonLow: { wave: "triangle", gain: 0.1, attack: 0.002, decay: 1, sustain: 0.15, release: 0.3, filter: 2400, filterEnv: { from: 4200, to: 1600, seconds: 0.35 }, detunePair: 9, partial: 2, tine: { ratio: 3, gain: 0.4, seconds: 0.06 }, send: ["reverb"] },
  /*
    (the Aquarium battle's dueling pianos, Jamie, 2026-12-04: "a bit too 8-bit… more jazzy? and like dueling pianos?")
    a fuller piano than the saloon's: a round body under the strike, its octave, the hammer, a damper's quick release so
    a short note still sounds like a piano; one on the left, a brighter, more out-of-tune one on the right, and a
    softer one in the middle comping
  */
  cyGrandL: { wave: "triangle", gain: 0.15, attack: 0.001, decay: 0.7, sustain: 0.2, release: 0.3, filter: 3000, filterEnv: { from: 6000, to: 1800, seconds: 0.3 }, detunePair: 5, partial: 2, tine: { ratio: 3, gain: 0.35, seconds: 0.05 }, layer: { wave: "sine", gain: 0.12, filter: 1400 }, pan: -0.6, send: ["reverb"] },
  cyGrandR: { wave: "triangle", gain: 0.18, attack: 0.001, decay: 0.6, sustain: 0.2, release: 0.3, filter: 3600, filterEnv: { from: 7000, to: 2200, seconds: 0.25 }, detunePair: 11, partial: 2, tine: { ratio: 4, gain: 0.4, seconds: 0.04 }, layer: { wave: "sine", gain: 0.12, filter: 1400 }, pan: 0.6, send: ["reverb"] },
  cyGrandComp: { wave: "triangle", gain: 0.07, attack: 0.001, decay: 0.6, sustain: 0.2, release: 0.25, filter: 2600, filterEnv: { from: 5000, to: 1600, seconds: 0.25 }, detunePair: 7, partial: 2, tine: { ratio: 3, gain: 0.3, seconds: 0.05 }, layer: { wave: "sine", gain: 0.05, filter: 1200 }, send: ["reverb"] },
  // (the Aquarium battle's march, 2026-12-04: a real piano's note, getPianoBuffer; the tune and the left hand)
  cyPiano: { piano: true, gain: 0.5, attack: 0.001, decay: 1, sustain: 1, release: 0.09, filter: 5200, send: ["reverb"] },
  cyPianoLow: { piano: true, gain: 0.3, attack: 0.001, decay: 1, sustain: 1, release: 0.09, filter: 3800, send: ["reverb"] },
  // (Saloon showdown 2, Jamie, 2026-12-04: "more honky tonky… more loose and wilder", staccato) a honky-tonk upright:
  // the real piano's note with a third string out of tune; its left hand softer and darker
  // (darkened: the takes after the first "have a higher pitch", Jamie, 2026-12-04; measured against take 1's piano)
  cyHonky: { piano: true, honky: 13, gain: 0.67, attack: 0.001, decay: 1, sustain: 1, release: 0.07, filter: 2000, send: ["reverb"] },
  cyHonkyLow: { piano: true, honky: 13, gain: 0.3, attack: 0.001, decay: 1, sustain: 1, release: 0.07, filter: 1800, send: ["reverb"] },
  // (the flood's piano stabs, under the duel)
  cyGrandStab: { wave: "triangle", gain: 0.035, attack: 0.001, decay: 0.6, sustain: 0.2, release: 0.25, filter: 2600, filterEnv: { from: 5000, to: 1600, seconds: 0.25 }, detunePair: 7, partial: 2, tine: { ratio: 3, gain: 0.3, seconds: 0.05 }, layer: { wave: "sine", gain: 0.025, filter: 1200 }, send: ["reverb"] },
  /*
    (the Recruited and Terminated themes, Jamie, mobile playtest 3, M48, after the Hackers intro) cyVoice: a woman's
    voice singing "aah", high and far off in the hall, a slow swell and a singer's vibrato (the god rays); cyGrowl: the
    Terminated riff's gnarly low guitar-like tone, two saws apart and a square, dark, the filter biting on each note
  */
  cyVoice: { wave: "sawtooth", gain: 0.3, attack: 0.4, decay: 0.8, sustain: 0.9, release: 1.4, filter: 4200, formants: [[800, 7, 1], [1150, 8, 0.55], [2900, 9, 0.3]], detunePair: 9, vibrato: 22, send: ["reverb", "echo", "chorus"] },
  // (Terminated 2, M55) an overdriven lead guitar (wide, slow vibrato on held notes, bends with '~'), a distorted rhythm
  // guitar for the power chords; (Recruited 2) trance's supersaws, gated into sixteenths, and its plucked arpeggio
  cyShred: { wave: "sawtooth", gain: 0.16, attack: 0.004, decay: 0.4, sustain: 0.85, release: 0.25, filter: 3400, detunePair: 8, vibrato: 32, drive: { amount: 7 }, layer: { wave: "square", gain: 0.02, filter: 1800 }, send: ["reverb", "echo"] },
  cyRhythm: { wave: "sawtooth", gain: 0.09, attack: 0.003, decay: 0.3, sustain: 0.7, release: 0.1, filter: 1500, detunePair: 14, drive: { amount: 9 }, send: ["reverb"] },
  cySupersaw: { wave: "sawtooth", gain: 0.022, attack: 0.005, decay: 0.12, sustain: 0.5, release: 0.08, filter: 5200, detunePair: 17, layer: { wave: "sawtooth", gain: 0.016, filter: 4000 }, send: ["reverb", "echo", "chorus"] },
  cyTranceLead: { wave: "sawtooth", gain: 0.075, attack: 0.01, decay: 0.3, sustain: 0.8, release: 0.35, filter: 6000, detunePair: 21, vibrato: 12, layer: { wave: "sawtooth", gain: 0.03, filter: 5000 }, send: ["reverb", "echo", "chorus"] },
  cyTrancePluck: { wave: "sawtooth", gain: 0.05, attack: 0.002, decay: 0.12, sustain: 0.1, release: 0.1, filter: 2600, filterEnv: { from: 6500, to: 1200, seconds: 0.12 }, detunePair: 10, send: ["echo", "reverb"] },
  cyGrowl: { wave: "sawtooth", gain: 0.075, attack: 0.004, decay: 0.25, sustain: 0.7, release: 0.25, filter: 900, filterEnv: { from: 3000, to: 700, seconds: 0.16 }, detunePair: 22, layer: { wave: "square", gain: 0.05, filter: 600 }, send: ["reverb"] },
  /*
    (the screens' 11-second takes, Jamie, 2026-12-06, after the Hackers intro: Terminated harsh, industrial, dog-eat-dog;
    Recruited light, happy, coming together, circuits)
    - cyAcid: a 303-style acid line, the resonant filter snapping open and shut on each note, a little drive
    - cyHoover: the 90s rave "hoover": many saws apart, a square under them, swelling and wide
    - cyReese: drum and bass's reese, two saws beating low, dark and growling
    - cyCircuit / cyBlip: a circuit's bleeps, a square's short beep and a sine's blip with a high partial
    - cyOrgan: the 90s house organ stab, a square with its octave
    - cyGrind: power chords crushed through a hard drive, an industrial guitar
    - cyMetalPad: a cold, beating pad, inharmonic, for the machine's hum
  */
  cyAcid: { wave: "sawtooth", gain: 0.06, attack: 0.003, decay: 0.12, sustain: 0.5, release: 0.05, filter: 420, q: 11, filterEnv: { from: 3800, to: 380, seconds: 0.13 }, drive: { amount: 3 }, send: ["echo"] },
  cyHoover: { wave: "sawtooth", gain: 0.045, glide: 1.1, attack: 0.03, decay: 0.4, sustain: 0.85, release: 0.3, filter: 3000, detunePair: 38, vibrato: 18, layer: { wave: "square", gain: 0.02, filter: 1400 }, send: ["reverb", "chorus"] },
  cyReese: { wave: "sawtooth", gain: 0.07, glide: 0.6, attack: 0.01, decay: 0.3, sustain: 0.9, release: 0.15, filter: 650, detunePair: 26, layer: { wave: "sine", gain: 0.1, filter: 200 } },
  cyCircuit: { wave: 0.5, gain: 0.035, attack: 0.002, decay: 0.07, sustain: 0.2, release: 0.04, filter: 4200, send: ["echo"] },
  cyBlip: { wave: "sine", gain: 0.09, attack: 0.001, decay: 0.09, sustain: 0.1, release: 0.06, partial: 3, send: ["echo", "reverb"] },
  cyOrgan: { wave: 0.5, gain: 0.03, attack: 0.003, decay: 0.18, sustain: 0.35, release: 0.08, filter: 3200, partial: 2, send: ["reverb", "chorus"] },
  cyGrind: { wave: "sawtooth", gain: 0.1, attack: 0.003, decay: 0.25, sustain: 0.75, release: 0.08, filter: 1300, detunePair: 18, drive: { amount: 14 }, send: ["reverb"] },
  cyMetalPad: { wave: "sawtooth", gain: 0.02, attack: 0.8, decay: 0.6, sustain: 0.85, release: 1, filter: 1100, detunePair: 33, partial: 2.41, send: ["reverb", "chorus"] },
  cyUpright: { pluck: true, gain: 0.42, attack: 0.001, decay: 1, sustain: 1, release: 0.1, filter: 900 },
  /*
    (the trailer's takes, Jamie, 2026-12-11: the lead back on top of the credits' take, "little but mighty", The Brave
    Little Toaster, The Little Engine That Could; bells or a xylophone, and others)
    - trGlock: a glockenspiel, steel bars: a bright strike, its bar's partials (2.76, 5.4), a long ring
    - trXylo: a xylophone, rosewood: a hard, dry knock, the bar's tuned third harmonic, gone fast
    - trToyPiano: a toy piano's struck metal rods: tinny, a little out of tune, a high clank on the strike
    - trSteelPan: a steel pan: round, its harmonics (2, 3) blooming on the strike, a soft ring
    - trOcarina: an ocarina: a pure, breathy, round whistle, a singer's vibrato
  */
  trGlock: { wave: "sine", gain: 0.16, attack: 0.001, decay: 1.4, sustain: 0.06, release: 0.7, partial: 2.76, tine: { ratio: 5.4, gain: 0.45, seconds: 0.09 }, send: ["echo", "reverb"] },
  trXylo: { wave: "triangle", gain: 0.24, attack: 0.001, decay: 0.22, sustain: 0.02, release: 0.08, filter: 5200, partial: 3, tine: { ratio: 6, gain: 0.35, seconds: 0.025 }, layer: { wave: "sine", gain: 0.16, filter: 1800 }, send: ["reverb"] },
  trToyPiano: { wave: "sine", gain: 0.17, attack: 0.001, decay: 0.8, sustain: 0.08, release: 0.35, detunePair: 16, partial: 3.93, tine: { ratio: 9.1, gain: 0.35, seconds: 0.035 }, send: ["reverb", "echo"] },
  trSteelPan: { wave: "sine", gain: 0.2, attack: 0.006, decay: 0.7, sustain: 0.18, release: 0.4, partial: 2, tine: { ratio: 3, gain: 0.3, seconds: 0.18 }, layer: { wave: "triangle", gain: 0.06, filter: 2400 }, send: ["reverb", "echo"] },
  trOcarina: { wave: "sine", gain: 0.2, attack: 0.035, decay: 0.3, sustain: 0.85, release: 0.12, vibrato: 18, layer: { wave: "triangle", gain: 0.05, filter: 1600 }, send: ["reverb", "echo"] },
  /*
    (the trailer's takes 6 to 10, Jamie, 2026-12-11: the glockenspiel and the toy piano sit above the music and lead but
    sound "tinny": fuller; the others blend in: up front, leading, "dancing" on top)
    - trGlockFull / trToyPianoFull: a warm body under the strike (the written octave's sine, a soft triangle), the
      metal's clank softer and its very top rolled off, a chorus to widen it
    - trXyloLead / trPanLead / trOcarinaLead: louder and brighter, a sharper strike to cut through, the echo for bounce
  */
  trGlockFull: { wave: "sine", gain: 0.17, attack: 0.001, decay: 1.6, sustain: 0.08, release: 0.8, filter: 6500, partial: 2.76, tine: { ratio: 5.4, gain: 0.22, seconds: 0.07 }, body: [[0.5, "sine", 0.6], [1, "triangle", 0.35]], send: ["echo", "reverb", "chorus"] },
  trToyPianoFull: { wave: "sine", gain: 0.17, attack: 0.001, decay: 0.9, sustain: 0.1, release: 0.4, filter: 5000, detunePair: 8, partial: 3.93, tine: { ratio: 9.1, gain: 0.16, seconds: 0.03 }, body: [[0.5, "sine", 0.5], [1, "triangle", 0.4], [2, "sine", 0.2]], send: ["reverb", "echo", "chorus"] },
  trXyloLead: { wave: "triangle", gain: 0.36, attack: 0.001, decay: 0.25, sustain: 0.02, release: 0.1, filter: 7000, partial: 3, tine: { ratio: 6, gain: 0.5, seconds: 0.03 }, layer: { wave: "sine", gain: 0.22, filter: 2400 }, send: ["echo", "reverb"] },
  trPanLead: { wave: "sine", gain: 0.3, attack: 0.004, decay: 0.5, sustain: 0.12, release: 0.35, partial: 2, tine: { ratio: 3, gain: 0.45, seconds: 0.12 }, layer: { wave: "triangle", gain: 0.09, filter: 3200 }, send: ["echo", "reverb"] },
  trOcarinaLead: { wave: "sine", gain: 0.3, attack: 0.02, decay: 0.25, sustain: 0.8, release: 0.08, vibrato: 20, partial: 2, layer: { wave: "triangle", gain: 0.08, filter: 2600 }, send: ["echo", "reverb"] },
  waveBass: { wave: "sawtooth", gain: 0.06, attack: 0.004, decay: 0.12, sustain: 0.55, release: 0.05, filter: 600, filterEnv: { from: 1700, to: 500, seconds: 0.12 }, layer: { wave: "sine", gain: 0.11, filter: 300 } }
};
const VOICES = {
  chip: { lead: "pulse25", counter: "pulse12", harmony: "pulse12", bass: "triangle", musicbox: "chipBox" },
  synth: { lead: "saw", counter: "softLead", harmony: "pluck", pad: "pad", chug: "pluckLow", bass: "sub", musicbox: "bell" },
  synthwave: { lead: "waveLead", counter: "waveSoftLead", harmony: "waveArp", stabs: "waveBrass", pad: "wavePad", underPad: "waveUnderPad", chug: "waveGrowl", tremolo: "waveGate", arp8: "waveArp", arp16: "waveArp", bass: "waveBass", musicbox: "waveBell", strings: "waveStrings", clav: "waveClav" },
  noir: { lead: "noirBrass", counter: "noirHorn", harmony: "noirPad", stabs: "noirStab", pad: "noirPad", underPad: "noirPad", chug: "noirStab", tremolo: "noirPad", arp8: "waveBell", arp16: "waveBell", bass: "noirSub", musicbox: "waveBell", strings: "noirStrings", clav: "noirStab" },
  cyber: { lead: "cyTape", counter: "waveSoftLead", harmony: "cyBell", stabs: "cyStab", pad: "wavePad", underPad: "waveUnderPad", chug: "waveGrowl", tremolo: "waveGate", arp8: "cyBell", arp16: "cyBell", bass: "cyBass", musicbox: "cyBell", strings: "waveStrings", clav: "waveClav" }
};

/*
  A plucked string (Karplus-Strong): a burst of soft noise one period long, fed back through a gentle average, so it
  rings at the note's pitch and darkens as it fades: a nylon guitar's pluck (the credits' Spanish guitar). Made once
  per note and sample rate.
*/
/*
  A piano's note (the Aquarium battle, Jamie, 2026-12-04: "still… too computer-y"): its overtones a little sharp of
  whole multiples as a real string's are, the high ones dying first, a quick fall then a long tail (the double decay),
  two strings a hair apart beating, and the hammer's knock. Made once per note and sample rate; the damper is the
  note's own release.
*/
const pianoBuffers = new Map();
// ('honky': a third string that many cents out, all through: a honky-tonk upright's jangle. Saloon showdown 2)
const getPianoBuffer = (ctx, midi, honky = 0) => {
  const key = `${ctx.sampleRate}:${midi}:${honky}`;
  if (pianoBuffers.has(key)) return pianoBuffers.get(key);
  const rate = ctx.sampleRate;
  const f0 = getFrequency(midi);
  const seconds = 2.6;
  const length = Math.floor(rate * seconds);
  const buffer = ctx.createBuffer(1, length, rate);
  const data = buffer.getChannelData(0);
  const tail = 1.8 * Math.pow(220 / f0, 0.35); // (low notes ring longer)
  for (let n = 1; n <= 14 && n * f0 < 8000; n++) {
    const fn = n * f0 * Math.sqrt(1 + 0.0004 * n * n);
    const amp = Math.pow(n, -1.15) * (n == 1 ? 1 : 0.9);
    const tau = tail / (1 + 0.45 * (n - 1));
    // (the low overtones on two strings, the second 0.9 cents sharp and softer: they beat slowly)
    (n <= 3 ? [[0, 1], [0.9, 0.6]] : [[0, 1]]).concat(honky ? [[honky, 0.7]] : []).forEach(([cents, weight]) => {
      const w = (2 * Math.PI * fn * Math.pow(2, cents / 1200)) / rate;
      const slow = Math.exp(-1 / (tau * rate));
      const fast = Math.exp(-1 / (tau * 0.2 * rate));
      let a = 0.35, b = 0.65;
      for (let k = 0; k < length; k++) {
        data[k] += amp * weight * (a + b) * Math.sin(w * k);
        a *= slow;
        b *= fast;
      }
    });
  }
  // the hammer's knock: a few milliseconds of darkened noise
  let last = 0;
  for (let k = 0; k < rate * 0.012; k++) {
    last = last * 0.7 + (Math.random() * 2 - 1) * 0.3;
    data[k] += last * 0.25 * (1 - k / (rate * 0.012));
  }
  let peak = 0;
  for (let k = 0; k < length; k++) peak = Math.max(peak, Math.abs(data[k]));
  for (let k = 0; k < length; k++) data[k] *= 0.5 / peak;
  pianoBuffers.set(key, buffer);
  return buffer;
};

const pluckBuffers = new Map();
const getPluckBuffer = (ctx, midi) => {
  const key = `${ctx.sampleRate}:${midi}`;
  if (pluckBuffers.has(key)) return pluckBuffers.get(key);
  const rate = ctx.sampleRate;
  const period = rate / getFrequency(midi);
  const whole = Math.floor(period);
  const part = period - whole;
  const buffer = ctx.createBuffer(1, Math.floor(rate * 1.8), rate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let k = 0; k < whole + 1; k++) {
    last = last * 0.55 + (Math.random() * 2 - 1) * 0.45; // (soft: a thumb, not a pick)
    data[k] = last;
  }
  for (let k = whole + 1; k < data.length; k++) {
    // (the period's fraction in the average keeps the pitch true)
    const back = data[k - whole] * (1 - part) + data[k - whole - 1] * part;
    const before = data[k - whole - 1] * (1 - part) + (k - whole - 2 >= 0 ? data[k - whole - 2] : 0) * part;
    data[k] = 0.996 * 0.5 * (back + before);
  }
  pluckBuffers.set(key, buffer);
  return buffer;
};
const driveCurves = new Map();
const getDriveCurve = amount => {
  if (!driveCurves.has(amount)) {
    const curve = new Float32Array(1024);
    // (a little lopsided, as a valve amp: the even harmonics, the grit)
    for (let k = 0; k < curve.length; k++) {
      const x = (k / (curve.length - 1)) * 2 - 1;
      curve[k] = Math.tanh(x * 2.5 + 0.15) - Math.tanh(0.15);
    }
    driveCurves.set(amount, curve);
  }
  return driveCurves.get(amount);
};
const playNote = (ctx, outs, instrument, midi, start, seconds, { glideFrom, gainScale = 1 } = {}) => {
  const spec = INSTRUMENTS[instrument];
  if (!spec) return;
  const frequency = getFrequency(midi);
  const end = start + Math.max(seconds, 0.03);
  const level = ctx.createGain();
  const peak = spec.gain * gainScale;
  level.gain.setValueAtTime(0.0001, start);
  level.gain.linearRampToValueAtTime(peak, start + spec.attack);
  level.gain.setTargetAtTime(peak * spec.sustain, start + spec.attack, spec.decay / 3);
  level.gain.setValueAtTime(peak * spec.sustain, Math.max(end - 0.005, start + spec.attack));
  level.gain.setTargetAtTime(0.0001, end, spec.release / 3);
  let into = level;
  if (spec.filter) {
    const shape = ctx.createBiquadFilter();
    shape.type = "lowpass";
    shape.frequency.value = spec.filter;
    shape.Q.value = spec.q || (spec.filterEnv ? 3 : 1.2); // ('q': a resonant squelch, the acid line's)
    if (spec.filterEnv) {
      shape.frequency.setValueAtTime(spec.filterEnv.from, start);
      shape.frequency.exponentialRampToValueAtTime(spec.filterEnv.to, start + spec.filterEnv.seconds);
    }
    shape.connect(level);
    into = shape;
  }
  /*
    'formants' (the Recruited theme's voice, Jamie, mobile playtest 3, M48: "an angelic woman's voice"): the tone through
    a vowel's resonances, each [Hz, sharpness, level], side by side: an "aah" sung, not a synth
  */
  if (spec.formants) {
    const vowel = ctx.createGain();
    const after = into;
    spec.formants.forEach(([hz, q, gain]) => {
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = hz;
      band.Q.value = q;
      const bandLevel = ctx.createGain();
      bandLevel.gain.value = gain;
      vowel.connect(band).connect(bandLevel).connect(after);
    });
    into = vowel;
  }
  /*
    'drive' (Terminated 2, Jamie, mobile playtest 4, M55: an 80s/90s guitar solo, "gnarly bad"): the tone pushed into a
    soft clipper first, a guitar through an overdriven amp; the lowpass after it is the amp's speaker. { amount }
  */
  if (spec.drive) {
    const push = ctx.createGain();
    push.gain.value = spec.drive.amount;
    const shaper = ctx.createWaveShaper();
    shaper.curve = getDriveCurve(spec.drive.amount);
    shaper.oversample = "2x";
    const back = ctx.createGain();
    back.gain.value = 1 / Math.sqrt(spec.drive.amount);
    push.connect(shaper).connect(back).connect(into);
    into = push;
  }
  const stopAt = end + spec.release * 2 + 0.05;
  // (a slow tremolo on the level: cyKeys, the electric piano)
  let out = level;
  if (spec.tremolo) {
    out = ctx.createGain();
    out.gain.value = 1 - spec.tremolo.depth;
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = spec.tremolo.rate;
    depth.gain.value = spec.tremolo.depth;
    lfo.connect(depth).connect(out.gain);
    level.connect(out);
    lfo.start(start);
    lfo.stop(stopAt);
  }
  // (left or right: the Aquarium battle's dueling pianos)
  if (spec.pan) {
    const panner = ctx.createStereoPanner();
    panner.pan.value = spec.pan;
    out.connect(panner);
    out = panner;
  }
  out.connect(outs.dry);
  [].concat(spec.send || []).forEach(send => outs[send] && out.connect(outs[send]));
  // (a plucked string or a piano: its sound made once per note, then played; nothing else of the instrument)
  if (spec.pluck || spec.piano) {
    const source = ctx.createBufferSource();
    source.buffer = spec.piano ? getPianoBuffer(ctx, midi, spec.honky) : getPluckBuffer(ctx, midi);
    source.connect(into);
    source.start(start);
    source.stop(stopAt);
    return;
  }
  const makeOsc = (detune, ratio = 1, wave = spec.wave, dest = into, gain = 1) => {
    const osc = ctx.createOscillator();
    if (typeof wave == "number") osc.setPeriodicWave(getPulseWave(ctx, wave));
    else osc.type = wave;
    osc.detune.value = detune;
    if (glideFrom) {
      osc.frequency.setValueAtTime(getFrequency(glideFrom) * ratio, start);
      // ('glide': an instrument's own slide time, a long dive: the hoover's and the reese's, the screens' takes)
      osc.frequency.exponentialRampToValueAtTime(frequency * ratio, start + Math.min(spec.glide || 0.07, seconds * (spec.glide ? 0.9 : 0.5)));
    } else osc.frequency.setValueAtTime(frequency * ratio, start);
    // (a tape's wow: the pitch drifting slowly, from the note's start: cyTape)
    if (spec.wow) {
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = spec.wow.rate;
      depth.gain.value = spec.wow.cents;
      lfo.connect(depth).connect(osc.detune);
      lfo.start(start);
      lfo.stop(stopAt);
    }
    if (spec.vibrato && seconds > 0.25) {
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = 5.5;
      depth.gain.setValueAtTime(0, start);
      depth.gain.linearRampToValueAtTime(spec.vibrato, start + Math.min(0.35, seconds));
      lfo.connect(depth).connect(osc.detune);
      lfo.start(start);
      lfo.stop(stopAt);
    }
    let node = osc;
    if (gain != 1) {
      const scale = ctx.createGain();
      scale.gain.value = gain;
      node = osc.connect(scale);
    }
    node.connect(dest);
    osc.start(start);
    osc.stop(stopAt);
  };
  makeOsc(0);
  if (spec.detunePair) makeOsc(spec.detunePair, 1, spec.wave, into, 0.7);
  if (spec.partial) makeOsc(0, spec.partial, "sine", into, 0.25);
  // ('body': more tones under the strike, [ratio, wave, gain], a bell's warmth: the trailer's fuller glockenspiel and toy piano)
  if (spec.body) spec.body.forEach(([ratio, wave, gain]) => makeOsc(0, ratio, wave, into, gain));
  // (a tine: a high partial struck at the start and gone quickly, an electric piano's bell: cyKeys)
  if (spec.tine) {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(frequency * spec.tine.ratio, start);
    const strike = ctx.createGain();
    strike.gain.setValueAtTime(spec.tine.gain, start);
    strike.gain.exponentialRampToValueAtTime(0.0001, start + spec.tine.seconds);
    osc.connect(strike).connect(into);
    osc.start(start);
    osc.stop(start + spec.tine.seconds + 0.02);
  }
  if (spec.layer) {
    const shape = ctx.createBiquadFilter();
    shape.type = "lowpass";
    shape.frequency.value = spec.layer.filter;
    shape.connect(level);
    makeOsc(0, 1, spec.layer.wave, shape, spec.layer.gain / spec.gain);
  }
};

const playDrum = (ctx, outs, style, drum, start, isAccent, stepSeconds = 0.12) => {
  const accent = isAccent ? 1.4 : 1;
  const noise = ({ gain, type, frequency, q = 1, seconds, send }) => {
    const source = ctx.createBufferSource();
    source.buffer = getNoiseBuffer(ctx, "white");
    const shape = ctx.createBiquadFilter();
    shape.type = type;
    shape.frequency.value = frequency;
    shape.Q.value = q;
    const level = ctx.createGain();
    level.gain.setValueAtTime(gain * accent, start);
    level.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    source.connect(shape).connect(level).connect(outs.dry);
    if (send && outs.reverb) level.connect(outs.reverb);
    source.start(start, Math.random() * 2);
    source.stop(start + seconds + 0.02);
  };
  const thud = ({ from, to, seconds, gain, wave = "sine" }) => {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + seconds);
    const level = ctx.createGain();
    level.gain.setValueAtTime(gain * accent, start);
    level.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(level).connect(outs.dry);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  };
  const isChip = style == "chip";
  if (style == "synthwave") return playWaveDrum(drum, { noise, thud, accent, ctx, outs, start });
  if (style == "noir") return playNoirDrum(drum, { noise, thud });
  if (style == "cyber") return playCyberDrum(drum, { noise, thud, accent, ctx, outs, start, stepSeconds });
  switch (drum) {
    case "k":
      if (isChip) thud({ from: 190, to: 45, seconds: 0.1, gain: 0.38, wave: "triangle" });
      else { thud({ from: 140, to: 42, seconds: 0.3, gain: 0.6 }); noise({ gain: 0.05, type: "lowpass", frequency: 2000, seconds: 0.01 }); }
      break;
    case "s":
      if (isChip) noise({ gain: 0.16, type: "highpass", frequency: 900, seconds: 0.09 });
      else { noise({ gain: 0.22, type: "bandpass", frequency: 1900, q: 0.8, seconds: 0.17, send: true }); thud({ from: 200, to: 160, seconds: 0.08, gain: 0.12, wave: "triangle" }); }
      break;
    case "h":
      noise({ gain: isChip ? 0.06 : 0.045, type: "highpass", frequency: isChip ? 7000 : 9000, seconds: 0.03 });
      break;
    case "o":
      noise({ gain: isChip ? 0.05 : 0.04, type: "highpass", frequency: 7000, seconds: 0.18 });
      break;
    case "r":
      noise({ gain: 0.12, type: "bandpass", frequency: 2800, q: 4, seconds: 0.03, send: !isChip });
      break;
    case "t":
      thud({ from: isChip ? 160 : 150, to: 80, seconds: 0.18, gain: 0.35, wave: isChip ? "triangle" : "sine" });
      break;
    case "c":
      noise({ gain: isChip ? 0.06 : 0.07, type: "highpass", frequency: 5000, seconds: isChip ? 0.6 : 1.2, send: !isChip });
      break;
    default:
  }
};

/*
  synthwave's kit: a punchy kick, the gated-reverb snare (a burst of dense noise held flat, then cut short, into the
  hall), a clap for the rim, bright hats, big toms that fall in pitch, a long crash.
*/
const playWaveDrum = (drum, { noise, thud, accent, ctx, outs, start }) => {
  const gated = (gain, seconds) => {
    const source = ctx.createBufferSource();
    source.buffer = getNoiseBuffer(ctx, "white");
    const shape = ctx.createBiquadFilter();
    shape.type = "bandpass";
    shape.frequency.value = 2200;
    shape.Q.value = 0.5;
    const level = ctx.createGain();
    level.gain.setValueAtTime(gain * accent, start);
    level.gain.setValueAtTime(gain * accent * 0.8, start + seconds);
    level.gain.linearRampToValueAtTime(0.0001, start + seconds + 0.025); // (the gate shutting)
    source.connect(shape).connect(level).connect(outs.dry);
    if (outs.reverb) level.connect(outs.reverb);
    source.start(start, Math.random() * 2);
    source.stop(start + seconds + 0.05);
  };
  switch (drum) {
    case "k":
      thud({ from: 160, to: 44, seconds: 0.34, gain: 0.62 });
      noise({ gain: 0.06, type: "lowpass", frequency: 3000, seconds: 0.012 });
      break;
    case "s":
      noise({ gain: 0.2, type: "bandpass", frequency: 1800, q: 0.8, seconds: 0.12 });
      thud({ from: 230, to: 180, seconds: 0.09, gain: 0.16, wave: "triangle" });
      gated(0.07, 0.2);
      break;
    case "r": // (a clap: three quick bursts)
      [0, 0.012, 0.024].forEach(lag => noise({ gain: 0.09, type: "bandpass", frequency: 1400, q: 1.5, seconds: 0.03 + lag, send: true }));
      break;
    case "h":
      noise({ gain: 0.035, type: "highpass", frequency: 8500, seconds: 0.028 });
      break;
    case "o":
      noise({ gain: 0.035, type: "highpass", frequency: 7500, seconds: 0.22 });
      break;
    case "t":
      thud({ from: 210, to: 70, seconds: 0.42, gain: 0.42 });
      noise({ gain: 0.04, type: "bandpass", frequency: 900, seconds: 0.1, send: true });
      break;
    case "c":
      noise({ gain: 0.06, type: "highpass", frequency: 4500, seconds: 1.8, send: true });
      break;
    default:
  }
};

/*
  noir's kit: taiko-like booms for the kick, deep and long; huge toms; a snare that's a crack into the hall; a soft hat;
  a long, dark crash
*/
const playNoirDrum = (drum, { noise, thud }) => {
  switch (drum) {
    case "k":
      thud({ from: 95, to: 32, seconds: 1.1, gain: 0.8 });
      noise({ gain: 0.05, type: "lowpass", frequency: 400, seconds: 0.25, send: true });
      break;
    case "t":
      thud({ from: 130, to: 48, seconds: 0.8, gain: 0.5 });
      noise({ gain: 0.03, type: "bandpass", frequency: 500, seconds: 0.15, send: true });
      break;
    case "s":
      noise({ gain: 0.14, type: "bandpass", frequency: 1400, q: 0.7, seconds: 0.25, send: true });
      thud({ from: 180, to: 120, seconds: 0.15, gain: 0.12, wave: "triangle" });
      break;
    case "r":
      noise({ gain: 0.06, type: "bandpass", frequency: 2400, q: 3, seconds: 0.05, send: true });
      break;
    case "h":
      noise({ gain: 0.018, type: "highpass", frequency: 8000, seconds: 0.04 });
      break;
    case "o":
      noise({ gain: 0.02, type: "highpass", frequency: 6500, seconds: 0.4, send: true });
      break;
    case "c":
      noise({ gain: 0.05, type: "highpass", frequency: 3000, seconds: 3, send: true });
      break;
    default:
  }
};

/*
  cyber's kit (playtest 47): a hard, short kick with a click; a tight snare with a gated tail into the hall; quick hats;
  and 'g', a gamelan-like metal strike (inharmonic partials, on a note of D's pentatonic), Akira's bells
*/
const CYBER_BELL_NOTES = [74, 76, 78, 81, 83, 86]; // (D5 E5 F#5 A5 B5 D6)
const playCyberDrum = (drum, { noise, thud, accent, ctx, outs, start, stepSeconds }) => {
  switch (drum) {
    case "k":
      thud({ from: 170, to: 46, seconds: 0.22, gain: 0.7 });
      noise({ gain: 0.08, type: "highpass", frequency: 3000, seconds: 0.008 });
      break;
    case "s":
      noise({ gain: 0.22, type: "bandpass", frequency: 2100, q: 0.9, seconds: 0.11, send: true });
      thud({ from: 240, to: 180, seconds: 0.07, gain: 0.15, wave: "triangle" });
      break;
    case "r":
      [0, 0.01, 0.022].forEach(lag => noise({ gain: 0.08, type: "bandpass", frequency: 1500, q: 1.5, seconds: 0.03 + lag, send: true }));
      break;
    case "h":
      noise({ gain: 0.032, type: "highpass", frequency: 9500, seconds: 0.022 });
      break;
    case "o":
      noise({ gain: 0.03, type: "highpass", frequency: 7500, seconds: 0.18 });
      break;
    case "t":
      thud({ from: 200, to: 75, seconds: 0.3, gain: 0.4 });
      break;
    // (the Aquarium battle's march, 2026-12-04) a dry snare, its wires rattling; a soft, round bass drum
    case "n":
      noise({ gain: 0.2, type: "bandpass", frequency: 3200, q: 0.7, seconds: 0.09 });
      noise({ gain: 0.05, type: "highpass", frequency: 5000, seconds: 0.14 });
      thud({ from: 210, to: 175, seconds: 0.05, gain: 0.18, wave: "triangle" });
      break;
    case "b":
      thud({ from: 110, to: 55, seconds: 0.25, gain: 0.45 });
      break;
    // (Saloon showdown 2, Jamie, 2026-12-04: the takes "have a higher pitch" than the first) the dry snare, darker:
    // lower, its wires quieter, more of the drum's body
    case "d":
      noise({ gain: 0.2, type: "bandpass", frequency: 1900, q: 0.8, seconds: 0.09 });
      noise({ gain: 0.01, type: "highpass", frequency: 4000, seconds: 0.1 });
      thud({ from: 200, to: 165, seconds: 0.06, gain: 0.24, wave: "triangle" });
      break;
    case "c":
      noise({ gain: 0.06, type: "highpass", frequency: 4500, seconds: 1.6, send: true });
      break;
    /*
      (the screens' 11-second takes, Jamie, 2026-12-06: Terminated industrial, dog-eat-dog)
      z  a distorted kick, crushed through a drive: the machine's
      m  a metal clang: a struck girder, inharmonic and low, into the hall
      p  a piston's steam: a hiss that opens and shuts
      q  a ghost snare, quiet (a breakbeat's in-between notes)
      u  a riser: noise sweeping up over a bar into the next downbeat (rising action)
      v  a fall: noise sweeping down over half a bar (the release)
    */
    case "z": {
      const osc = ctx.createOscillator();
      osc.frequency.setValueAtTime(180, start);
      osc.frequency.exponentialRampToValueAtTime(42, start + 0.25);
      const level = ctx.createGain();
      level.gain.setValueAtTime(0.9 * accent, start);
      level.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
      const shaper = ctx.createWaveShaper();
      shaper.curve = getDriveCurve(8);
      const push = ctx.createGain();
      push.gain.value = 6;
      const back = ctx.createGain();
      back.gain.value = 0.16;
      osc.connect(level).connect(push).connect(shaper).connect(back).connect(outs.dry);
      osc.start(start);
      osc.stop(start + 0.32);
      noise({ gain: 0.09, type: "highpass", frequency: 2500, seconds: 0.012 });
      break;
    }
    case "m": {
      const base = 160 + Math.random() * 30;
      [[1, 0.05, 0.7], [2.41, 0.04, 0.55], [3.87, 0.03, 0.4], [5.32, 0.02, 0.3], [7.1, 0.012, 0.2]].forEach(([ratio, gain, seconds]) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = base * ratio;
        const level = ctx.createGain();
        level.gain.setValueAtTime(gain * accent, start);
        level.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
        osc.connect(level).connect(outs.dry);
        if (outs.reverb) level.connect(outs.reverb);
        osc.start(start);
        osc.stop(start + seconds + 0.02);
      });
      noise({ gain: 0.1, type: "bandpass", frequency: 3200, q: 2, seconds: 0.05, send: true });
      break;
    }
    case "p":
      noise({ gain: 0.06, type: "highpass", frequency: 3000, seconds: stepSeconds * 2 });
      noise({ gain: 0.03, type: "bandpass", frequency: 900, q: 1, seconds: stepSeconds * 1.5 });
      break;
    case "q":
      noise({ gain: 0.07, type: "bandpass", frequency: 2100, q: 0.9, seconds: 0.06 });
      break;
    case "u":
    case "v": {
      const isUp = drum == "u";
      const seconds = stepSeconds * (isUp ? 16 : 8);
      const source = ctx.createBufferSource();
      source.buffer = getNoiseBuffer(ctx, "white");
      source.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.Q.value = 2.5;
      band.frequency.setValueAtTime(isUp ? 300 : 7000, start);
      band.frequency.exponentialRampToValueAtTime(isUp ? 7500 : 250, start + seconds);
      const level = ctx.createGain();
      level.gain.setValueAtTime(isUp ? 0.0001 : 0.07 * accent, start);
      level.gain.exponentialRampToValueAtTime(isUp ? 0.08 * accent : 0.0001, start + seconds);
      level.gain.linearRampToValueAtTime(0.0001, start + seconds + 0.02);
      source.connect(band).connect(level).connect(outs.dry);
      if (outs.reverb) level.connect(outs.reverb);
      source.start(start);
      source.stop(start + seconds + 0.05);
      break;
    }
    case "g": {
      const base = getFrequency(CYBER_BELL_NOTES[Math.floor(Math.random() * CYBER_BELL_NOTES.length)]);
      [[1, 0.07, 0.9], [2.76, 0.035, 0.5], [5.4, 0.02, 0.25], [8.93, 0.01, 0.15]].forEach(([ratio, gain, seconds]) => {
        const osc = ctx.createOscillator();
        osc.frequency.value = base * ratio;
        const level = ctx.createGain();
        level.gain.setValueAtTime(gain * accent, start);
        level.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
        osc.connect(level).connect(outs.dry);
        if (outs.echo) level.connect(outs.echo);
        osc.start(start);
        osc.stop(start + seconds + 0.02);
      });
      break;
    }
    default:
  }
};

// - - - a playing theme - - -

// (the shared tape: its settings, and its saturation, gentle: tanh, as loud as the plain sound for quiet parts, the
// peaks rounded off)
const TAPE = { wowDelay: 0.008, wowRate: 0.42, wowDepth: 0.0009, top: 9500, warmthDb: 1.5, hiss: 0.0035 };
const TAPE_CURVE = (() => {
  const curve = new Float32Array(2048);
  const drive = 0.9;
  for (let k = 0; k < curve.length; k++) curve[k] = Math.tanh(((k / (curve.length - 1)) * 2 - 1) * drive) / drive;
  return curve;
})();
// (the roar clips: the radio's gentle crush; where a roar's sound gets going, found once per recording; a roar backwards)
const ROAR_CRUSH = (() => {
  const curve = new Float32Array(1024);
  for (let k = 0; k < curve.length; k++) curve[k] = Math.round(((k / (curve.length - 1)) * 2 - 1) * 10) / 10;
  return curve;
})();
const roarAttacks = new WeakMap();
const getRoarAttack = buffer => {
  if (roarAttacks.has(buffer)) return roarAttacks.get(buffer);
  const data = buffer.getChannelData(0);
  let peak = 0;
  for (let k = 0; k < data.length; k += 16) peak = Math.max(peak, Math.abs(data[k]));
  let at = 0;
  for (let k = 0; k < data.length; k += 16) if (Math.abs(data[k]) > peak * 0.35) { at = k / buffer.sampleRate; break; }
  roarAttacks.set(buffer, at);
  return at;
};
// (a second of white noise, made once per context: the clips' tape hiss and clicks)
const hissBuffers = new WeakMap();
const getHissBuffer = ctx => {
  if (hissBuffers.has(ctx)) return hissBuffers.get(ctx);
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let k = 0; k < data.length; k++) data[k] = Math.random() * 2 - 1;
  hissBuffers.set(ctx, buffer);
  return buffer;
};
// (how loud a roar's first second and a half from its attack is, its RMS: the clips evened out across the recordings)
const roarLoudness = new WeakMap();
const getRoarLoudness = buffer => {
  if (roarLoudness.has(buffer)) return roarLoudness.get(buffer);
  const data = buffer.getChannelData(0);
  const from = Math.floor(getRoarAttack(buffer) * buffer.sampleRate);
  const to = Math.min(data.length, from + Math.floor(1.5 * buffer.sampleRate));
  let total = 0;
  for (let k = from; k < to; k++) total += data[k] * data[k];
  const rms = Math.sqrt(total / Math.max(1, to - from)) || 0.1;
  roarLoudness.set(buffer, rms);
  return rms;
};
const reversedRoars = new WeakMap();
const getReversed = (ctx, buffer) => {
  if (reversedRoars.has(buffer)) return reversedRoars.get(buffer);
  const copy = ctx.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) copy.getChannelData(channel).set(Array.from(buffer.getChannelData(channel)).reverse());
  reversedRoars.set(buffer, copy);
  return copy;
};

/*
  How far ahead the notes are set down. (Jamie, mobile playtest 7, M104: in a slowdown some notes came out louder and
  slower. A phone busy for longer than the look-ahead left the notes due in that time to be set down late, all at once,
  piled up. Now further ahead, and a note already past due by 'lateSeconds' is left out: the tune keeps its time.)
*/
const LOOK_AHEAD = { everyMs: 25, aheadSeconds: 0.4, lateSeconds: 0.03 };

/*
  The mixer (dev, /music: Jamie, 2026-12-03, to pick the parts of the title's cyber take to keep): 'muted' holds the
  layers turned off (getEventLayer's names), 'loop' a range of bars, [from, to] counted from 1, played over and over.
  Read as the music plays, so a change is heard within a beat. Empty in the game.
*/
export const MUSIC_MIXER = { muted: new Set(), loop: undefined, isTapeOff: false };
const DRUM_LAYERS = { k: "kick", s: "snare", r: "snare", h: "hats", o: "hats", g: "gamelan", c: "crash", t: "toms", n: "snare", b: "kick", d: "snare", z: "kick", m: "metal", p: "metal", q: "snare", u: "sweeps", v: "sweeps" };
export const getEventLayer = event => event.part == "drums" ? `drums:${DRUM_LAYERS[event.drum] || event.drum}` : event.part == "harmony" ? `harmony:${event.pattern || "chords"}` : event.part;
// the layers a theme has (in a style), in the order they're listed, and whether it has a roar
export const getThemeLayers = (id, style) => {
  const theme = getStyledTheme(THEMES[id], style);
  const { events } = compileTheme(theme, { style });
  const layers = [...new Set(events.flat().map(getEventLayer))];
  const chops = theme.roarChops || [];
  return [...layers, ...((theme.roarSteps || []).length ? ["roar"] : []), ...(chops.some(([, kind]) => kind != "scratch") ? ["roarChops"] : []), ...(chops.some(([, kind]) => kind == "scratch") ? ["scratches"] : [])];
};
const STYLE_LEVELS = { chip: 1, synth: 0.55, synthwave: 0.72, noir: 0.42, cyber: 0.7 }; // (noir: its booms and roar measured loud: 0.42, playtest 46) // (synthwave measured as loud as the others: offline renders, 2026-11-28)

// a hall (a convolver on noise dying away): made once for each length and context, and shared by the themes, not made
// again each time one starts. Made anew it was ~half a million random samples, and the browser readies a convolver's
// echo all at once as it's given one: a stall of up to a second on a slowed phone as each theme came in (Jamie, mobile
// playtest 6, M93: the first radio call's first seconds slow)
const rooms = new WeakMap();
const getRoom = (ctx, length, power) => {
  if (!rooms.has(ctx)) rooms.set(ctx, new Map());
  const made = rooms.get(ctx);
  const key = `${length} ${power}`;
  if (!made.has(key)) {
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      for (let k = 0; k < length; k++) data[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / length, power);
    }
    const room = ctx.createConvolver();
    room.buffer = impulse;
    made.set(key, room);
  }
  return made.get(key);
};

const DEV_PLAYERS = new Set(); // (dev: the themes scheduling now, for scripted checks)
class ThemePlayer {
  constructor(id, { style = getThemeStyle(id), isLight = false, isLooping, bars, intensity = 0 } = {}) {
    const theme = THEMES[id];
    // ('isOnce': a theme played once through, not looped: the screens' 11-second takes, each its whole arc. Jamie, 2026-12-06)
    if (isLooping === undefined) isLooping = !getStyledTheme(theme, style).isOnce;
    this.id = id;
    this.style = style;
    this.isLight = isLight;
    this.isLooping = isLooping;
    this.intensity = intensity;
    // a medley: each theme in turn, at its own tempo (the credits)
    // (a style's own take can drop the medley: the credits' cyber take, one tune. Jamie, 2026-12-03)
    this.sections = (getStyledTheme(theme, style).medley || [id]).map(sectionId => {
      const sectionTheme = getStyledTheme(THEMES[sectionId], style);
      const compiled = compileTheme(sectionTheme, { isLight, style });
      const length = bars ? Math.min(bars * 16, compiled.length) : compiled.length;
      return { theme: sectionTheme, ...compiled, length, stepSeconds: 60 / sectionTheme.bpm / 4, voices: { ...VOICES[style], ...((sectionTheme.voices || {})[style] || {}) } };
    });
    this.sectionIndex = 0;
    this.step = 0;
    this.lastMidi = {};
    // (the two styles about as loud as each other; and the theme's volume in this scene, from the Sound (dev) panel)
    // ('gain': a theme's own, measured against the others: the radar's dance take, playtest 46; or a style's take's own:
    // the teammate's cyber take, 2026-12-03)
    this.themeGain = getStyledTheme(theme, style).gain || 1;
    this.level = (STYLE_LEVELS[style] || 1) * this.themeGain * getSoundVolume(`music:${id}`);
  }

  start(fadeSeconds = 1.2) {
    const ctx = getAudio();
    const nodes = getAudioNodes();
    if (!ctx || !nodes) return false;
    this.connect(ctx, nodes.music, fadeSeconds);
    this.isRunning = true;
    if (import.meta.env && import.meta.env.DEV) DEV_PLAYERS.add(this);
    this.timer = setInterval(() => this.schedule(), LOOK_AHEAD.everyMs);
    this.schedule();
    return true;
  }

  // (an OfflineAudioContext: the theme's first 'seconds', to check it renders and how loud)
  renderInto(ctx, dest, seconds) {
    this.connect(ctx, dest, 0.02);
    this.isRunning = true;
    this.scheduleUntil(seconds);
  }

  connect(ctx, dest, fadeSeconds) {
    this.ctx = ctx;
    this.out = ctx.createGain();
    this.out.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.out.gain.exponentialRampToValueAtTime(this.level, ctx.currentTime + Math.max(fadeSeconds, 0.02));
    this.connectTape(ctx, dest);
    this.outs = { dry: this.out };
    if (this.style == "synth" || this.style == "synthwave" || this.style == "noir" || this.style == "cyber") {
      // (noir: synthwave's chain, its hall longer still and its echo slower, a dotted quarter; cyber: synthwave's)
      const isNoir = this.style == "noir";
      const isWave = this.style == "synthwave" || isNoir || this.style == "cyber";
      const echo = ctx.createDelay(2);
      echo.delayTime.value = (60 / this.sections[0].theme.bpm) * (isNoir ? 1.5 : 0.75); // (a dotted eighth)
      const back = ctx.createGain();
      back.gain.value = isWave ? 0.42 : 0.3; // (synthwave's echo longer)
      const echoLevel = ctx.createGain();
      echoLevel.gain.value = isWave ? 0.3 : 0.35;
      echo.connect(back).connect(echo);
      echo.connect(echoLevel).connect(this.out);
      const length = Math.floor(ctx.sampleRate * (isNoir ? 5.5 : isWave ? 3 : 1.8)); // (synthwave's: a big hall)
      const room = getRoom(ctx, length, isWave ? 2.4 : 3);
      // (the hall is shared: this theme sends into it, and takes what comes out of it, until it stops)
      const send = ctx.createGain();
      send.connect(room);
      const roomLevel = ctx.createGain();
      roomLevel.gain.value = isNoir ? 0.45 : isWave ? 0.32 : 0.4;
      room.connect(roomLevel).connect(this.out);
      this.roomLinks = { room, send, roomLevel };
      this.outs.echo = echo;
      this.outs.reverb = send;
      // synthwave's chorus: a short delay swaying, mixed in beside the dry sound (the pads' and arps' width)
      if (isWave) {
        const chorus = ctx.createDelay(0.05);
        chorus.delayTime.value = 0.014;
        const sway = ctx.createOscillator();
        const depth = ctx.createGain();
        sway.frequency.value = 0.7;
        depth.gain.value = 0.004;
        sway.connect(depth).connect(chorus.delayTime);
        sway.start();
        const chorusLevel = ctx.createGain();
        chorusLevel.gain.value = 0.6;
        chorus.connect(chorusLevel).connect(this.out);
        this.outs.chorus = chorus;
        this.chorusSway = sway;
      }
    }
    this.nextTime = ctx.currentTime + 0.08;
  }

  /*
    The shared tape (Jamie, 2026-12-03: one musical world, not art of different styles side by side; the anchor,
    Passengers' "One Minute Warning"): every theme, in every style, played back off the same worn tape: a slow wow in
    the pitch, a little warm saturation, the top rolled off, a touch more low warmth, and a faint hiss under it. Light,
    so each theme stays itself; the /music mixer can switch it off to compare (MUSIC_MIXER.isTapeOff).
  */
  connectTape(ctx, dest) {
    const wow = ctx.createDelay(0.05);
    wow.delayTime.value = TAPE.wowDelay;
    const wowLfo = ctx.createOscillator();
    const wowDepth = ctx.createGain();
    wowLfo.frequency.value = TAPE.wowRate;
    wowDepth.gain.value = TAPE.wowDepth;
    wowLfo.connect(wowDepth).connect(wow.delayTime);
    wowLfo.start();
    const drive = ctx.createWaveShaper();
    drive.curve = TAPE_CURVE;
    drive.oversample = "2x";
    const top = ctx.createBiquadFilter();
    top.type = "lowpass";
    top.frequency.value = TAPE.top;
    top.Q.value = 0.5;
    const warmth = ctx.createBiquadFilter();
    warmth.type = "lowshelf";
    warmth.frequency.value = 160;
    warmth.gain.value = TAPE.warmthDb;
    const tape = ctx.createGain();
    const plain = ctx.createGain();
    this.isTapeOff = MUSIC_MIXER.isTapeOff;
    tape.gain.value = this.isTapeOff ? 0 : 1;
    plain.gain.value = this.isTapeOff ? 1 : 0;
    this.out.connect(wow).connect(drive).connect(top).connect(warmth).connect(tape).connect(dest);
    this.out.connect(plain).connect(dest);
    const hiss = ctx.createBufferSource();
    hiss.buffer = getHissBuffer(ctx);
    hiss.loop = true;
    const hissBand = ctx.createBiquadFilter();
    hissBand.type = "bandpass";
    hissBand.frequency.value = 6000;
    hissBand.Q.value = 0.4;
    const hissLevel = ctx.createGain();
    hissLevel.gain.value = TAPE.hiss;
    // (the hiss into the theme's own fader, so it fades with it; off with the tape)
    const hissSwitch = ctx.createGain();
    hissSwitch.gain.value = this.isTapeOff ? 0 : 1;
    hiss.connect(hissBand).connect(hissLevel).connect(hissSwitch).connect(this.out);
    hiss.start();
    this.tape = { tape, plain, hissSwitch, sources: [wowLfo, hiss] };
  }

  // (the mixer's tape switch, heard within a beat)
  updateTape() {
    if (!this.tape || this.isTapeOff == MUSIC_MIXER.isTapeOff) return;
    this.isTapeOff = MUSIC_MIXER.isTapeOff;
    const now = this.ctx.currentTime;
    this.tape.tape.gain.setTargetAtTime(this.isTapeOff ? 0 : 1, now, 0.03);
    this.tape.plain.gain.setTargetAtTime(this.isTapeOff ? 1 : 0, now, 0.03);
    this.tape.hissSwitch.gain.setTargetAtTime(this.isTapeOff ? 0 : 1, now, 0.03);
  }

  schedule() {
    this.updateTape();
    this.scheduleUntil(this.ctx.currentTime + LOOK_AHEAD.aheadSeconds);
  }

  scheduleUntil(endTime) {
    const ctx = this.ctx;
    while (this.isRunning && this.nextTime < endTime) {
      const section = this.sections[this.sectionIndex];
      const { theme, stepSeconds, voices } = section;
      const swing = this.step % 4 == 2 ? (theme.swing || 0) * stepSeconds : 0;
      /*
        'wobble' (the Aquarium battle, Jamie, 2026-12-04: "like a bike with two differently size tires or mishapen tires
        so the bike is all over the place"): two bumps going round at different sizes (in sixteenths, 'periods'), each
        pushing the notes early or late ('timing', of a sixteenth) and louder or softer ('level'); they drift in and out
        of line, so the beat lurches unevenly but the same way each time round
      */
      const bump = theme.wobble ? getWobble(theme.wobble, this.step) : 0;
      const at = this.nextTime + swing + (theme.wobble ? bump * theme.wobble.timing * stepSeconds : 0);
      const wobbleGain = theme.wobble ? Math.max(0.3, 1 + bump * theme.wobble.level) : 1;
      /*
        'loose' (Saloon showdown 2, Jamie, 2026-12-04: "more loose and wilder"): each note a little early or late and
        louder or softer, its own amount (a chord's notes apart: rolled, sloppy), the same each time round
      */
      const getLoose = event => {
        if (!theme.loose) return [0, 1];
        const seed = Math.sin(this.step * 12.9898 + (event.midi || event.drum.charCodeAt(0)) * 78.233) * 43758.5453;
        const r = seed - Math.floor(seed);
        const seed2 = Math.sin(this.step * 39.346 + (event.midi || 7) * 11.135) * 24634.6345;
        const r2 = seed2 - Math.floor(seed2);
        return [(r - 0.4) * theme.loose.timing * stepSeconds, 1 + (r2 - 0.5) * 2 * theme.loose.level];
      };
      // (a Kaiju's roar, in the music: 'roarSteps', noir's title. Jamie, playtest 46)
      // (the mixer's loop: back to its first bar once past its last, or straight there from outside it)
      const loop = MUSIC_MIXER.loop;
      if (loop && this.sections.length == 1 && (this.step < (loop[0] - 1) * 16 || this.step >= Math.min(loop[1] * 16, section.length))) this.step = Math.min((loop[0] - 1) * 16, section.length - 1);
      this.position = { bar: Math.floor(this.step / 16) + 1, bars: Math.ceil(section.length / 16), at };
      const isLate = at < ctx.currentTime - LOOK_AHEAD.lateSeconds;
      if (!isLate && (theme.roarSteps || []).includes(this.step) && !MUSIC_MIXER.muted.has("roar")) this.playRoar(at, { isElectronic: this.style == "cyber", stepSeconds });
      (isLate ? [] : theme.roarChops || []).forEach(([step, kind, pattern]) => step == this.step && !MUSIC_MIXER.muted.has(kind == "scratch" ? "scratches" : "roarChops") && this.playRoarChop(at, kind, stepSeconds, pattern));
      section.events[this.step].forEach(event => {
        if (isLate) return;
        if (event.layer == "intense" && this.intensity < 1) return;
        if (event.layer == "calm" && this.intensity >= 1) return;
        if (MUSIC_MIXER.muted.size && MUSIC_MIXER.muted.has(getEventLayer(event))) return;
        const [looseAt] = getLoose(event);
        if (event.part == "drums") {
          if (event.isFlam) playDrum(ctx, this.outs, this.style, event.drum, at + looseAt - 0.03, false, stepSeconds);
          return playDrum(ctx, this.outs, this.style, event.drum, at + looseAt, event.isAccent || (theme.wobble && bump > 0.6), stepSeconds);
        }
        const harmonyStyle = event.pattern || (event.layer == "intense" ? theme.intense.harmony : theme.harmony);
        const instrument = event.part == "harmony" ? (voices[harmonyStyle] || voices.harmony) : voices[event.part];
        const glideFrom = event.isGlide ? this.lastMidi[event.part] : undefined;
        // ('staccato': the notes cut short, all but the counter-melody's: the Aquarium battle, Jamie, 2026-12-04)
        // ('leadStaccato': the tune's notes only, bouncing on top of the rest: the trailer's takes, Jamie, 2026-12-11)
        const cut = theme.staccato && event.part != "counter" ? theme.staccato : theme.leadStaccato && event.part == "lead" ? theme.leadStaccato : 1;
        /*
          'graceNotes' (the Aquarium battle's drunk march, from Jamie's reference): a finger slipping onto the key a half
          step below, just before: the tune's notes on the beat; the left hand's chords on the steps given (a crushed
          cluster)
        */
        const grace = theme.graceNotes;
        if (grace && ((event.part == "lead" && this.step % 4 == 0) || (event.part == "harmony" && (grace.harmonySteps || []).includes(this.step % 16)))) {
          playNote(ctx, this.outs, instrument, event.midi - 1, at + looseAt - 0.04, 0.05, { gainScale: 0.5 * wobbleGain });
        }
        playNote(ctx, this.outs, instrument, event.midi, at + looseAt, event.steps * stepSeconds * (event.part == "lead" ? 0.95 : 0.9) * cut, { glideFrom, gainScale: (event.isChord ? 0.8 : 1) * wobbleGain * getLoose(event)[1] });
        this.lastMidi[event.part] = event.midi;
      });
      this.nextTime += stepSeconds;
      this.step++;
      if (this.step >= section.length) {
        this.step = 0;
        this.sectionIndex++;
        if (this.sectionIndex >= this.sections.length) {
          this.sectionIndex = 0;
          if (!this.isLooping) {
            this.stop(0.6, (this.nextTime - ctx.currentTime));
            if (this.onEnd) this.onEnd();
            return;
          }
        }
      }
    }
  }

  setIntensity(intensity) {
    this.intensity = intensity;
  }

  /*
    one of the recorded roars, the deep ones, into the theme's own output and hall (none till they've loaded).
    'isElectronic' (cyber's, Jamie, playtest 47: the roar clearly electronic in parts): it starts as itself, then
    crossfades into a crushed copy (a bit-crusher, ring-modulated, a sweeping resonant filter) chopped on the beat's
    sixteenths; at the lift (not the first step) it's the electronic one all through
  */
  playRoar(at, { isElectronic = false, stepSeconds = 0.12 } = {}) {
    preloadSamples();
    const ids = ["kaiju-roar-3", "kaiju-roar-4", "kaiju-roar-6", "kaiju-roar-1"].filter(id => getSampleBuffer(id));
    if (!ids.length || !this.ctx) return;
    const ctx = this.ctx;
    const buffer = getSampleBuffer(ids[Math.floor(Math.random() * ids.length)]);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = 0.85 / (this.level || 1) * getSoundVolume(`music:${this.id}`);
    const level = ctx.createGain();
    level.gain.value = gain;
    if (!isElectronic) {
      source.connect(level).connect(this.out);
      if (this.outs.reverb) level.connect(this.outs.reverb);
      source.start(at);
      return;
    }
    const seconds = buffer.duration;
    const isAllElectronic = this.step > 0;
    // the raw roar, fading out by half way (none at the lift)
    const raw = ctx.createGain();
    raw.gain.setValueAtTime(isAllElectronic ? 0.0001 : 1, at);
    if (!isAllElectronic) {
      raw.gain.setValueAtTime(1, at + seconds * 0.3);
      raw.gain.linearRampToValueAtTime(0.0001, at + seconds * 0.55);
    }
    source.connect(raw).connect(level);
    // the electronic: crushed, ring-modulated, filtered, chopped
    const crush = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let k = 0; k < curve.length; k++) curve[k] = Math.round(((k / (curve.length - 1)) * 2 - 1) * 6) / 6;
    crush.curve = curve;
    const ring = ctx.createGain();
    ring.gain.value = 0;
    const carrier = ctx.createOscillator();
    carrier.type = "square";
    carrier.frequency.value = 55;
    carrier.connect(ring.gain);
    const sweep = ctx.createBiquadFilter();
    sweep.type = "bandpass";
    sweep.Q.value = 6;
    sweep.frequency.setValueAtTime(400, at);
    sweep.frequency.exponentialRampToValueAtTime(2600, at + seconds);
    const chop = ctx.createGain();
    const electric = ctx.createGain();
    electric.gain.setValueAtTime(isAllElectronic ? 1.6 : 0.0001, at);
    if (!isAllElectronic) {
      electric.gain.setValueAtTime(0.0001, at + seconds * 0.25);
      electric.gain.linearRampToValueAtTime(1.6, at + seconds * 0.5);
    }
    for (let t = 0, k = 0; t < seconds; t += stepSeconds, k++) chop.gain.setValueAtTime(k % 4 == 3 ? 0 : 1, at + t);
    source.connect(crush).connect(ring).connect(sweep).connect(chop).connect(electric).connect(level);
    level.connect(this.out);
    if (this.outs.echo) electric.connect(this.outs.echo);
    if (this.outs.reverb) level.connect(this.outs.reverb);
    source.start(at);
    carrier.start(at);
    carrier.stop(at + seconds + 0.1);
  }

  /*
    'roarChops' (cyber's title, Jamie, 2026-12-03): roar clips laid over the music the way 90s records dropped in tape
    and film clips (Built to Spill's "Lie for a Lie", Beirut's "Nantes", Ghost in the Shell's "One Minute Warning"):
    rough, not tidy. Each is a stretch of a real roar at its own pitch or lower (never sped up), through a small
    speaker's band, a tape's wow in it, a little hiss, a touch late or early of the beat, and cut off as a splice is.
    (The first take's sped-up yips, stutters and gates were too modern, "too squee": gone.) Kinds:
      clip     a second or so of roar off a tape, cut off sharp
      radio    a shorter one as if through a TV or radio: a narrow band, a little crushed, a click either side
      doubled  two copies of one clip a hair apart, the second a little slower (two tapes not quite in sync)
      slowed   a roar at half speed under the music, dark, swelling in and out into the hall (Eno)
      reverse  the roar backwards, swelling into the next downbeat (it ends a bar after it starts)
      scratch  a DJ scratching a bit of the roar on a record (the Kaiju fight's, Jamie, 2026-12-03: "add dj scratches"):
               'pattern' in sixteenths, 'f' pushed forward, 'b' pulled back, 'c' a chirp (forward, the fader cut
               half way), 'F' / 'B' an eighth long, '.' nothing
  */
  playRoarChop(at, kind, stepSeconds = 0.12, pattern = "fbfb") {
    preloadSamples();
    const ids = ["kaiju-roar-3", "kaiju-roar-4", "kaiju-roar-6", "kaiju-roar-1"].filter(id => getSampleBuffer(id));
    if (!ids.length || !this.ctx) return;
    const ctx = this.ctx;
    const buffer = getSampleBuffer(ids[Math.floor(Math.random() * ids.length)]);
    const attack = getRoarAttack(buffer);
    const beat = stepSeconds * 4;
    // (loose: a clip lands a little off the grid, as a hand on a tape deck would)
    const when = kind == "reverse" || kind == "scratch" ? at : at + (Math.random() - 0.3) * 0.06;
    // (each kind's level, measured against the music in offline renders)
    const KIND_GAIN = { clip: 1.6, radio: 3, doubled: 1.1, slowed: 0.9, reverse: 6, scratch: 1.3 };
    const level = ctx.createGain();
    level.gain.value = (0.8 * (KIND_GAIN[kind] || 1) * Math.min(4, 0.12 / getRoarLoudness(buffer))) / (this.level || 1) * getSoundVolume(`music:${this.id}`);
    level.connect(this.out);
    if (this.outs.echo && kind != "slowed") level.connect(this.outs.echo);
    if (this.outs.reverb) level.connect(this.outs.reverb);
    // the speaker: a band, and for the radio a little crush
    const low = ctx.createBiquadFilter();
    low.type = "highpass";
    low.frequency.value = kind == "radio" ? 500 : kind == "slowed" ? 40 : 220;
    const high = ctx.createBiquadFilter();
    high.type = "lowpass";
    high.frequency.value = kind == "radio" ? 2300 : kind == "slowed" ? 1100 : 3600;
    const input = low;
    if (kind == "radio") {
      const crush = ctx.createWaveShaper();
      crush.curve = ROAR_CRUSH;
      low.connect(crush).connect(high);
    } else low.connect(high);
    high.connect(level);
    // a stretch of the roar from 'offset', 'seconds' long, at 'rate', its pitch wobbling like a tape; 'fade' in/out
    const play = (time, offset, seconds, rate, { fadeIn = 0.006, fadeOut = 0.008, gain = 1, buffer: from = buffer } = {}) => {
      const source = ctx.createBufferSource();
      source.buffer = from;
      source.playbackRate.value = rate;
      const wow = ctx.createOscillator();
      const wowDepth = ctx.createGain();
      wow.frequency.value = 0.5 + Math.random() * 0.6;
      wowDepth.gain.value = 14;
      wow.connect(wowDepth).connect(source.detune);
      const shape = ctx.createGain();
      shape.gain.setValueAtTime(0.0001, time);
      shape.gain.linearRampToValueAtTime(gain, time + fadeIn);
      shape.gain.setValueAtTime(gain, time + Math.max(fadeIn, seconds - fadeOut));
      shape.gain.linearRampToValueAtTime(0.0001, time + seconds);
      source.connect(shape).connect(input);
      source.start(time, Math.max(0, Math.min(offset, from.duration - 0.1)));
      source.stop(time + seconds + 0.02);
      wow.start(time);
      wow.stop(time + seconds + 0.02);
    };
    // a tape's hiss under a clip, and the radio's clicks
    const hiss = (time, seconds, gain) => {
      const noise = ctx.createBufferSource();
      noise.buffer = getHissBuffer(ctx);
      const band = ctx.createBiquadFilter();
      band.type = "highpass";
      band.frequency.value = 4000;
      const shape = ctx.createGain();
      shape.gain.setValueAtTime(0.0001, time);
      shape.gain.linearRampToValueAtTime(gain, time + 0.01);
      shape.gain.setValueAtTime(gain, time + seconds - 0.01);
      shape.gain.linearRampToValueAtTime(0.0001, time + seconds);
      noise.connect(band).connect(shape).connect(level);
      noise.start(time);
      noise.stop(time + seconds + 0.02);
    };
    const click = time => {
      const noise = ctx.createBufferSource();
      noise.buffer = getHissBuffer(ctx);
      const shape = ctx.createGain();
      shape.gain.setValueAtTime(0.25, time);
      shape.gain.exponentialRampToValueAtTime(0.0001, time + 0.012);
      noise.connect(shape).connect(level);
      noise.start(time);
      noise.stop(time + 0.02);
    };
    const pick = (from, to) => from + Math.random() * (to - from);
    if (kind == "scratch") {
      // one stroke: 'length' seconds of the record crossed in 'seconds', the hand's speed rising and falling (a sine),
      // forward or (the roar reversed) back; a chirp's fader cut half way
      const length = 0.2;
      const reversed = getReversed(ctx, buffer);
      const stroke = (time, seconds, isBack, isChirp) => {
        const source = ctx.createBufferSource();
        source.buffer = isBack ? reversed : buffer;
        const peak = (length * Math.PI) / (2 * seconds);
        const curve = new Float32Array(32).map((_, k) => Math.max(0.02, peak * Math.sin((Math.PI * (k + 0.5)) / 32)));
        source.playbackRate.setValueCurveAtTime(curve, time, seconds);
        const fader = ctx.createGain();
        fader.gain.setValueAtTime(0.0001, time);
        fader.gain.linearRampToValueAtTime(1, time + 0.004);
        fader.gain.setValueAtTime(1, time + seconds * (isChirp ? 0.45 : 0.92));
        fader.gain.linearRampToValueAtTime(0.0001, time + seconds * (isChirp ? 0.5 : 1));
        source.connect(fader).connect(input);
        source.start(time, isBack ? Math.max(0, buffer.duration - attack - length) : attack);
        source.stop(time + seconds + 0.02);
      };
      [...pattern].forEach((mark, k) => {
        const time = at + k * stepSeconds;
        if (mark == "f" || mark == "c") stroke(time, stepSeconds, false, mark == "c");
        if (mark == "b") stroke(time, stepSeconds, true, false);
        if (mark == "F") stroke(time, stepSeconds * 2, false, false);
        if (mark == "B") stroke(time, stepSeconds * 2, true, false);
      });
    } else if (kind == "clip") {
      const seconds = pick(beat * 1.5, beat * 2.5);
      play(when, attack + pick(0, 0.2), seconds, pick(0.9, 1));
      hiss(when, seconds, 0.02);
    } else if (kind == "radio") {
      const seconds = pick(beat, beat * 1.5);
      click(when);
      play(when, attack + pick(0.1, 0.4), seconds, pick(0.92, 1));
      hiss(when, seconds, 0.035);
      click(when + seconds);
    } else if (kind == "doubled") {
      const seconds = beat * 2;
      const offset = attack + pick(0, 0.15);
      play(when, offset, seconds, 1, { gain: 0.8 });
      play(when + 0.028, offset, seconds, 0.97, { gain: 0.7 });
      hiss(when, seconds, 0.02);
    } else if (kind == "slowed") {
      const seconds = Math.min(beat * 8, (buffer.duration - attack) / 0.5);
      play(when, Math.max(0, attack - 0.1), seconds, 0.5, { fadeIn: beat * 1.5, fadeOut: beat * 3 });
    } else if (kind == "reverse") {
      const reversed = getReversed(ctx, buffer);
      const seconds = Math.min(beat * 4, buffer.duration - 0.05);
      // (the reversed roar's tail is its start: from a bar's worth before its attack, so it lands on the downbeat)
      const source = ctx.createBufferSource();
      source.buffer = reversed;
      const shape = ctx.createGain();
      shape.gain.setValueAtTime(0.0001, at);
      shape.gain.exponentialRampToValueAtTime(1, at + seconds);
      shape.gain.linearRampToValueAtTime(0.0001, at + seconds + 0.02);
      source.connect(shape).connect(input);
      source.start(at, Math.max(0, buffer.duration - attack - seconds - 0.1));
      source.stop(at + seconds + 0.04);
    }
  }

  stop(fadeSeconds = 1.2, afterSeconds = 0) {
    DEV_PLAYERS.delete(this);
    clearInterval(this.timer);
    this.timer = undefined;
    this.isRunning = false;
    if (!this.ctx || !this.out) return;
    const at = this.ctx.currentTime + afterSeconds;
    const out = this.out;
    out.gain.cancelScheduledValues(at);
    out.gain.setValueAtTime(Math.max(out.gain.value, 0.0001), at);
    out.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(fadeSeconds, 0.02));
    const sway = this.chorusSway;
    const tapeSources = this.tape ? this.tape.sources : [];
    const roomLinks = this.roomLinks;
    setTimeout(() => {
      out.disconnect();
      if (sway) sway.stop();
      tapeSources.forEach(source => source.stop());
      if (roomLinks) {
        try { roomLinks.send.disconnect(); roomLinks.room.disconnect(roomLinks.roomLevel); } catch { /* (gone) */ }
      }
    }, (afterSeconds + fadeSeconds) * 1000 + 600);
  }
}

/*
  A once-through theme played from a recording (Jamie, 2026-12-10, U10: the Recruited and Terminated takes slowed with
  the screen): the six takes are recorded once (rendered in a browser, recordMusic, then made MP3s:
  public/sounds/music/, listed in musicRecordings.json with the style each was recorded in and the gain that undoes its
  levelling) and played as one recording, as the touch sound effects are. A busy frame can't make it drag: no notes are
  set down while it plays. Rendering them in the page instead took 5-12 s each and stalled the screen while their notes
  were set down. A take whose style has since changed (the /music picks, the dev panel) plays live, as before.
  The same calls as a ThemePlayer's: start, stop, setIntensity (nothing to change), its level and 'out'.
*/
const RECORD = { tailSeconds: 2.5, keep: 2 }; // (its echo and hall ringing out after the last note; how many kept)
const recorded = new Map(); // key: AudioBuffer, or a Promise while it renders or loads
const recordedGains = new Map(); // key: the gain that undoes a file's levelling
class RecordedPlayer {
  constructor(id, { style = getThemeStyle(id), isLight = false, intensity = 0 } = {}, buffer) {
    this.id = id;
    this.style = style;
    this.isLight = isLight;
    this.intensity = intensity;
    this.buffer = buffer;
    this.isLooping = false;
    this.themeGain = getStyledTheme(THEMES[id], style).gain || 1;
    this.level = (STYLE_LEVELS[style] || 1) * this.themeGain * getSoundVolume(`music:${id}`);
    this.fileGain = recordedGains.get(getKey(id, { isLight, style })) || 1;
  }

  start(fadeSeconds = 1.2) {
    const ctx = getAudio();
    const nodes = getAudioNodes();
    if (!ctx || !nodes) return false;
    this.ctx = ctx;
    this.fileOut = ctx.createGain();
    this.fileOut.gain.value = this.fileGain;
    this.out = ctx.createGain();
    this.out.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.out.gain.exponentialRampToValueAtTime(Math.max(this.level, 0.0001), ctx.currentTime + Math.max(fadeSeconds, 0.02));
    this.out.connect(nodes.music);
    this.source = ctx.createBufferSource();
    this.source.buffer = this.buffer;
    this.source.connect(this.fileOut).connect(this.out);
    this.source.start(ctx.currentTime + 0.02);
    this.isRunning = true;
    this.source.onended = () => { this.isRunning = false; };
    return true;
  }

  setIntensity(intensity) {
    this.intensity = intensity;
  }

  stop(fadeSeconds = 1.2) {
    this.isRunning = false;
    if (!this.ctx || !this.out) return;
    const at = this.ctx.currentTime;
    const { out, source } = this;
    out.gain.cancelScheduledValues(at);
    out.gain.setValueAtTime(Math.max(out.gain.value, 0.0001), at);
    out.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(fadeSeconds, 0.02));
    setTimeout(() => {
      try { source.stop(); } catch { /* (already ended) */ }
      out.disconnect();
    }, fadeSeconds * 1000 + 100);
  }
}

/*
  Record a once-through theme ahead (RecordedPlayer). Its notes are set down all at once here, so call it when the screen
  is quiet; the rendering itself runs off the main thread. Resolves once it's ready (or at once if it can't be: it then
  plays live, as before).
*/
export const recordMusic = (id, options = {}) => {
  const ctx = getAudio();
  const Offline = typeof window != "undefined" && (window.OfflineAudioContext || window.webkitOfflineAudioContext);
  if (!ctx || !Offline || !THEMES[id]) return Promise.resolve();
  const key = getKey(id, options);
  if (recorded.has(key)) return Promise.resolve(recorded.get(key));
  const player = new ThemePlayer(id, { ...options, isLooping: false });
  if (!getStyledTheme(THEMES[id], player.style).isOnce) return Promise.resolve(); // (only the once-through takes)
  const seconds = player.sections.reduce((sum, { length, stepSeconds }) => sum + length * stepSeconds, 0) + RECORD.tailSeconds;
  const offline = new Offline(2, Math.ceil(seconds * ctx.sampleRate), ctx.sampleRate);
  player.level = 1; // (the volume is the RecordedPlayer's own, so the Sound panel's changes still reach it)
  try {
    player.renderInto(offline, offline.destination, seconds);
  } catch {
    return Promise.resolve();
  }
  const rendering = new Promise(resolve => {
    offline.oncomplete = event => resolve(event.renderedBuffer);
    const started = offline.startRendering();
    if (started && started.then) started.then(resolve, () => resolve(undefined));
  }).then(buffer => {
    if (buffer) recorded.set(key, buffer);
    else recorded.delete(key);
    return buffer;
  });
  recorded.set(key, rendering);
  // (only the newest few kept: a buffer is a few MB)
  while (recorded.size > RECORD.keep) recorded.delete(recorded.keys().next().value);
  return rendering;
};

/*
  A take's recording loaded ahead (musicRecordings.json): fetched (the game's loader has most likely fetched it already)
  and decoded, ready for playMusic. Nothing if there's no recording of it in the style it plays in now.
*/
export const loadRecordedMusic = id => {
  const file = MUSIC_RECORDINGS[id];
  const ctx = getAudio();
  if (!file || !ctx || getThemeStyle(id) != file.style) return Promise.resolve();
  const key = getKey(id);
  if (recorded.has(key)) return Promise.resolve(recorded.get(key));
  const loading = fetch(file.url)
    .then(response => response.arrayBuffer())
    .then(bytes => new Promise(resolve => ctx.decodeAudioData(bytes, resolve, () => resolve(undefined))))
    .catch(() => undefined)
    .then(buffer => {
      if (buffer) {
        recorded.set(key, buffer);
        recordedGains.set(key, file.gain || 1);
      } else recorded.delete(key);
      return buffer;
    });
  recorded.set(key, loading);
  while (recorded.size > RECORD.keep) recorded.delete(recorded.keys().next().value);
  return loading;
};

// - - - what the game calls - - -

let current; // { key, player }
let wanted; // what to play once sound may start: { id, options }

const getKey = (id, { isLight = false, style } = {}) => `${id}|${isLight ? "light" : ""}|${style || getThemeStyle(id)}`;

// crossfade to a theme (or to silence, with undefined). the same one already playing goes on as it is
export const playMusic = (id, options = {}) => {
  wanted = id ? { id, options } : undefined;
  if (!id) {
    if (current) current.player.stop(options.fadeSeconds ?? 1.2);
    current = undefined;
    return;
  }
  if (!THEMES[id]) return;
  const key = getKey(id, options);
  if (current && current.key == key) {
    if (options.intensity !== undefined) current.player.setIntensity(options.intensity);
    return;
  }
  const ready = recorded.get(key);
  const player = typeof AudioBuffer != "undefined" && ready instanceof AudioBuffer ? new RecordedPlayer(id, options, ready) : new ThemePlayer(id, options); // (recorded ahead: recordMusic)
  if (!player.start(options.fadeSeconds ?? 1.2)) return; // (no sound yet: it starts on the first press, below)
  if (current) current.player.stop(options.fadeSeconds ?? 1.2);
  current = { key, player, options };
  noteHeard(`music:${id}`);
};
export const stopMusic = (fadeSeconds = 1.2) => playMusic(undefined, { fadeSeconds });
// what's playing: its id, and whether it's the light take or tense (the dev panel's)
export const getCurrentMusicInfo = () => current && { id: current.player.id, style: current.player.style, isLight: current.player.isLight, intensity: current.player.intensity };
// the style override changed, or a theme's picked style: the theme playing goes over to it (a quick crossfade)
export const refreshMusicStyle = () => {
  if (!current) return;
  const { player, options } = current;
  playMusic(player.id, { ...options, style: undefined, intensity: player.intensity, fadeSeconds: 0.4 });
};
export const getCurrentMusic = () => (current ? current.player.id : undefined);
// the bar playing now, of how many (the mixer's counter): { bar, bars }
export const getMusicPosition = () => {
  const position = current && current.player.position;
  return position ? { bar: position.bar, bars: position.bars } : undefined;
};

// the tense layer: 0 calm, 1 tense (the ghost rings, the flood, the door near)
export const setMusicIntensity = intensity => {
  if (wanted) wanted.options = { ...wanted.options, intensity };
  if (current) current.player.setIntensity(intensity);
};

// a theme's opening bars over the music, the music turned down under it (an Agent showing: Jamie)
let stingUntil = 0;
export const playMusicSting = (id, { bars = 2 } = {}) => {
  const ctx = getAudio();
  if (!ctx || !THEMES[id] || Date.now() < stingUntil || getCurrentMusic() == id) return; // (not over its own theme)
  const player = new ThemePlayer(id, { isLooping: false, bars });
  if (!player.start(0.05)) return;
  const seconds = bars * 16 * (60 / getStyledTheme(THEMES[id], player.style).bpm / 4);
  stingUntil = Date.now() + seconds * 1000 + 1500;
  // (let go once played and its echo has rung out: it shares the themes' hall, so it mustn't stay on it)
  setTimeout(() => player.stop(1), (seconds + 3) * 1000);
  if (current && current.player.out) {
    const gain = current.player.out.gain;
    gain.setTargetAtTime(0.2 * current.player.level, ctx.currentTime, 0.1);
    gain.setTargetAtTime(current.player.level, ctx.currentTime + seconds, 0.4);
  }
};

// a theme's first 'seconds' into a given context (an OfflineAudioContext: the checks)
export const renderMusicInto = (id, style, ctx, dest, seconds, options = {}) => new ThemePlayer(id, { ...options, style }).renderInto(ctx, dest, seconds);

// for the /music review: one theme, now, in a style; stopped by stopMusic
export const previewMusic = (id, style, options = {}) => playMusic(id, { ...options, style, fadeSeconds: 0.3 });

// a theme's volume changed in the Sound (dev) panel, or the scene did: the theme playing goes to its level there
onSoundVolumes(() => {
  if (!current || !current.player.out || !current.player.ctx) return;
  const player = current.player;
  noteHeard(`music:${player.id}`);
  const level = (STYLE_LEVELS[player.style] || 1) * (player.themeGain || 1) * getSoundVolume(`music:${player.id}`);
  if (Math.abs(level - player.level) < 0.001) return;
  player.level = level;
  player.out.gain.setTargetAtTime(Math.max(level, 0.0001), player.ctx.currentTime, 0.1);
});

// (dev: what's playing, for scripted checks)
if (import.meta.env && import.meta.env.DEV && typeof window != "undefined") window.__kaijuMusic = { getCurrentMusic, getWanted: () => wanted && wanted.id, getCurrentMusicInfo: () => getCurrentMusicInfo(), getNodes: () => getAudioNodes(), getLevel: () => AUDIO_LEVEL, recordPcm: async id => { const buffer = await recordMusic(id); if (!buffer) return undefined; const channels = [buffer.getChannelData(0), buffer.getChannelData(buffer.numberOfChannels > 1 ? 1 : 0)]; let peak = 0; channels.forEach(data => { for (let k = 0; k < data.length; k++) peak = Math.max(peak, Math.abs(data[k])); }); const scale = peak > 0.95 ? 0.95 / peak : 1; const pcm = new Int16Array(buffer.length * 2); for (let k = 0; k < buffer.length; k++) { pcm[k * 2] = Math.max(-1, Math.min(1, channels[0][k] * scale)) * 32767; pcm[k * 2 + 1] = Math.max(-1, Math.min(1, channels[1][k] * scale)) * 32767; } let text = ""; const bytes = new Uint8Array(pcm.buffer); for (let k = 0; k < bytes.length; k += 32768) text += String.fromCharCode(...bytes.subarray(k, k + 32768)); return { rate: buffer.sampleRate, style: getThemeStyle(id), gain: +(1 / scale).toFixed(4), data: btoa(text) }; }, record: async id => { const start = performance.now(); const buffer = await recordMusic(id); return { ms: Math.round(performance.now() - start), seconds: buffer && +buffer.duration.toFixed(1) }; }, getState: () => { const ctx = getAudio(); const nodes = getAudioNodes(); return { id: current && current.player.id, running: !!current && current.player.isRunning, wanted: wanted && wanted.id, ctx: ctx && ctx.state, time: ctx && +ctx.currentTime.toFixed(2), next: current && +(current.player.nextTime || 0).toFixed(2), duck: nodes && +nodes.music.gain.value.toFixed(2), bus: nodes && +nodes.musicLevel.gain.value.toFixed(2), out: current && current.player.out && +current.player.out.gain.value.toFixed(3), scheduling: [...DEV_PLAYERS].map(player => player.id), recorded: [...recorded.entries()].map(([key, value]) => `${key}: ${value instanceof Promise ? "rendering" : "ready"}`) }; } };

onAudioUnlock(() => {
  if (wanted && !current) playMusic(wanted.id, wanted.options);
});
// (the sound made anew after it stopped: the theme that should be playing starts again on it. Live-site playtest 12)
onAudioRebuilt(() => {
  const was = wanted;
  if (current) { try { current.player.stop(0.05); } catch { /* (its old sound is gone) */ } }
  current = undefined;
  if (was) playMusic(was.id, was.options);
});
