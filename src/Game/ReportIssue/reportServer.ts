import { LinkifyIt } from 'linkify-it';
import TLDS from 'tlds';

/*
  The Report Issue button's server side (Jamie, 2026-12-03 and 2026-12-10): run by the Netlify Function
  netlify/functions/report-issue.mts. A player's report goes to Jamie's email through Resend, privately.
    - One report a day, for everyone: the time of the last one sent is kept in Netlify Blobs, and a second one inside
      24 hours is refused. The slot is taken with a conditional write, so two reports at once can't both get through.
    - The key (RESEND_API_KEY) and Jamie's address (REPORT_TO_EMAIL) are Netlify environment variables, read only here.
      Never VITE_-prefixed: Vite would copy them into the game's code.
    - Safe to open: plain text only (no HTML), a fixed subject, the text capped and cleaned of hidden characters, and
      every link or address made unclickable ("hxxps://example[.]com"), so nothing in a report can be clicked by mistake.
    - Only from the game's own page (the request's Origin), and small bodies only.
*/
export const REPORT = {
  maxChars: 2000, // the text's cap (the box stops there too)
  maxBodyBytes: 8000,
  dayMs: 24 * 60 * 60 * 1000,
  storeName: 'report-issue',
  lastKey: 'last-sent',
  subject: 'Kaiju City: issue report',
  defaultFrom: 'Kaiju City <onboarding@resend.dev>' // (Resend's shared sender: delivers to the account's own address)
};

// what may ride along with the text: where in the game, which device. Short, plain values only
export const REPORT_META_KEYS = ['scene', 'section', 'device', 'screen', 'build'] as const;
export type ReportMeta = Partial<Record<typeof REPORT_META_KEYS[number], string>>;

const linkify = new LinkifyIt().tlds(TLDS, true).set({ fuzzyLink: true, fuzzyEmail: true, fuzzyIP: true });

// hidden and direction-flipping characters (zero-width, bidi overrides, soft hyphen) that could disguise a link
const HIDDEN = /[­͏؜ᅟᅠ឴឵᠎​-‏‪-‮⁠-⁯ㅤ︀-️﻿ﾠ]/g;
const CONTROL = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g;

export const cleanText = (raw: string) => raw.normalize('NFKC').replace(HIDDEN, '').replace(/\r\n?/g, '\n').replace(CONTROL, '')
  .replace(/\n{4,}/g, '\n\n\n').trim();

// one link made unclickable: its scheme bent (https → hxxps), its dots and @ bracketed
const defangOne = (raw: string) => raw
  .replace(/^https?(?=:)/i, scheme => scheme.replace(/t/gi, 'x'))
  .replace(/^([a-z][a-z0-9+.-]*):/i, '$1[:]')
  .replace(/\./g, '[.]').replace(/@/g, '[at]');

