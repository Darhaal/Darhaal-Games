import { NextResponse } from 'next/server';
import {
  ALLOWED_PARAMS, GA_EVENTS, GA_MEASUREMENT_ID, REDACTED_PARAMS, SIGN_IN_HOSTS
} from '@/constants/analytics';

/**
 * The only thing on this site that talks to Google.
 *
 * The browser loads nothing from Google, sets no Google cookie and never
 * names a page to it. It posts an event here, and this forwards a cleaned
 * version to GA4.
 *
 * That shape is the whole point. gtag fills in the page address itself, from
 * `document.location`, and on this site a game screen's address contains the
 * room id — which for a private room is the entirety of its security. Four
 * releases tried to make gtag report something else and each one still
 * leaked (docs/analytics.md). Here the address is a string this file
 * assembles, so there is nothing to override and nothing to get wrong.
 *
 * The forward speaks the protocol gtag itself speaks (`/g/collect`), not the
 * Measurement Protocol. MP may not carry gtag's first-visit, session-start or
 * session-engaged markers, and GA builds new users, engaged sessions and
 * every visit's channel from exactly those: under MP they read 0 and
 * "Unassigned" (checked in GA on 2026-11-17, after `campaign_details` had
 * been tried). Google does not document this protocol, though every gtag
 * page uses it — if GA stops showing visits, look here first.
 *
 * Nothing here trusts the client. The event name must be one we declare, the
 * parameters must be on the allow-list, and the path is redacted again on
 * arrival — a page can be tampered with, a route handler cannot. Nothing of
 * the visitor's request is passed on either: no IP address, no browser
 * string, no header at all.
 */

export const runtime = 'edge';

const GA_ENDPOINT = 'https://www.google-analytics.com/g/collect';

const KNOWN_EVENTS = new Set<string>(Object.values(GA_EVENTS));
const ALLOWED = new Set<string>(ALLOWED_PARAMS);

/** Keeps one event's worth of parameters, discarding anything unexpected. */
function cleanParams(input: unknown): Record<string, string | number | boolean> {
  if (!input || typeof input !== 'object') return {};

  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!ALLOWED.has(key)) continue;

    if (typeof value === 'number' && Number.isFinite(value)) out[key] = value;
    else if (typeof value === 'boolean') out[key] = value;
    // Strings are capped: a parameter is a category, not a place to put prose.
    else if (typeof value === 'string') out[key] = value.slice(0, 120);
  }
  return out;
}

/**
 * The path, redacted again.
 *
 * The client already did this. Doing it here as well is the difference
 * between a promise and a guarantee: this is the last point the value passes
 * through, and it is the one the visitor cannot alter.
 */
function cleanPath(input: unknown): string {
  if (typeof input !== 'string' || input.length === 0) return '/';

  try {
    const url = new URL(input, 'https://placeholder.invalid');
    for (const key of REDACTED_PARAMS) {
      if (url.searchParams.has(key)) url.searchParams.set(key, 'redacted');
    }
    return (url.pathname + url.search).slice(0, 300);
  } catch {
    return '/';
  }
}

/** A client id is a UUID this browser made up. Anything else is discarded. */
const cleanClientId = (input: unknown): string | null =>
  typeof input === 'string' && /^[0-9a-f-]{36}$/i.test(input) ? input : null;

/**
 * A session id is the visit's start in Unix seconds.
 *
 * GA4 wants a positive integer here. Until 2.15.5 this was a UUID, which GA
 * could not group by — every session-based figure (sessions, engaged
 * sessions, engagement time) read zero.
 */
const cleanSessionId = (input: unknown): number | null =>
  typeof input === 'string' && /^[1-9]\d{0,11}$/.test(input) ? Number(input) : null;

/** Which visit of this browser it is: a small positive whole number. */
const cleanCount = (input: unknown): number | null =>
  typeof input === 'number' && Number.isInteger(input) && input > 0 && input < 1_000_000
    ? input
    : null;

/** The longest stretch one event may claim: GA's own session window. */
const MAX_ENGAGEMENT_MS = 30 * 60 * 1000;

/**
 * Visible time since the visitor's previous event, as the page measured it.
 * At least 1 ms: GA counts a visitor as active only with some engagement.
 */
const cleanEngagement = (input: unknown): number =>
  typeof input === 'number' && Number.isFinite(input)
    ? Math.min(Math.max(Math.round(input), 1), MAX_ENGAGEMENT_MS)
    : 1;

const SITE_HOST = 'games.okhten.com';

