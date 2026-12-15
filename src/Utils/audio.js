/*
  The game's one audio context (Jamie, 2026-11-26), shared by the sound effects (sfx.js), the music (music.js) and the
  ambience loops (ambience.js):

  master <- the volume (the TV's -/+ buttons: VOLUME_LEVEL, 0 to 16) <- a limiter
    sfx bus      (sound effects; through the level's room, eg. the Subway's echo)
    music bus    (turned down under dialogue and stings: setMusicDuck)
    ambience bus (the level's and the tiles' loops)

  Browsers start sound only after the person has clicked or pressed a key on the page: until then nothing is made, and
  the first press makes the context (unlockAudio, from the listeners below).
*/

export const AUDIO_LEVEL = { volume: 10 / 16, music: 0.55, sfx: 1, ambience: 0.6, isMusicOff: false, isSfxOff: false };

let ctx;
let nodes;
const isAudioAvailable = () => typeof window != "undefined" && typeof (window.AudioContext || window.webkitAudioContext) == "function";
let isUnlocked = false;
let isRebuildOwed = false; // (the context was made anew: onAudioRebuilt's listeners still to hear)
const unlockListeners = new Set();

export const getAudio = () => {
  if (!isAudioAvailable() || !isUnlocked) return undefined;
  if (ctx && ctx.state == "closed") { dropAudio(); isRebuildOwed = true; } // (closed by the system: a new one, below)
  if (!ctx) {
    const Context = window.AudioContext || window.webkitAudioContext;
    ctx = new Context();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.ratio.value = 12;
    const master = ctx.createGain();
    master.gain.value = AUDIO_LEVEL.volume;
    master.connect(limiter).connect(ctx.destination);
    const makeBus = (level, isOff) => {
      const bus = ctx.createGain();
      bus.gain.value = isOff ? 0 : level;
      bus.connect(master);
      return bus;
    };
    const musicDuck = ctx.createGain();
    const music = makeBus(AUDIO_LEVEL.music, AUDIO_LEVEL.isMusicOff);
    musicDuck.connect(music);
    nodes = { master, sfx: makeBus(AUDIO_LEVEL.sfx, AUDIO_LEVEL.isSfxOff), sfxRoom: undefined, music: musicDuck, musicLevel: music, ambience: makeBus(AUDIO_LEVEL.ambience, AUDIO_LEVEL.isSfxOff) };
  }
  // (a new one in place of one that stopped: what was playing starts again on it, once this call is done)
  if (isRebuildOwed) {
    isRebuildOwed = false;
    if (roomName) applyRoom();
    if (duckCount) nodes.music.gain.value = 0.35;
    Promise.resolve().then(() => rebuiltListeners.forEach(listener => listener()));
  }
  // (an iPhone's 'interrupted' too, after a call, a freeze or another app's sound: Jamie, live-site playtest 12)
  // (not while the page is out of sight: held then, see startAudioWatch)
  if (ctx.state != "running" && !getIsPageHidden()) ctx.resume().catch(() => {});
  return ctx;
};
const dropAudio = () => {
  try { if (ctx && ctx.state != "closed") ctx.close(); } catch { /* (gone) */ }
  ctx = undefined;
  nodes = undefined;
};
export const getAudioNodes = () => (getAudio() ? nodes : undefined);

// the volume, 0 to 1 (PlayWindow's -/+ buttons)
export const setAudioVolume = share => {
  AUDIO_LEVEL.volume = Math.max(0, Math.min(1, share));
  if (ctx && nodes) nodes.master.gain.setTargetAtTime(AUDIO_LEVEL.volume, ctx.currentTime, 0.05);
};

// dev (Jamie, 2026-11-26): the music off, or the sound effects (and the loops under the scene) off
export const setMusicOff = isOff => {
  AUDIO_LEVEL.isMusicOff = isOff;
  if (ctx && nodes) nodes.musicLevel.gain.setTargetAtTime(isOff ? 0 : AUDIO_LEVEL.music, ctx.currentTime, 0.05);
};
export const setSfxOff = isOff => {
  AUDIO_LEVEL.isSfxOff = isOff;
  if (!ctx || !nodes) return;
  nodes.sfx.gain.setTargetAtTime(isOff ? 0 : AUDIO_LEVEL.sfx, ctx.currentTime, 0.05);
  nodes.ambience.gain.setTargetAtTime(isOff ? 0 : AUDIO_LEVEL.ambience, ctx.currentTime, 0.05);
};

// the music quieter (under dialogue, a sting, a scene's words) or back
let duckCount = 0;
export const setMusicDuck = (isDucked, level = 0.35) => {
  duckCount = Math.max(0, duckCount + (isDucked ? 1 : -1));
  if (!ctx || !nodes) return;
  nodes.music.gain.setTargetAtTime(duckCount ? level : 1, ctx.currentTime, 0.25);
};

// the level's room the sound effects ring in: 'subway' and 'sewer' (a big tiled room, a long tunnel), or none
let roomName;
export const setSfxRoom = name => {
  if (name == roomName) return;
  roomName = name;
  if (!ctx || !nodes) return;
  applyRoom();
};
const ROOMS = { subway: { seconds: 2.4, decay: 2.5, wet: 0.55 }, sewer: { seconds: 2.8, decay: 2.2, wet: 0.6 } };
const applyRoom = () => {
  if (nodes.sfxRoom) nodes.sfxRoom.disconnect();
  nodes.sfxRoom = undefined;
  const room = ROOMS[roomName];
  if (!room) return;
  const convolver = ctx.createConvolver();
  const length = Math.floor(ctx.sampleRate * room.seconds);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let k = 0; k < length; k++) data[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / length, room.decay);
  }
  convolver.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = room.wet;
  nodes.sfx.connect(convolver).connect(wet).connect(nodes.master);
  nodes.sfxRoom = { disconnect: () => { try { nodes.sfx.disconnect(convolver); } catch { /* (gone) */ } wet.disconnect(); } };
};

