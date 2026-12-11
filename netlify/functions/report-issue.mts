import { getStore } from '@netlify/blobs';
import { handleReport, REPORT, sendWithResend } from '../../src/Game/ReportIssue/reportServer';

/*
  The Report Issue button's function (src/Game/ReportIssue/reportServer.ts has the rules and why).
  Served at /.netlify/functions/report-issue (the site's /* redirect to the game doesn't touch /.netlify paths).
  Netlify environment variables (Site configuration > Environment variables; scope: Functions):
    RESEND_API_KEY   the Resend API key (sending access only)
    REPORT_TO_EMAIL  where reports go (Resend's shared sender delivers only to the Resend account's own address)
    REPORT_FROM      optional: a sender on a domain verified in Resend, e.g. "Kaiju City <reports@your.domain>"
  Without the first two the function says it's closed, and the game never shows the button.
*/
export default async (request: Request) => {
  let store;
  try {
    store = getStore({ name: REPORT.storeName, consistency: 'strong' });
  } catch {
    // (no Blobs here, e.g. run outside Netlify: closed, so the button stays hidden)
    return new Response(JSON.stringify(request.method == 'GET' ? { isOpen: false } : { error: 'closed' }), { status: request.method == 'GET' ? 200 : 503, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  }
  return handleReport(request, {
    store: store as any,
    env: { apiKey: process.env.RESEND_API_KEY, to: process.env.REPORT_TO_EMAIL, from: process.env.REPORT_FROM },
    send: sendWithResend
  });
};