/**
 * Where the visit came from — an origin such as `https://www.google.com/`,
 * never a path or a query, and nothing from this site itself or from the
 * Google sign-in page a visit comes back through. Dropped here rather than
 * only in the page, so tabs still running an older page are covered too.
 */
function cleanReferrer(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  try {
    const url = new URL(input);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (url.hostname === SITE_HOST) return null;
    if (SIGN_IN_HOSTS.includes(url.hostname)) return null;
    return `${url.protocol}//${url.hostname}/`;
  } catch {
    return null;
  }
}

type Hit = {
  name: string;
  clientId: string;
  sessionId: number;
  sessionCount: number | null;
  path: string;
  params: unknown;
  engagementMs: number;
  referrer: string | null;
  /** The visit's first event. */
  entry: boolean;
  /** This browser's first event ever. */
  firstVisit: boolean;
  /** GA's rule, applied by the page: 10 s on screen or a second page view. */
  engaged: boolean;
};

/**
 * One event in gtag's own wire format.
 *
 * `_fv` and `_ss` are how gtag tells GA that a hit opens a browser's first
 * visit and a new session; GA then records first_visit and session_start
 * itself and takes the session's channel from that hit's `dl` (campaign
 * tags) and `dr` (referring site). `seg` is the engaged-session flag.
 */
function buildHit(hit: Hit): URLSearchParams {
  const query = new URLSearchParams({
    v: '2',
    tid: GA_MEASUREMENT_ID,
    cid: hit.clientId,
    sid: String(hit.sessionId),
    seg: hit.engaged ? '1' : '0',
    en: hit.name,
    // Assembled here from the cleaned path, never taken from the client.
    dl: `https://${SITE_HOST}${hit.path}`,
    _et: String(hit.engagementMs)
  });

  if (hit.sessionCount) query.set('sct', String(hit.sessionCount));
  if (hit.referrer) query.set('dr', hit.referrer);
  if (hit.firstVisit) query.set('_fv', '1');
  if (hit.entry) {
    query.set('_nsi', '1');
    query.set('_ss', '1');
  }

  for (const [key, value] of Object.entries(cleanParams(hit.params))) {
    if (key === 'page_path') continue; // `dl` carries the page
    query.set(typeof value === 'number' ? `epn.${key}` : `ep.${key}`, String(value));
  }

  return query;
}

/**
 * Is this deployment collecting anything?
 *
 * The POST answers 204 to everything on purpose, which left no way at all to
 * tell a configured deployment from one whose environment variable never took
 * — and Vercel only applies a new variable on the next deploy, so "I added
 * the key" and "the key is live" are different statements.
 *
 * `GA_API_SECRET` is no longer sent anywhere (this protocol takes none), but
 * its presence is still the switch, so a preview or a local server collects
 * nothing. Says whether it is present, never what it is. Whether events
 * arrive is answered by GA's Realtime report: this protocol answers 204 to
 * anything, so there is no verdict to ask for.
 */
export async function GET() {
  return NextResponse.json({
    configured: Boolean(process.env.GA_API_SECRET),
    measurementId: GA_MEASUREMENT_ID
  });
}

export async function POST(request: Request) {
  // Always 204, whatever happens. A measurement endpoint that reports on
  // itself is a way to probe the site, and there is nothing the page would
  // do with the answer anyway.
  const ok = () => new NextResponse(null, { status: 204 });

  if (!process.env.GA_API_SECRET) return ok(); // not configured: collect nothing

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return ok();
  }

  const {
    name, clientId, sessionId, sessionCount, path, params, engagementMs, referrer,
    entry, firstVisit, engaged
  } = (payload ?? {}) as Record<string, unknown>;

  if (typeof name !== 'string' || !KNOWN_EVENTS.has(name)) return ok();

  const id = cleanClientId(clientId);
  if (!id) return ok();

  // A visit without a usable session id is counted as its own visit rather
  // than folded into the browser's, which is what the first version did.
  const session = cleanSessionId(sessionId) ?? Math.floor(Date.now() / 1000);

  const hit = buildHit({
    name,
    clientId: id,
    sessionId: session,
    sessionCount: cleanCount(sessionCount),
    path: cleanPath(path),
    params,
    engagementMs: cleanEngagement(engagementMs),
    referrer: cleanReferrer(referrer),
    entry: entry === true,
    firstVisit: firstVisit === true,
    engaged: engaged === true
  });

  try {
    // No body and no headers of the visitor's: what Google gets is this URL.
    await fetch(`${GA_ENDPOINT}?${hit}`, { method: 'POST' });
  } catch {
    // Google being unreachable is not the player's problem.
  }

  return ok();
}