// sound may start: the first click or key press on the page
export const unlockAudio = () => {
  if (isUnlocked) return;
  isUnlocked = true;
  getAudio();
  startAudioWatch();
  if (nodes && roomName) applyRoom();
  unlockListeners.forEach(listener => listener());
};
export const onAudioUnlock = listener => {
  if (isUnlocked) listener();
  else unlockListeners.add(listener);
  return () => unlockListeners.delete(listener);
};
export const getIsAudioUnlocked = () => isUnlocked;

/*
  Sound that stopped and stayed stopped (Jamie, live-site playtest 12: on an iPhone SE, Sewer 2's climax froze the page a
  moment, and there was no music until the Lab battle). After a freeze, a call or another app's sound, an iPhone can
  leave the game's audio held ('suspended', 'interrupted'), or say it's running while its clock has stopped and nothing
  plays. Once a second, while the page shows: a held one is asked to go on; one whose clock hasn't moved for
  'stalledChecks' checks in a row is closed and made anew, and what was playing (the music, the scene's loops) starts
  again on it: onAudioRebuilt.
*/
export const AUDIO_WATCH = { everyMs: 1000, minAdvance: 0.25, stalledChecks: 2 };
// (one check: the audio's clock moved too little for the time that passed)
export const getIsAudioClockStalled = (wallSeconds, audioSeconds) => wallSeconds >= 0.5 && audioSeconds < wallSeconds * AUDIO_WATCH.minAdvance;
const rebuiltListeners = new Set();
export const onAudioRebuilt = listener => {
  rebuiltListeners.add(listener);
  return () => rebuiltListeners.delete(listener);
};
export const rebuildAudio = () => {
  if (!isUnlocked) return;
  dropAudio();
  isRebuildOwed = true;
  getAudio();
};
const getIsPageHidden = () => typeof document != "undefined" && document.visibilityState == "hidden";
let watch; // { wallAt, audioAt, stalled }
const resetWatch = () => { watch = undefined; };
const checkAudio = () => {
  if (!ctx || getIsPageHidden()) return resetWatch();
  if (ctx.state == "closed") return rebuildAudio();
  if (ctx.state != "running") {
    ctx.resume().catch(() => {});
    return resetWatch();
  }
  const wallAt = performance.now() / 1000;
  const audioAt = ctx.currentTime;
  if (watch) {
    const isStalled = getIsAudioClockStalled(wallAt - watch.wallAt, audioAt - watch.audioAt);
    watch.stalled = isStalled ? watch.stalled + 1 : 0;
    if (watch.stalled >= AUDIO_WATCH.stalledChecks) {
      resetWatch();
      return rebuildAudio();
    }
    Object.assign(watch, { wallAt, audioAt });
  } else watch = { wallAt, audioAt, stalled: 0 };
};
let isWatching = false;
const startAudioWatch = () => {
  if (isWatching || typeof window == "undefined") return;
  isWatching = true;
  setInterval(checkAudio, AUDIO_WATCH.everyMs);
  // (back in sight: asked to go on at once, and the clock's count starts afresh)
  const wake = () => { resetWatch(); if (!getIsPageHidden() && ctx && ctx.state != "running" && ctx.state != "closed") ctx.resume().catch(() => {}); };
  /*
    Out of sight (another tab, the app in the background: Jamie, 2026-12-14): the sound's held, not left to play. The
    browser slows a hidden page's timers, so the music's next notes came late: it played on, slowed and broken. Held,
    its clock stops with it, and it goes on from there once back.
  */
  const hold = () => { if (getIsPageHidden() && ctx && ctx.state == "running") ctx.suspend().catch(() => {}); };
  document.addEventListener("visibilitychange", () => { hold(); wake(); });
  window.addEventListener("pagehide", hold);
  window.addEventListener("pageshow", wake);
  window.addEventListener("focus", wake);
};

/*
  iPhone and iPad (Jamie, mobile playtest 1: no music until another site had played some):
  - web sound there is "ambient" by default, so the ring/silent switch mutes it. Asked for as "playback" (Safari 17+),
    and, for older ones, a silent <audio> loop playing, which does the same.
  - a touch's start isn't always taken as the press that lets sound play: each later tap or click tries again while the
    context is still held.
*/
const SILENT_WAV = "data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=="; // (a tenth of a second of silence)
let silentLoop;
const keepPlaybackSession = () => {
  try {
    if (navigator.audioSession) navigator.audioSession.type = "playback";
  } catch { /* (not there) */ }
  const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform == "MacIntel" && navigator.maxTouchPoints > 1);
  if (!isApple || navigator.audioSession || silentLoop) return;
  silentLoop = new Audio(SILENT_WAV);
  silentLoop.loop = true;
  silentLoop.setAttribute("playsinline", "");
  silentLoop.play().catch(() => { silentLoop = undefined; }); // (tried again on the next tap)
};
const wakeAudio = () => {
  unlockAudio();
  keepPlaybackSession();
  if (ctx && ctx.state != "running" && !getIsPageHidden()) ctx.resume().catch(() => {});
};

if (typeof window != "undefined" && typeof window.addEventListener == "function") {
  ["pointerdown", "keydown", "touchstart", "touchend", "pointerup", "click"].forEach(type => window.addEventListener(type, wakeAudio, { capture: true, passive: true }));
}