// every link and email address in the text made unclickable; how many there were
export const defangLinks = (text: string) => {
  const matches = linkify.match(text) || [];
  let out = '';
  let at = 0;
  matches.forEach(match => {
    out += text.slice(at, match.index) + defangOne(text.slice(match.index, match.lastIndex));
    at = match.lastIndex;
  });
  out += text.slice(at);
  // (and any scheme linkify passed over: nothing left that a mail app turns into a link)
  out = out.replace(/\b([a-z][a-z0-9+.-]*):\/\//gi, '$1[:]//').replace(/\bwww\./gi, 'www[.]');
  return { text: out, linkCount: matches.length };
};

export const cleanMeta = (meta: unknown): ReportMeta => {
  const source = meta && typeof meta == 'object' ? meta as Record<string, unknown> : {};
  return Object.fromEntries(REPORT_META_KEYS.filter(key => typeof source[key] == 'string')
    .map(key => [key, (source[key] as string).replace(/[^\w .:x/()+-]/g, '').slice(0, 60)])
    .filter(([, value]) => value)) as ReportMeta;
};

export const getEmailText = (text: string, meta: ReportMeta, nowMs: number) => {
  const { text: safe, linkCount } = defangLinks(text);
  return [
    'A player reported an issue from inside Kaiju City.',
    linkCount ? `(It had ${linkCount} link${linkCount == 1 ? '' : 's'} or address${linkCount == 1 ? '' : 'es'}: made unclickable. Don't open them unless you trust them.)` : '',
    '',
    safe,
    '',
    '--',
    ...REPORT_META_KEYS.filter(key => meta[key]).map(key => `${key}: ${meta[key]}`),
    `sent: ${new Date(nowMs).toISOString()}`
  ].filter((line, index) => !(index == 1 && !line)).join('\n');
};

// what the function needs from outside: the Blobs store, the email service, the settings, the clock
export type ReportStore = {
  getWithMetadata: (key: string, options: { type: 'json' }) => Promise<{ data: any; etag?: string } | null>;
  setJSON: (key: string, data: any, options?: { onlyIfNew?: boolean; onlyIfMatch?: string }) => Promise<{ modified: boolean } | void>;
  delete: (key: string) => Promise<void>;
};
export type ReportDeps = {
  store: ReportStore;
  env: { apiKey?: string; to?: string; from?: string };
  send: (email: { from: string; to: string; subject: string; text: string; apiKey: string }) => Promise<boolean>;
  now?: () => number;
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const getIsUsedToday = (last: { data: any } | null, nowMs: number) => !!last && typeof last.data?.at == 'number' && nowMs - last.data.at < REPORT.dayMs;

export const handleReport = async (request: Request, deps: ReportDeps): Promise<Response> => {
  const now = deps.now || Date.now;
  const { apiKey, to } = deps.env;
  const isConfigured = !!apiKey && !!to;
  try {
    // the game asks once, the first time its Pause opens: is a report open today? (no: the button stays hidden)
    if (request.method == 'GET') {
      if (!isConfigured) return json({ isOpen: false });
      const last = await deps.store.getWithMetadata(REPORT.lastKey, { type: 'json' });
      return json({ isOpen: !getIsUsedToday(last, now()) });
    }
    if (request.method != 'POST') return json({ error: 'method' }, 405);
    const origin = request.headers.get('origin');
    if (!origin || origin != new URL(request.url).origin) return json({ error: 'origin' }, 403);
    if (!isConfigured) return json({ error: 'closed' }, 503);
    const raw = await request.text();
    if (raw.length > REPORT.maxBodyBytes) return json({ error: 'size' }, 413);
    let body: any;
    try { body = JSON.parse(raw); } catch { return json({ error: 'body' }, 400); }
    const text = typeof body?.text == 'string' ? cleanText(body.text) : '';
    if (!text) return json({ error: 'empty' }, 400);
    if (text.length > REPORT.maxChars) return json({ error: 'size' }, 413);

    // today's one report: take the slot first (a conditional write: two at once, only one wins), then send
    const nowMs = now();
    const last = await deps.store.getWithMetadata(REPORT.lastKey, { type: 'json' });
    if (getIsUsedToday(last, nowMs)) return json({ error: 'limit' }, 429);
    const taken = await deps.store.setJSON(REPORT.lastKey, { at: nowMs }, last && last.etag ? { onlyIfMatch: last.etag } : { onlyIfNew: true });
    if (taken && taken.modified === false) return json({ error: 'limit' }, 429);

    const isSent = await deps.send({ from: deps.env.from || REPORT.defaultFrom, to: to as string, subject: REPORT.subject, text: getEmailText(text, cleanMeta(body.meta), nowMs), apiKey: apiKey as string });
    if (!isSent) {
      // (not sent: the slot back, so the day's report isn't lost to a failure)
      if (last) await deps.store.setJSON(REPORT.lastKey, last.data); else await deps.store.delete(REPORT.lastKey);
      return json({ error: 'send' }, 502);
    }
    return json({ isSent: true });
  } catch {
    return json({ error: 'server' }, 500);
  }
};

// Resend's email API (https://resend.com/docs/api-reference/emails/send-email): plain text only
export const sendWithResend = async ({ from, to, subject, text, apiKey }: { from: string; to: string; subject: string; text: string; apiKey: string }) => {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, text })
  });
  return response.ok;
};
