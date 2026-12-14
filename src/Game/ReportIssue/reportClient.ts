import { proxy } from 'valtio';
import { getDeviceKind } from 'Utils/device';
import { getFormBody, getReportFields, REPORT } from './reportText';

/*
  The Report Issue button's game side (Jamie, 2026-12-03 and 2026-12-10; Netlify Forms since 2026-12-13, Jamie: no
  third-party email service). A report is posted to Netlify Forms (public/report-form.html); Netlify keeps it and emails
  it, as set up in its dashboard. The button shows in the built game, on the Pause (desktop) and the touch menu, until a
  report is sent (one a visit); a failed send also hides it for the visit.
  Not in development (the dev server has no Netlify Forms), unless localStorage 'kaiju-report-mock' = '1' (the dev
  panel's "Report Issue: mock"), which plays Netlify's part so the form can be tried.
*/
export const REPORT_MAX_CHARS = REPORT.maxChars;
const MOCK_KEY = 'kaiju-report-mock';

export type ReportStatus = 'unknown' | 'checking' | 'open' | 'closed';
export const reportStore = proxy({ status: 'unknown' as ReportStatus, isFormOpen: false });

export const getIsReportMock = () => !!import.meta.env.DEV && typeof localStorage != 'undefined' && localStorage.getItem(MOCK_KEY) == '1';
export const setIsReportMock = (isMock: boolean) => {
  if (isMock) localStorage.setItem(MOCK_KEY, '1'); else localStorage.removeItem(MOCK_KEY);
  reportStore.status = 'unknown'; // (asked again, the next time a menu opens)
};

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// shown in the built game (or the dev mock) until a report is sent
export const checkReportOpen = () => {
  if (reportStore.status != 'unknown') return;
  reportStore.status = !import.meta.env.DEV || getIsReportMock() ? 'open' : 'closed';
};

// where in the game the report was sent from: Game.tsx keeps this up to date
let context: Record<string, string> = {};
export const getReportContext = () => context;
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

export type ReportResult = 'sent' | 'failed';
export const sendReport = async (text: string): Promise<ReportResult> => {
  let result: ReportResult;
  if (getIsReportMock()) {
    await wait(700);
    result = /fail/i.test(text) ? 'failed' : 'sent'; // (the mock: "fail" in the text tries the failure)
  } else {
    try {
      const response = await fetch(REPORT.formPath, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: getFormBody(getReportFields(text, getReportMeta())) });
      result = response.ok ? 'sent' : 'failed';
    } catch {
      result = 'failed';
    }
  }
  // (sent, or failed: the button goes for the rest of the visit. Jamie: never shown when it can't be used)
  reportStore.status = 'closed';
  return result;
};
