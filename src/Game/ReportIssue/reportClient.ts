import { proxy } from 'valtio';
import { getDeviceKind } from 'Utils/device';

/*
  The Report Issue button's game side (Jamie, 2026-12-03 and 2026-12-10). The Pause (desktop) and the touch menu ask
  the function once, the first time either opens, whether a report is open today; the button shows only on a yes.
  Anything else (the limit used, the function down or not set up, a failed send) keeps it hidden for the visit.
  Dev only: localStorage 'kaiju-report-mock' = '1' (the dev panel's "Report Issue: mock") plays the function's part,
  so the form can be tried without Netlify.
*/
export const REPORT_URL = '/.netlify/functions/report-issue';
export const REPORT_MAX_CHARS = 2000; // (the function's cap too: reportServer.ts)
const MOCK_KEY = 'kaiju-report-mock';

export type ReportStatus = 'unknown' | 'checking' | 'open' | 'closed';
export const reportStore = proxy({ status: 'unknown' as ReportStatus, isFormOpen: false });

export const getIsReportMock = () => !!import.meta.env.DEV && typeof localStorage != 'undefined' && localStorage.getItem(MOCK_KEY) == '1';
export const setIsReportMock = (isMock: boolean) => {
  if (isMock) localStorage.setItem(MOCK_KEY, '1'); else localStorage.removeItem(MOCK_KEY);
  reportStore.status = 'unknown'; // (asked again, the next time a menu opens)
};

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// the once-a-visit question: is a report open today?
export const checkReportOpen = () => {
  if (reportStore.status != 'unknown') return;
  reportStore.status = 'checking';
  const ask = getIsReportMock() ? wait(300).then(() => true)
    : fetch(REPORT_URL, { cache: 'no-store' }).then(response => response.ok ? response.json() : {}).then((body: any) => !!(body && body.isOpen));
  ask.catch(() => false).then(isOpen => { reportStore.status = isOpen ? 'open' : 'closed'; });
};

// where in the game the report was sent from: Game.tsx keeps this up to date
let context: Record<string, string> = {};
export const setReportContext = (next: Record<string, string | undefined>) => {
  context = Object.fromEntries(Object.entries({ ...context, ...next }).filter(([, value]) => typeof value == 'string' && value)) as Record<string, string>;
};

// the deploy, by its bundle's name (index-<hash>.js), so a report can be matched to a build
const getBuild = () => {
  if (typeof document == 'undefined') return undefined;
  const script = document.querySelector('script[type="module"][src*="/assets/"]') as HTMLScriptElement | null;
  return script ? (script.src.split('/').pop() || '').replace(/\.js$/, '') : import.meta.env.MODE;
};

export const getReportMeta = () => ({
  ...context,
  device: getDeviceKind(),
  screen: typeof window != 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : undefined,
  build: getBuild()
});

export type ReportResult = 'sent' | 'limit' | 'failed';
export const sendReport = async (text: string): Promise<ReportResult> => {
  let result: ReportResult;
  if (getIsReportMock()) {
    await wait(700);
    result = /fail/i.test(text) ? 'failed' : 'sent'; // (the mock: "fail" in the text tries the failure)
  } else {
    try {
      const response = await fetch(REPORT_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: text.slice(0, REPORT_MAX_CHARS), meta: getReportMeta() }) });
      result = response.ok ? 'sent' : response.status == 429 ? 'limit' : 'failed';
    } catch {
      result = 'failed';
    }
  }
  // (sent, or not open: the button goes for the rest of the visit. Jamie: never shown when it can't be used)
  reportStore.status = 'closed';
  return result;
};
