# Analytics

Usage measurement, arranged so that a room link cannot reach Google.

## Shape

Nothing Google supplies runs in the browser. There is no gtag, no Google
script tag, no Google cookie.

```
page  ──POST──▶  /api/analytics  ──▶  GA4 /g/collect (gtag's wire format)
```

The page posts `{ name, clientId, sessionId, sessionCount, path, params,
engagementMs, referrer, entry, firstVisit, engaged }` to this site's own
route handler. The handler validates it, cleans it again, builds the page
address itself and forwards one hit to Google. No header of the visitor's
request goes with it — no IP address, no browser string.

## Sessions, engagement, new visitors, source

Since 2026-11-19 the server speaks gtag's own collection protocol
(`https://www.google-analytics.com/g/collect`, `v=2`), not the Measurement
Protocol. The Measurement Protocol may not carry gtag's first-visit,
session-start or engaged-session markers, and GA builds New users, Engaged
sessions and every session's channel from exactly those. Under it they read
0, 0 and "Unassigned" — checked in GA on 2026-11-17, a full day after
`campaign_details` (2.15.5) had been tried as the documented substitute. The
owner chose this transport over loading gtag in the browser on 2026-11-19.

This protocol is the one every gtag page uses, but Google does not document
it. If GA stops showing visits, look here first. It answers 204 to
anything, so the only check is GA's Realtime report.

What each hit carries, and who decides it:

| field | meaning | decided by |
|---|---|---|
| `cid` | the browser's random id (UUID) | page, checked by server |
| `sid` | the visit's start in Unix seconds — GA4 needs a positive integer | page, checked by server |
| `sct` | which visit of this browser it is | page (stored with the visit) |
| `_fv=1` | this browser's first event: GA records `first_visit` (New users) | page (`firstVisit`) |
| `_ss=1`, `_nsi=1` | the visit's first event: GA records `session_start` and takes the channel from this hit | page (`entry`) |
| `seg` | `1` once the visit is engaged: 10 s on screen or a second page view, GA's rule | page (`engaged`) |
| `_et` | visible time since the previous event; a hidden tab does not count | page, capped by server |
| `dl` | the page address, **built by the server** from the cleaned path; campaign tags on it give the channel | server |
| `dr` | the referring site as an origin only (`https://www.google.com/`), on the visit's first event, and only the first visit of a page load (`document.referrer` does not change on in-app navigation); never `accounts.google.com`, the sign-in page a visit comes back through | page, cut to origin and filtered by server (`SIGN_IN_HOSTS`) |
| `en`, `ep.*`, `epn.*` | the event and its allow-listed parameters (text and numbers) | server |

The last page of a visit sends its visible time as `page_engagement` when
the tab is hidden. On a new visit, the time since the previous event belongs
to the old visit and is not counted.

## Why, and not as a preference

gtag attaches the page address to every hit and fills that field in itself,
from `document.location`. On this site a game screen's address is
`/game/<game>?id=<room uuid>`, and a room link *is* the invitation — for a
private room it is the only thing between the room and a stranger.

Four releases tried to make gtag report a redacted address. Each shipped, and
each still leaked when measured end to end on a real room:

| release | what was tried | result |
|---|---|---|
| 2.4.0 | `redactUrl` + `config` with `page_location` | leaked |
| 2.4.1 | `page_location` spread into every event | leaked |
| 2.5.1 | `gtag('set', 'page_location', …)` before each hit | leaked |
| 2.5.2 | `page_location` in the event parameters | leaked |

Two of those were reported as fixed on the strength of a check that watched
only `fetch` and `sendBeacon`. gtag sends most hits by image pixel and XHR, so
the check never saw the hits that mattered and cleared them twice.

With the browser out of the loop, the address is a string
`src/app/api/analytics/route.ts` assembles. There is nothing to override.

## What the server refuses

`src/app/api/analytics/route.ts`, covered by `tests/analytics-route.test.ts`:

- an event name that is not in `GA_EVENTS`
- a `clientId` that is not a UUID this site would have generated
- any parameter not in `ALLOWED_PARAMS` — dropped, not forwarded
- `id`, `code`, `returnUrl`, `token`, `access_token` in the path — replaced
  with `redacted`, **again**, because the client's pass is not trusted
- a `page_location` or `dl` supplied by the client — ignored; the server builds it
- anything at all, if `GA_API_SECRET` is unset

It answers `204` in every case. A measurement endpoint that reports on itself
is a way to probe the site.

The visitor's IP does not reach Google either: the request comes from the
server, and no header of the visitor's request is forwarded — no IP, no
user agent, no cookie.

## Configuration

`GA_API_SECRET` — set in Vercel as an environment variable (it was created
in GA4 under *Admin → Data Streams → the stream → Measurement Protocol API
secrets*). Since the move to `/g/collect` it is not sent anywhere; its
presence is still the on-switch, so previews and local servers collect
nothing. Keep it server-side only, never `NEXT_PUBLIC_`.

Without it the route collects nothing and the site behaves exactly as if
analytics were off.

## Seeing it broken down by game

Every event carries `game`, and the lifecycle events carry `players`,
`max_players`, `is_private`, `result`, `duration_seconds` and `where`. GA
stores all of them but shows none of them in a report until each is
registered as a custom dimension — so out of the box the Events report says
`match_started` and not which game.

*Admin → Custom definitions → Create custom dimension*, scope **Event**, and
the event parameter name typed exactly as it is sent:

| dimension | parameter | what it answers |
|---|---|---|
| Game | `game` | which games are played |
| Players | `players` | how many sat down |
| Max players | `max_players` | what sizes rooms are made for |
| Private | `is_private` | how many rooms are private |
| Result | `result` | win or loss |
| Duration | `duration_seconds` | how long a match runs |
| Where | `where` | which path an error or closure came from |

Registration is not retroactive: a dimension starts collecting from the
moment it is created, so it is worth doing all of them at once.

## Is it actually running?

```
GET /api/analytics  → { configured, measurementId }
```

`configured` says whether this deployment has `GA_API_SECRET`. Vercel applies
a new environment variable only on the next deploy, so "the key was added" and
"the key is live" are different statements and this is the one that answers
the second.

Whether events arrive is answered by GA itself: *Reports → Realtime* shows a
visit within a minute. `/g/collect` answers 204 to anything, so there is no
verdict to ask for (the old `validate=1` asked the Measurement Protocol's
debug endpoint, which does not judge this protocol).

It carries a secret or anything about a visitor. That analytics exists is
already on the consent banner and in the privacy policy.

## Checking it

`tests/analytics-route.test.ts` inspects the outgoing payload directly, which
is what the four failed attempts lacked — it asserts on the request rather
than on a function that was correct all along. Removing the redaction from the
route fails four of its tests; that check was run.

If ever verifying in a browser again, intercept **all four** transports —
`fetch`, `navigator.sendBeacon`, `XMLHttpRequest.prototype.open`, and the
`src` setter on `HTMLImageElement.prototype`. Missing the last two is what
produced two false clears.
