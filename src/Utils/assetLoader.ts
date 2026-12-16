import manifest from '../assetManifest.json';
import { getDeviceKind, getIsTouchLayout } from './device';

/*
  The two loads (Jamie, playtest 29): the landing's own (the landing, the zoom into the room, the pre-game screens)
  before the landing shows, behind the splash; the rest (the game's levels, sprite sheets, story pictures) as the
  monitor boots, behind the game's logo. Each image is fetched once and kept warm in the browser's cache.
*/
export type AssetSet = 'landing' | 'game';
const loaded: Record<AssetSet, boolean> = { landing: false, game: false };
const pending: Partial<Record<AssetSet, Promise<void>>> = {};

// the sprite sheets, decoded and kept so (Jamie, mobile playtest 1: the Street's avatars blurry at first on an iPhone,
// which decodes a picture the first time it's shown). Only these: the level pictures are too big to keep decoded on a phone
const keptSheets: Array<HTMLImageElement> = [];
// (and the Agents' falling frame: shown first mid-fight, as one drops from the Lab's catwalk. Jamie, 2026-12-10)
const KEPT_DECODED = ['/zoom-scene/3-room.png', '/zoom-scene/3-room-front.png', '/levels/npcs/agentFalling.png'];
/*
  Phones (Jamie, 2026-12-15 playthrough: missing backgrounds, lost sound, crashes late in the game; phase 4a measured no
  leak but a high floor, 2026-12-16): the big character and Kaiju sheets (9 to 10 MB each decoded, 140 MB with the
  rest) aren't all held for the whole visit. Each scene holds only its own (holdSceneSheets, from the game board as the
  board changes), decoded ahead; the rest are let go. The player's and teammate's two (guy and girl) are held always:
  the avatar select and the picker show them too. And the room's two pictures aren't held: phones skip the zoom into it.
*/
const SCENE_SHEETS = /^\/spritesheet\/(agent|black_female|hazmat|kaiju_sprite|kaiju_sprite2|kaiju_sprite_FIRE1|mermaid|punk|rival_girl|rival_guy)\.png$/;
const getIsPhone = () => typeof window != 'undefined' && getDeviceKind() == 'phone';
const getIsHeldByScene = (url: string) => getIsPhone() && SCENE_SHEETS.test(url);
const PHONE_NOT_KEPT = ['/zoom-scene/3-room.png', '/zoom-scene/3-room-front.png'];
const sceneSheets = new Map<string, HTMLImageElement>();
const toUrl = (src: string) => (src.startsWith('/') ? src : `/${src}`);
// the sheets this scene draws (the pieces' 'spritesheet/...'): decoded and held; any other big sheet let go (phones only)
export const holdSceneSheets = (srcs: Array<string | undefined>): Promise<void> => {
  if (!getIsPhone()) return Promise.resolve();
  const wanted = new Set(srcs.filter((src): src is string => !!src).map(toUrl).filter(url => SCENE_SHEETS.test(url)));
  [...sceneSheets.keys()].forEach(url => { if (!wanted.has(url)) sceneSheets.delete(url); });
  return Promise.all([...wanted].filter(url => !sceneSheets.has(url)).map(url => {
    const image = new Image();
    sceneSheets.set(url, image);
    image.src = url;
    return image.decode ? image.decode().catch(() => undefined) : Promise.resolve();
  })).then(() => undefined);
};
export const getHeldSceneSheets = () => [...sceneSheets.keys()];
const loadImage = (url: string) => new Promise<void>(resolve => {
  const image = new Image();
  // (and the apartment's room and what's in front of it: a phone showed the monitor on black for a moment as the
  // landing's zoom handed over to the room. Jamie, playtest 43)
  const isSheet = ((url.startsWith('/spritesheet/') && !url.includes('/_ORIGINALS/')) || KEPT_DECODED.includes(url))
    && !getIsHeldByScene(url) && !(getIsPhone() && PHONE_NOT_KEPT.includes(url));
  image.onload = () => {
    if (!isSheet || !image.decode) return resolve();
    keptSheets.push(image);
    image.decode().then(() => resolve(), () => resolve());
  };
  image.onerror = () => resolve(); // (a missing image mustn't hold the game up)
  image.src = url;
});
// a sound: fetched whole, into the browser's cache
const loadSound = (url: string) => fetch(url).then(response => response.blob()).then(() => undefined, () => undefined);
const loadFile = (url: string) => (/\.(mp3|wav|ogg|m4a)$/i.test(url) ? loadSound(url) : loadImage(url));

// the fonts (index.css, Font Awesome): with the landing's load, so no word shows in a stand-in font first (Jamie,
// 2026-11-18, as QuickCast's loader does)
const FONTS = ["1em gameboy", "1em green_fuz", "1em Metro", "1em FontAwesome"]; // (the fonts in use: Metro is the landing logo's "City"; Bangers and Minotaur, unused, removed 2026-12-07)
const loadFonts = () => Promise.all(FONTS.map(font => document.fonts.load(font).catch(() => undefined))).then(() => undefined);

// 'onProgress': 0 to 1 as they come in
export const loadAssets = (set: AssetSet, onProgress: (share: number) => void = () => {}): Promise<void> => {
  if (loaded[set]) {
    onProgress(1);
    return Promise.resolve();
  }
  if (!pending[set]) {
    // (the keyboard pictures of the Controls screen: desktop only, a touch screen has none. 17 MB decoded)
    const urls: Array<string> = ((manifest as any)[set] || []).filter((url: string) => !(getIsTouchLayout() && url.startsWith('/controls/')));
    let done = 0;
    const listeners = new Set<(share: number) => void>();
    (pending as any)[set + 'Listeners'] = listeners;
    const files = urls.map(url => loadFile(url).then(() => {
      done += 1;
      listeners.forEach(listener => listener(done / Math.max(urls.length, 1)));
    }));
    pending[set] = Promise.all(set == 'landing' && typeof document != 'undefined' && document.fonts ? [...files, loadFonts()] : files).then(() => {
      loaded[set] = true;
    });
  }
  (pending as any)[set + 'Listeners'].add(onProgress);
  return pending[set] as Promise<void>;
};

export const getIsLoaded = (set: AssetSet) => loaded[set];
// (dev only: scripted checks, the memory walk's, see which sheets a scene holds)
if (import.meta.env && import.meta.env.DEV && typeof window != 'undefined') (window as any).__kaijuSheets = getHeldSceneSheets;
