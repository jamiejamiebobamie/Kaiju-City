import { LinkifyIt } from 'linkify-it';
import TLDS from 'tlds';

/*
  The Report Issue text (Jamie, 2026-12-03, 2026-12-10; Netlify Forms since 2026-12-13): cleaned and made safe in the
  game before it's sent, so the report and Netlify's notification email read as plain text.
    - The text capped and cleaned of hidden characters, and every link or address made unclickable
      ("hxxps://example[.]com"), so nothing in a report can be clicked by mistake.
    - The details (scene, device, ...) short, plain values only.
  (This runs in the player's browser: a hand-made request can skip it. Netlify's spam filter and the form's hidden
  trap field are the guard there; treat any link in a report with care.)
*/
export const REPORT = {
  maxChars: 2000, // the text's cap (the box stops there too)
  formName: 'report-issue', // (public/report-form.html: the form Netlify finds at each deploy)
  formPath: '/report-form.html'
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

// the form's fields: the cleaned, unclickable text as 'message' (with a note when it had links), then the details
export const getReportFields = (raw: string, meta: unknown): Record<string, string> => {
  const { text: safe, linkCount } = defangLinks(cleanText(raw).slice(0, REPORT.maxChars));
  const note = linkCount ? `(It had ${linkCount} link${linkCount == 1 ? '' : 's'} or address${linkCount == 1 ? '' : 'es'}: made unclickable. Don't open them unless you trust them.)\n\n` : '';
  return { message: note + safe, ...cleanMeta(meta) };
};

// the body Netlify Forms takes: url-encoded, with the form's name
export const getFormBody = (fields: Record<string, string>) =>
  new URLSearchParams({ 'form-name': REPORT.formName, ...fields }).toString();
