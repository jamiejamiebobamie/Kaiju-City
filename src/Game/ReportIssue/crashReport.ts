import { getReportContext, getReportMeta, getIsReportMock } from './reportClient';
import { getFormBody, getReportFields, REPORT } from './reportText';

/*
  Automatic crash reports (Jamie, live-site playtest 11: "make the crash form send automatically for the time being").
  Two kinds, each sent through Report Issue's Netlify form, its text starting "[Automatic crash report]":
    - The page stopped and came back. An iPhone that runs out of memory kills the page with no error the game can
      catch, then reloads it ("A problem repeatedly occurred"). So while the page is showing, the game notes where it is
      every 'beatMs' (in localStorage, 'kaiju-crash-watch'). Leaving the page properly (closing it, going elsewhere) or
      putting it out of sight (another app, the phone locked) marks the note; a page that loads to find the note
      unmarked and fresh (under 'freshMs' old) was cut off while playing: it sends where it was.
    - A script error the game didn't catch (window 'error', an unhandled promise): its message and place.
  From the phone playtest build (npm run phone), saved on the PC serving it instead, in media/crash-reports/.
  At most 'maxPerVisit' a visit. Only in the built game (the dev server has no Netlify Forms), or with Report Issue's dev
  mock on, where they're logged to the console instead. The player's own Report Issue button is left as it was.
*/
export const CRASH = { key: 'kaiju-crash-watch', beatMs: 2000, freshMs: 10 * 60 * 1000, maxPerVisit: 2, marker: '[Automatic crash report]' };

export type CrashWatch = { at: number; scene?: string; section?: string; isHidden?: boolean; isClosed?: boolean };

// a note left by a page that was cut off while showing: the crash it tells of, or nothing
export const getCrashFromWatch = (watch: CrashWatch | undefined, now: number) =>
  watch && typeof watch.at == 'number' && !watch.isClosed && !watch.isHidden && now - watch.at >= 0 && now - watch.at < CRASH.freshMs ? watch : undefined;

// (the messages of errors that aren't the game's: the browser's own, and other sites' scripts)
const IGNORED_ERRORS = [/ResizeObserver loop/i, /^Script error\.?$/i];
export const getIsReportedError = (message: string) => !!message && !IGNORED_ERRORS.some(pattern => pattern.test(message));

const read = (): CrashWatch | undefined => {
  try {
    const text = localStorage.getItem(CRASH.key);
    return text ? JSON.parse(text) : undefined;
  } catch {
    return undefined;
  }
};
const write = (watch: CrashWatch) => {
  try { localStorage.setItem(CRASH.key, JSON.stringify(watch)); } catch { /* (storage full or off: no watch) */ }
};

let sentCount = 0;
const getIsSending = () => !import.meta.env.DEV || getIsReportMock();
export const sendCrashReport = async (text: string, meta: Record<string, string | undefined> = getReportMeta()) => {
  if (sentCount >= CRASH.maxPerVisit || !getIsSending()) return;
  sentCount++;
  const message = `${CRASH.marker}\n${text}`;
  if (getIsReportMock()) {
    console.warn('crash report (mock):', message, meta); // eslint-disable-line no-console
    return;
  }
  try {
    // (the phone playtest build: kept on the PC that serves it, media/crash-reports/, as Netlify's not there. 2026-12-16)
    if (import.meta.env.MODE == 'phone') {
      await fetch('/__crash-report/save', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message, meta }), keepalive: true });
      return;
    }
    await fetch(REPORT.formPath, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: getFormBody(getReportFields(message, meta)), keepalive: true });
  } catch { /* (offline: nothing to do) */ }
};

let isStarted = false;
export const startCrashWatch = () => {
  if (isStarted || typeof window == 'undefined' || typeof localStorage == 'undefined') return;
  isStarted = true;
  const crash = getCrashFromWatch(read(), Date.now());
  const beat = (state: Partial<CrashWatch> = {}) => {
    const { scene, section } = getReportContext();
    write({ at: Date.now(), scene, section, isHidden: document.visibilityState == 'hidden', ...state });
  };
  beat();
  setInterval(() => { if (document.visibilityState != 'hidden') beat(); }, CRASH.beatMs);
  document.addEventListener('visibilitychange', () => beat());
  window.addEventListener('pagehide', () => beat({ isClosed: true }));
  window.addEventListener('pageshow', () => beat());
  window.addEventListener('error', event => {
    const message = String((event && event.message) || '');
    if (!getIsReportedError(message)) return;
    const place = event.filename ? ` (${String(event.filename).split('/').pop()}:${event.lineno}:${event.colno})` : '';
    const stack = event.error && event.error.stack ? `\n${String(event.error.stack).slice(0, 1200)}` : '';
    sendCrashReport(`Script error: ${message}${place}${stack}`);
  });
  window.addEventListener('unhandledrejection', event => {
    const reason = event && event.reason;
    const message = String((reason && (reason.message || reason)) || '');
    if (!getIsReportedError(message)) return;
    sendCrashReport(`Unhandled promise: ${message}${reason && reason.stack ? `\n${String(reason.stack).slice(0, 1200)}` : ''}`);
  });
  if (crash) {
    const seconds = Math.round((Date.now() - crash.at) / 1000);
    sendCrashReport(`The page stopped and reloaded ${seconds} s after its last note, while showing: ${crash.scene || 'unknown'}${crash.section ? ` (${crash.section})` : ''}. On an iPhone, most likely out of memory.`,
      { ...getReportMeta(), scene: crash.scene, section: crash.section });
  }
};
