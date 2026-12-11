import { describe, expect, it, vi } from 'vitest';
import { cleanMeta, cleanText, defangLinks, getEmailText, handleReport, REPORT, ReportStore } from './reportServer';

// a Blobs store in memory, with the conditional writes the real one has
const makeStore = () => {
  let entry: { data: any; etag: string } | undefined;
  let version = 0;
  const store: ReportStore & { peek: () => any } = {
    getWithMetadata: async () => entry ? { data: entry.data, etag: entry.etag } : null,
    setJSON: async (key, data, options = {}) => {
      if (options.onlyIfNew && entry) return { modified: false };
      if (options.onlyIfMatch && (!entry || entry.etag != options.onlyIfMatch)) return { modified: false };
      entry = { data, etag: `e${++version}` };
      return { modified: true };
    },
    delete: async () => { entry = undefined; },
    peek: () => entry && entry.data
  };
  return store;
};

const SITE = 'https://kaiju-city.netlify.app';
const URL_ = `${SITE}/.netlify/functions/report-issue`;
const post = (body: any, origin: string | null = SITE) => new Request(URL_, { method: 'POST', body: typeof body == 'string' ? body : JSON.stringify(body), headers: origin ? { origin } : {} });
const env = { apiKey: 'test-key', to: 'jamie@example.com' };

describe('Report Issue: the function', () => {
  it('says it is open until a report is sent, then closed for 24 hours', async () => {
    const store = makeStore();
    let now = 1_000_000;
    const send = vi.fn(async () => true);
    const deps = { store, env, send, now: () => now };
    expect(await (await handleReport(new Request(URL_), deps)).json()).toEqual({ isOpen: true });
    expect((await handleReport(post({ text: 'The Subway froze' }), deps)).status).toBe(200);
    expect(send).toHaveBeenCalledTimes(1);
    expect(await (await handleReport(new Request(URL_), deps)).json()).toEqual({ isOpen: false });
    expect((await handleReport(post({ text: 'again' }), deps)).status).toBe(429);
    now += REPORT.dayMs + 1;
    expect(await (await handleReport(new Request(URL_), deps)).json()).toEqual({ isOpen: true });
    expect((await handleReport(post({ text: 'next day' }), deps)).status).toBe(200);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('two reports at once: only one is sent', async () => {
    const store = makeStore();
    const send = vi.fn(async () => true);
    const deps = { store, env, send, now: () => 5 };
    const [a, b] = await Promise.all([handleReport(post({ text: 'one' }), deps), handleReport(post({ text: 'two' }), deps)]);
    expect([a.status, b.status].sort()).toEqual([200, 429]);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('closed with no key or address set; never sends', async () => {
    const send = vi.fn(async () => true);
    const deps = { store: makeStore(), env: { apiKey: 'k' }, send };
    expect(await (await handleReport(new Request(URL_), deps)).json()).toEqual({ isOpen: false });
    expect((await handleReport(post({ text: 'hi' }), deps)).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it('refuses other sites, empty or oversized text, and bad bodies', async () => {
    const send = vi.fn(async () => true);
    const deps = { store: makeStore(), env, send };
    expect((await handleReport(post({ text: 'hi' }, 'https://evil.example'), deps)).status).toBe(403);
    expect((await handleReport(post({ text: 'hi' }, null), deps)).status).toBe(403);
    expect((await handleReport(post({ text: '   ' }), deps)).status).toBe(400);
    expect((await handleReport(post({ text: 'x'.repeat(REPORT.maxChars + 1) }), deps)).status).toBe(413);
    expect((await handleReport(post('not json'), deps)).status).toBe(400);
    expect((await handleReport(new Request(URL_, { method: 'PUT', headers: { origin: SITE } }), deps)).status).toBe(405);
    expect(send).not.toHaveBeenCalled();
  });

  it('a send that fails gives the day back', async () => {
    const store = makeStore();
    const deps = { store, env, send: vi.fn(async () => false), now: () => 9 };
    expect((await handleReport(post({ text: 'hi' }), deps)).status).toBe(502);
    expect(store.peek()).toBeUndefined();
    expect(await (await handleReport(new Request(URL_), deps)).json()).toEqual({ isOpen: true });
  });

  it('the email: plain text, fixed subject, links unclickable, the details after', async () => {
    const send = vi.fn(async (email: any) => true);
    await handleReport(post({ text: 'Go to https://evil.example.com/login or www.free-prize.zip, mail me@bad.co', meta: { scene: 'rapidTransit', device: 'phone<script>', other: 'dropped' } }), { store: makeStore(), env, send });
    const email = send.mock.calls[0][0] as any;
    expect(email.subject).toBe(REPORT.subject);
    expect(email.to).toBe('jamie@example.com');
    expect(email.text).not.toMatch(/https?:\/\/|www\.|evil\.example|@bad/);
    expect(email.text).toMatch(/hxxps\[:\]\/\/evil\[\.\]example\[\.\]com\/login/);
    expect(email.text).toMatch(/me\[at\]bad\[\.\]co/);
    expect(email.text).toMatch(/made unclickable/);
    expect(email.text).toMatch(/scene: rapidTransit/);
    expect(email.text).toMatch(/device: phonescript/);
    expect(email.text).not.toMatch(/dropped/);
  });
});

describe('Report Issue: cleaning the text', () => {
  it('drops hidden and direction-flipping characters', () => {
    expect(cleanText('ab​c‮gnp.exe﻿')).toBe('abcgnp.exe');
    expect(cleanText('a\r\n\r\n\r\n\r\n\r\nb')).toBe('a\n\n\nb');
    expect(cleanText('ｈｔｔｐｓ')).toBe('https'); // (full-width letters folded, so they can't hide a link)
  });
  it('makes bare domains, IPs and other schemes unclickable too', () => {
    const { text, linkCount } = defangLinks('see bit.ly/abc and 192.168.1.1 and ftp://files.example.com');
    expect(text).not.toMatch(/bit\.ly|192\.168|ftp:\/\//);
    expect(linkCount).toBe(3);
    expect(defangLinks('no links here. Just words.').linkCount).toBe(0);
  });
  it('keeps only short, plain details', () => {
    expect(cleanMeta({ scene: 'lab', screen: '844x390', build: 'x'.repeat(100) })).toEqual({ scene: 'lab', screen: '844x390', build: 'x'.repeat(60) });
    expect(cleanMeta('nope')).toEqual({});
  });
  it('the email reads in order', () => {
    expect(getEmailText('Stuck in a wall', { scene: 'lab' }, 0)).toBe('A player reported an issue from inside Kaiju City.\n\nStuck in a wall\n\n--\nscene: lab\nsent: 1970-01-01T00:00:00.000Z');
  });
});
