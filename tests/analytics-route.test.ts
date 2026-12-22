import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GET, POST } from '@/app/api/analytics/route';

/**
 * What the server actually sends to Google.
 *
 * This is the test that matters. Four releases went out believing the room
 * id had stopped reaching Google, each time on the strength of a check that
 * could not see the requests that mattered. Here the request is the thing
 * under test: the outgoing hit is inspected directly, so there is nothing to
 * miss.
 */

const GA_COLLECT = 'https://www.google-analytics.com/g/collect';

let sent: { url: string; init?: RequestInit }[] = [];

const post = (payload: unknown, headers: Record<string, string> = {}) =>
  POST(new Request('https://games.okhten.com/api/analytics', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  }));

const ROOM = 'a6a7ac96-f617-4b55-ba3a-8c9fb76c651a';
const CLIENT = '00000000-0000-4000-8000-000000000000';

const SESSION = '1762700000';

const validEvent = (over: Record<string, unknown> = {}) => ({
  name: 'lobby_created',
  clientId: CLIENT,
  sessionId: SESSION,
  path: '/play',
  params: { game: 'coup' },
  ...over
});

beforeEach(() => {
  sent = [];
  vi.stubEnv('GA_API_SECRET', 'test-secret');
  vi.stubGlobal('fetch', (url: string, init?: RequestInit) => {
    sent.push({ url: String(url), init });
    return Promise.resolve(new Response(null, { status: 204 }));
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

/** Everything that left, decoded and flattened to one searchable string. */
const everythingSent = () => decodeURIComponent(JSON.stringify(sent));

/** The first hit's fields, as Google reads them. */
const hit = () => new URL(sent[0].url).searchParams;

describe('the room id never reaches Google', () => {
  it('strips it from the reported address', async () => {
    await post(validEvent({ path: `/game/coup?id=${ROOM}` }));

    expect(everythingSent()).not.toContain(ROOM);
    expect(hit().get('dl')).toBe('https://games.okhten.com/game/coup?id=redacted');
  });

  it('strips it even when the client forgot to', async () => {
    // The client redacts too, but a page can be tampered with and a route
    // handler cannot. This is the pass that counts.
    await post(validEvent({ path: `/game/dots?id=${ROOM}&code=SECRET` }));

    expect(everythingSent()).not.toContain(ROOM);
    expect(everythingSent()).not.toContain('SECRET');
  });

  it('strips one hidden inside returnUrl', async () => {
    await post(validEvent({ path: `/?returnUrl=%2Fgame%2Fcoup%3Fid%3D${ROOM}` }));

    expect(everythingSent()).not.toContain(ROOM);
  });

  it('builds the address itself rather than taking one', async () => {
    // The failure that cost four releases was gtag filling this field in on
    // its own. Here it is assembled from the cleaned path and nothing else.
    await post(validEvent({
      path: `/game/coup?id=${ROOM}`,
      params: { game: 'coup', page_location: `https://evil.example/?id=${ROOM}`, dl: 'https://evil.example/' }
    }));

    expect(everythingSent()).not.toContain(ROOM);
    expect(everythingSent()).not.toContain('evil.example');
    expect(hit().getAll('dl')).toEqual(['https://games.okhten.com/game/coup?id=redacted']);
  });

  it('passes on nothing of the visitor\'s request', async () => {
    // The privacy policy promises Google never sees the visitor's IP
    // address; it sees our server. No header is forwarded at all.
    await post(validEvent(), {
      'user-agent': 'Mozilla/5.0 VisitorBrowser',
      'x-forwarded-for': '203.0.113.7',
      cookie: 'sb-access-token=abc'
    });

    expect(sent[0].init?.headers).toBeUndefined();
    expect(sent[0].init?.body).toBeUndefined();
    const out = everythingSent();
    expect(out).not.toContain('VisitorBrowser');
    expect(out).not.toContain('203.0.113.7');
    expect(out).not.toContain('sb-access-token');
  });
});

describe('what the server refuses', () => {
  it('sends nothing without an API secret', async () => {
    vi.stubEnv('GA_API_SECRET', '');
    await post(validEvent());

    expect(sent).toEqual([]);
  });

  it('rejects an event name it does not declare', async () => {
    await post(validEvent({ name: 'something_invented' }));

    expect(sent).toEqual([]);
  });

  it('rejects a client id that is not one we would have made', async () => {
    await post(validEvent({ clientId: 'user-42' }));

    expect(sent).toEqual([]);
  });

  it('drops parameters that are not on the allow-list', async () => {
    await post(validEvent({
      params: {
        game: 'coup',
        userId: 'd5fd3a34-7fd3-484e-b557-96a095320c99',
        email: 'someone@example.com',
        nickname: 'Player'
      }
    }));

    const out = everythingSent();
    expect(out).not.toContain('d5fd3a34');
    expect(out).not.toContain('example.com');
    expect(out).not.toContain('nickname');
    expect(hit().get('ep.game')).toBe('coup');
  });

  it('sends numbers as numbers and text as text', async () => {
    await post(validEvent({ params: { game: 'coup', players: 4, is_private: true } }));

    expect(hit().get('epn.players')).toBe('4');
    expect(hit().get('ep.is_private')).toBe('true');
  });

  it('caps a long string rather than forwarding it whole', async () => {
    await post(validEvent({ params: { reason: 'x'.repeat(500) } }));

    expect(hit().get('ep.reason')?.length).toBeLessThanOrEqual(120);
  });

  it('survives a body that is not JSON at all', async () => {
    const res = await POST(new Request('https://games.okhten.com/api/analytics', {
      method: 'POST',
      body: 'not json'
    }));

    expect(res.status).toBe(204);
    expect(sent).toEqual([]);
  });
});

describe('the endpoint gives nothing away', () => {
  it('answers 204 whether or not it did anything', async () => {
    const good = await post(validEvent());
    const bad = await post(validEvent({ name: 'nope' }));

    // A measurement endpoint that reports on itself is a way to probe the
    // site; both answers look the same from outside.
    expect(good.status).toBe(204);
    expect(bad.status).toBe(204);
  });

  it('addresses Google and nowhere else', async () => {
    await post(validEvent());

    expect(sent).toHaveLength(1);
    expect(sent[0].url.startsWith(`${GA_COLLECT}?`)).toBe(true);
    expect(hit().get('tid')).toBe('G-EN84T7BSHC');
    expect(hit().get('v')).toBe('2');
  });
});

describe('sessions', () => {
  it('reports the visit, not the browser', async () => {
    // The first version sent the client id here, which put every event a
    // person ever fired into one session that never ended — GA would then
    // never count a second visit.
    await post(validEvent());

    expect(hit().get('cid')).toBe(CLIENT);
    // GA4 takes a positive integer here; a UUID left every session uncounted.
    expect(hit().get('sid')).toBe(SESSION);
  });

  it('starts a visit of its own when no session is offered', async () => {
    await post(validEvent({ sessionId: undefined }));

    expect(hit().get('sid')).toMatch(/^[1-9]\d*$/);
  });

  it('refuses a session id that is not one we would have made', async () => {
    for (const bad of ['; drop table lobbies', '11111111-1111-4111-8111-111111111111', '0', '-5']) {
      sent = [];
      await post(validEvent({ sessionId: bad }));
      expect(hit().get('sid')).not.toBe(bad);
      expect(hit().get('sid')).toMatch(/^[1-9]\d*$/);
    }
  });

  it('passes which visit of the browser it is, and nothing odd', async () => {
    await post(validEvent({ sessionCount: 3 }));
    expect(hit().get('sct')).toBe('3');

    for (const bad of [0, -1, 2.5, '3', 10_000_000]) {
      sent = [];
      await post(validEvent({ sessionCount: bad }));
      expect(hit().get('sct')).toBeNull();
    }
  });
});

// Under the Measurement Protocol GA read 0 new users and 0 engaged sessions,
// and every visit "Unassigned": that protocol may not carry gtag's markers,
// and GA builds all three from them.
describe('the markers GA builds visits from', () => {
  it('opens a visit only on the event the page marked as its entry', async () => {
    await post(validEvent({ entry: true }));
    expect(hit().get('_ss')).toBe('1');
    expect(hit().get('_nsi')).toBe('1');

    sent = [];
    await post(validEvent());
    expect(hit().get('_ss')).toBeNull();
    expect(hit().get('_nsi')).toBeNull();
  });

  it('marks a browser\'s first visit only when the page says so', async () => {
    await post(validEvent({ firstVisit: true }));
    expect(hit().get('_fv')).toBe('1');

    sent = [];
    await post(validEvent({ firstVisit: 'yes' }));
    expect(hit().get('_fv')).toBeNull();
  });

  it('flags an engaged visit, and says so when it is not', async () => {
    await post(validEvent({ engaged: true }));
    expect(hit().get('seg')).toBe('1');

    sent = [];
    await post(validEvent());
    expect(hit().get('seg')).toBe('0');
  });

  it('leaves campaign tags on the landing address for GA to read', async () => {
    await post(validEvent({ entry: true, path: '/?utm_source=okhten&utm_medium=site&utm_campaign=launch' }));

    const landing = new URL(hit().get('dl') ?? '');
    expect(landing.searchParams.get('utm_source')).toBe('okhten');
    expect(landing.searchParams.get('utm_medium')).toBe('site');
    expect(landing.searchParams.get('utm_campaign')).toBe('launch');
  });
});

describe('engagement and source', () => {
  it('passes the visible time the page measured', async () => {
    await post(validEvent({ engagementMs: 42_000 }));
    expect(hit().get('_et')).toBe('42000');
  });

  it('keeps it between 1 ms and half an hour', async () => {
    await post(validEvent({ engagementMs: 10 * 60 * 60 * 1000 }));
    expect(hit().get('_et')).toBe(String(30 * 60 * 1000));
    sent = [];
    await post(validEvent({ engagementMs: 'lots' }));
    expect(hit().get('_et')).toBe('1');
  });

  it('reports where the visit came from as an origin only', async () => {
    await post(validEvent({ entry: true, referrer: 'https://www.google.com/search?q=spyfall+online' }));
    expect(hit().get('dr')).toBe('https://www.google.com/');
    expect(everythingSent()).not.toContain('spyfall');
  });

  it('says nothing about a move within the site or a strange referrer', async () => {
    for (const referrer of ['https://games.okhten.com/ru', 'javascript:alert(1)', 'not a url']) {
      sent = [];
      await post(validEvent({ referrer }));
      expect(hit().get('dr')).toBeNull();
    }
  });

  it('does not credit a visit to the Google sign-in page it came back through', async () => {
    // On 2026-11-20 GA put 8 of the day's 12 visits down to accounts.google.com.
    await post(validEvent({ entry: true, referrer: 'https://accounts.google.com/' }));
    expect(hit().get('dr')).toBeNull();
  });

  it('does not report the page twice', async () => {
    // The address is `dl`; a page_path parameter beside it would be noise.
    await post(validEvent({ name: 'page_view', params: { page_path: '/play' } }));
    expect(hit().get('ep.page_path')).toBeNull();
    expect(hit().get('en')).toBe('page_view');
  });
});

describe('the health check', () => {
  it('says a deployment with a secret is configured', async () => {
    const body = await (await GET()).json();

    expect(body.configured).toBe(true);
  });

  it('says a deployment without one is not', async () => {
    vi.stubEnv('GA_API_SECRET', '');
    const body = await (await GET()).json();

    expect(body.configured).toBe(false);
  });

  it('never repeats the secret back', async () => {
    vi.stubEnv('GA_API_SECRET', 'super-secret-value');
    const text = JSON.stringify(await (await GET()).json());

    expect(text).not.toContain('super-secret-value');
  });

  it('does not call Google', async () => {
    await GET();

    expect(sent).toEqual([]);
  });
});
