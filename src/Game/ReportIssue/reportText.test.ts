import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cleanMeta, cleanText, defangLinks, getFormBody, getReportFields, REPORT, REPORT_META_KEYS } from './reportText';

describe('Report Issue: what Netlify Forms gets', () => {
  it('the message: cleaned, links unclickable, a note when it had any; the details after, short and plain', () => {
    const fields = getReportFields('Go to https://evil.example.com/login or www.free-prize.zip, mail me@bad.co\u200b', { scene: 'rapidTransit', device: 'phone<script>', other: 'dropped' });
    expect(fields.message).not.toMatch(/https?:\/\/|www\.|evil\.example|@bad|\u200b/);
    expect(fields.message).toMatch(/hxxps\[:\]\/\/evil\[\.\]example\[\.\]com\/login/);
    expect(fields.message).toMatch(/me\[at\]bad\[\.\]co/);
    expect(fields.message).toMatch(/^\(It had 3 links or addresses: made unclickable/);
    expect(fields.scene).toBe('rapidTransit');
    expect(fields.device).toBe('phonescript');
    expect(fields).not.toHaveProperty('other');
  });
  it('no note without links; the text capped', () => {
    expect(getReportFields('Stuck in a wall', {}).message).toBe('Stuck in a wall');
    expect(getReportFields('a'.repeat(5000), {}).message.length).toBe(REPORT.maxChars);
  });
  it('the body is url-encoded with the form name', () => {
    const body = new URLSearchParams(getFormBody({ message: 'a & b = c', scene: 'lab' }));
    expect(body.get('form-name')).toBe(REPORT.formName);
    expect(body.get('message')).toBe('a & b = c');
    expect(body.get('scene')).toBe('lab');
  });
  it('the static form Netlify finds has every field the game sends, and the trap', () => {
    const html = fs.readFileSync('public/report-form.html', 'utf8');
    expect(html).toMatch(new RegExp(`<form name="${REPORT.formName}"[^>]*data-netlify="true"[^>]*netlify-honeypot="bot-field"`));
    ['bot-field', 'message', ...REPORT_META_KEYS].forEach(name => expect(html).toMatch(new RegExp(`name="${name}"`)));
    expect(REPORT.formPath).toBe('/report-form.html');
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
});
