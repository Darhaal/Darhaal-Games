# Changelog

All notable changes to Darhaal Games. The in-app changelog (RU/EN) lives in
[`src/constants/version.ts`](src/constants/version.ts) — keep both in sync when
releasing.

Format: [Semantic Versioning](https://semver.org/). Types: **major** = platform
milestone, **minor** = new game mode / feature, **patch** = fixes & improvements.

## [Unreleased]

## [2.15.7] — 2026-12-21 (patch)

### Added
- **The public game pages show what is in the games.** Timler's page counts
  its photos by decade and its paintings by era, Wikiler's its articles by
  topic, Songler's its songs by category, each in the page's language.
  Spyfall's page opens the twenty roles of every location in the Classic
  pack. The numbers come from the pools themselves, and a test fails when a
  rebuilt pool and the page disagree.
- **Flager's page shows how the game works and which flags look alike.** It
  draws one guess, counts the 245 flags by continent and lists the 11 pairs
  that match by at least 95% under the game's own rule.
- Spyfall's and Coup's pages say who made the tabletop games and that this
  site is not affiliated with them.

### Changed
- Spyfall's title and description in search name its 330 locations.
- **Flager comes first** in the lists of games on the home page and /games, and
  its title, heading, tagline and description say what the game is.
- **A new link preview for the home page.** Shared links to
  games.okhten.com (and /ru, /uk) now unfold into a picture of the boards —
  Reversi, Minesweeper, Wall Rush, Battleship, Dots & Boxes and Flager's
  flags — with the name and the tagline in the page's language, instead of a
  dark card with text. Game pages keep their own cards.

### Fixed
- **Flager answers with the country you typed.** Enter sent the first country
  that contained the text: «Судан» gave South Sudan, "Russia" gave Belarus,
  «ОАЭ» gave Saudi Arabia. The closest name now comes first, and a country
  already tried is no longer answered with its namesake.
- Flager finds the usual spellings: without hyphens, accents or apostrophes,
  and by names such as «Бирма», Vatican or Great Britain.
- Every flag is now equally likely in Flager. The old shuffle dealt some of
  them several times as often as others.
- Flager's result screen, the statistics and the series score agree. Played
  alone, a win is more than half of the flags, and the screen now says so; a
  match in which nobody scored has no winner; the leader of a match keeps the
  win when the rivals walk out; and a defeat no longer plays the victory tune.
- Flager's accuracy no longer counts the last round twice.
- A flag picture that fails to load in Flager is asked for again, and after
  that there is a button to retry; the round used to stay on a spinner.
- The cursor returns to Flager's answer field when a round opens and after a
  suggestion is clicked.
- **Flager's page described another game.** It said the flag appears by itself,
  a mistake costs no points and typos do not matter. It now follows the real
  rules: guesses open the flag, an extra one costs 50 points, a second costs 10.
- The language links on a game's page, the privacy policy and the changelog led
  to the list of games; they now open the same page in the other language.
- **Links to /games, /privacy and /changelog unfolded without a picture.** They
  now use the home page's.
- The sitemap dates each game page by its own last change, and a game's
  structured data points at its own picture instead of the site's logo.
- **Google Analytics credited most visits to "accounts.google.com".** On
  20 Nov it was 8 of the day's 12 sessions, all "Referral": the Google sign-in
  page a visitor comes back through, and a referrer the page kept reporting
  for later visits in the same tab. The sign-in page is no longer a source,
  and a page load's referrer goes to its first visit only.
- **Google Analytics showed no new users, no engaged sessions and every visit
  as "Unassigned".** The server forwarded events over the Measurement
  Protocol, which may not carry the first-visit, session-start and
  engaged-session markers GA builds those figures from; `campaign_details`
  (2.15.5) did not fill the channel either (GA, 16 Nov). It now sends each
  event in gtag's own wire format (`/g/collect`) with those markers, the
  landing address it builds itself and the referring site as an origin. The
  browser still loads nothing from Google, no Google cookie is set and no IP
  address or browser string is forwarded. The separate `new_visitor` event is
  gone: GA counts new users itself now.
- **Google profile photos never showed as avatars.** A Google sign-in stores
  its photo (`lh3.googleusercontent.com`) as the avatar, and that host was not
  allowed in the image optimizer, which answered 400 — a blank avatar on the
  home screen, in lobbies, in games and in settings for most accounts.
- **Googlebot spent a quarter of its visits on copies of the home page.**
  Every game page's Play links to `/?returnUrl=/create?game=…`; `nofollow`
  did not keep Google away, and on 12 Nov ten of its forty page fetches here
  went to those copies instead of game pages. robots.txt now disallows
  `/*?returnUrl=`.

## [2.15.6] — 2026-11-16 (patch)

### Changed
- **Supabase's new API keys.** The app reads
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_…`) and the local
  authz test `SUPABASE_SECRET_KEY` (`sb_secret_…`) instead of the JWT
  `anon` / `service_role` keys, which Supabase retires in 2027.

## [2.15.5] — 2026-11-15 (patch)

### Fixed
- **Analytics counted no sessions, no engagement and no new visitors.** The
  session id was a UUID where GA4 takes only a number, and every event
  claimed 1 ms of engagement. A visit is now numbered by its start, the page
  reports the time it was actually on screen (the last page's share when the
  tab is hidden), a new browser sends `new_visitor` (GA4 refuses its own
  `first_visit` over this protocol), and a visit's first event carries the
  referring site as an origin.
- **Every visit read "Unassigned" in GA4.** A visit's first event now sends
  `campaign_details` with its source and medium, worked out as gtag would:
  campaign tags on the landing address, else the referring site (search
  engines as organic, other sites as referrals), else direct.
- **Russian and Ukrainian pages said they were English.** `<html lang>` now
  follows the path before the first paint and after client navigation, and
  `/ru` and `/uk` answer with `Content-Language`.
- **The consent banner covered the first paragraph on a phone.** It is one
  short line with two small, equal buttons there, and it speaks the page's
  language on /ru and /uk to someone who has not picked one.
- **Accepting analytics could blank the page in older browsers.** Without
  `crypto.randomUUID` (Safari before 15.4, plain-http pages) making the
  browser id threw out of the page's effect; the id now has a fallback, and
  nothing in analytics can throw into the page.

### Changed
- The privacy policy lists the two new analytics fields (time on screen,
  the referring site's address). The changelog is no longer in the sitemap
  (still linked from every footer), and Open Graph names Ukrainian among
  the alternate locales.

## [2.15.4] — 2026-11-09 (patch)

### Changed
- **The home page is the landing, not a sign-in screen.** A signed-out
  visitor (and Google, which renders the page) used to get a full-height
  sign-in card in front of the description. The landing now stays the page:
  the hero has "Play as guest" as its main button and "Sign in" opens the
  form in a dialog.
- **"Play" on a game page opens that game's room.** The button used to lead
  to the English home page whatever the page's language, and the game had to
  be picked again after signing in. Now it signs the visitor in (or lets
  them play as a guest) in the page's own language and opens the create
  screen with that game's settings, one tap from a room and its invite link.
- **The public pages have their red back.** The home page, the games list
  and the game pages were black and grey text: now a phrase of each
  headline, the section headings' marks, the facts' labels and the step
  numbers are red, "Play as guest" and the header's "Play" are red buttons,
  and the closing "Play" panel is light with a red tint instead of a dark
  slab.
- **A newcomer keeps the page's language.** Someone who starts playing from
  `/ru` or `/uk` gets the app in that language unless they had already
  picked one in the settings.

### Security
- **Next.js 16.4.5.** `npm audit` flagged 16.3.8 as critical: remote code
  execution through the image optimizer with SVG files
  (GHSA-2464-fhr4-w9xw) and through `use cache` functions returning typed
  arrays (GHSA-673q-mjm6-r5xr), and a Server Actions denial of service
  (GHSA-p3m5-59mp-jv5r). `eslint-config-next` follows.

### Fixed
- **"Open the platform" on the games list led to the English home page**
  whatever language the list was read in; it now opens the home page in
  that language.
- **The sign-in redirect accepts only paths on this site.** `returnUrl` could
  name another site, which the sign-in form then opened.

## [2.15.3] — 2026-10-13 (patch)

### Changed
- **The footer credits the studio with a link.** "© 2026 Okhten Group LLC"
  in every footer — the public pages, the main menu, the create screen — links
  the company to okhtengroup.com in the page's language.

## [2.15.2] — 2026-10-09 (patch)

### Added
- **Wikiler in Ukrainian.** A Ukrainian interface now reads uk.wikipedia.org
  instead of the English article. Word forms are grouped by a Ukrainian
  stemmer; a word with an apostrophe (м'ясо, сім'я) is one word whichever
  apostrophe is typed; Ukrainian function words are open from the start and
  its reference sections are skipped. The topic pool carries Ukrainian titles
  and views, and the random difficulty bands are set for Ukrainian readership — an
  article there is read about a seventh as much as in Russian.

### Fixed
- **Wikiler's random article skipped most of Wikipedia.** Views were asked
  in the same request as the random batch, and Wikipedia fills them in for
  only part of it, leaving the rest to a continuation the code never
  followed — so most long articles read as unread and were passed over
  (Ukrainian ones nearly all, so a Ukrainian round never started). Views are
  now asked for the long candidates themselves, continuation followed.
- **A long Wikiler match on a small topic could stall.** Once a difficulty's
  third of the topic was played out, the next round was never drawn; it now
  goes on with the rest of the topic.
- **Entrance animations did nothing.** Dialogs, toasts and panels carried
  `animate-in` / `fade-in` / `zoom-in` classes from a plugin that was never
  installed; tw-animate-css is in now. A system set to reduce motion gets
  none.
- **The lobby said "Player" in English** under every player but the host,
  whatever the language.
- **The installed app's description** (the PWA manifest) was Russian for
  everyone; it is English now, like the site at bare paths.

### Changed
- The Wikiler pool builder takes any list of languages, and waits out a
  dropped connection instead of losing an hour's run.

## [2.15.1] — 2026-10-08 (patch)

### Added
- **Ukrainian.** The whole site in a third language: the interface, every
  game — 330 Spyfall locations with their 6,600 roles, 245 countries in
  Flager (searchable in Ukrainian, with its own short forms), Coup's cards and
  log, achievements, the rules, the in-app history of changes — and the
  public pages under `/uk`, indexed beside English and Russian with
  three-way hreflang. Pick it in the settings or on the sign-in card;
  a newcomer on `/uk` starts in it. Wikiler (Wikipedia articles) and Timler
  (photo captions) come in Russian and English only, so a Ukrainian reader
  gets the English article and caption. WASD also works on a Ukrainian
  keyboard (S is "і" there).
- **A dark theme.** Light, dark, or following the system — in General
  settings, applied before the page paints so there is no light flash. Every
  colour of the design system became a theme token, the boards included:
  dark cells on a lighter grid, seat colours softened toward the dark cell,
  Coup's role colours lighter on dark cards. A contrast check compared every
  text on the public pages, the menu, the settings and all eleven games in
  both themes.
- **Delete your account.** Settings → Account → Delete account, confirmed by
  typing your name: profile, stats, match history, achievements, uploaded
  avatars and the rooms you host go, at once. The privacy policy had promised
  this since 2.2; now it is true.
- **Keep a guest's progress.** A guest can add an email (and, after
  confirming it, a password) or link Google, and the same account — stats,
  achievements, avatar — becomes permanent instead of expiring after 30 days.
- **Change your email** in the settings, confirmed at both addresses; the
  settings show how you sign in (email, Google).
- **Turn and start alerts.** When it is your move, or a match starts, while
  the tab is in the background, its title flashes and a chime plays — and,
  if you allow it, the system shows a notification. On by default, both
  switchable in General settings.
- **Turn the room chat off**, and **two volumes**: sound effects and
  Songler's music, which now follows the settings even mid-round.

### Changed
- **The sign-in screen, redrawn for phones.** The card no longer slides
  sideways when a field is tapped: the page around it clipped its background
  blobs with `overflow: hidden`, which a browser still scrolls to bring a
  focused field into view, so on a phone the whole card shifted off centre
  (the same fix on /create, /play and /achievements). The logo sits on one
  line above the card, the card has a real title and a line under it, a
  language switch, and "Continue with Google" and "Play as guest" as full-width
  buttons with Google's mark. Fields are 16 px on a phone so iOS no longer
  zooms in on focus, and they tell the browser what they hold (username,
  email, current or new password) for autofill. The common Supabase errors
  — wrong password, unconfirmed email, taken email, short password — read
  in the player's language. On /ru a newcomer gets the card, and the menu
  after signing in, in Russian; a language already picked still wins.
  The links under the card follow it instead of being pinned to the bottom,
  where they slid under a tall card on a short phone.
- **Settings, rebuilt.** A sheet from the bottom on a phone (it was a fixed
  680 px panel, cut off on a shorter screen) and a centred panel from tablet
  width up, with tabs as a segmented row on a phone and a side list on wider
  screens. Profile: the avatar with a camera button, the name always
  editable with a Save button that appears once it changes, uploads and the
  collection as one grid with the current avatar ringed; deleting an upload
  works on touch screens, where the hover-only button never appeared.
  General: theme, language, the two volumes with mute buttons, alerts and
  chat. Account: sign-in methods, email, password and deletion. The page
  behind no longer scrolls under it, every string is in all three languages
  (some were English only), and a failed avatar upload now says so instead
  of failing silently.

### Fixed
- **A registered player's name is theirs.** Renaming in the settings did not
  check whether the name was taken, and signing in by username resolved the
  first match — so taking someone's name could send their username sign-in
  to your address. The database now refuses a rename onto a registered
  player's name (case-insensitive; guests sharing "Player" are not counted),
  and sign-up with a taken Google display name adds a short suffix instead of
  failing.
- **The profile's email follows the account's**, so username sign-in works
  after an email change or a guest's upgrade; clients can no longer rewrite
  the email, id or creation date on their own profile row.
- The privacy policy said an interrupted match is deleted after seven days;
  since 2.14.4 it is half an hour.
- Public game pages: Flager's last step described Wikiler's article; Wall
  Rush still said there was no three-player game and left the three-way mode
  out of its modes and wall counts; the Russian Coup page said the coup is
  forced at seven coins (it is ten).

### Engineering
- `supabase/migrations/20261008000000_account_settings.sql` (applied):
  `delete_my_account()`, `username_taken(name)`, the `profiles_unique_username`
  trigger, `get_login_email` for registered players only, the
  `on_auth_user_email_changed` sync, and profile UPDATE narrowed to
  username, full name and avatar. `scripts/authz-test.mjs` covers all of it.
- `supabase/migrations/20261008000001_advisor_fixes.sql` (applied), from
  Supabase's advisors: signed-out visitors can call only `get_login_email` and
  `username_taken`; the signup trigger functions are callable by nobody; RLS
  policies read `auth.uid()` once per statement; indexes on
  `lobbies.host_id` and `lobby_messages.user_id`. Leaked-password protection
  needs the Pro plan and stays off.
- Auth emails in English, Ukrainian and Russian — confirm sign-up, confirm a
  new email (also a guest's first), reset password, password changed — from
  `scripts/email-templates.mjs` (`--apply` pushes them); the rendered HTML is
  in `supabase/templates/`. Manual identity linking is on (guests link
  Google).
- Colour tokens in `src/app/globals.css` (`page`, `surface`, `line`,
  `divider`, `ink`/`on-ink`, `muted`, `accent`, `warm`, `scrim`, `shade`,
  `night`), Tailwind palettes mirrored for dark; `tests/theme.test.ts` fails a
  hard-coded design colour or a solid `bg-white`. CLAUDE.md and
  `docs/design-system.md` describe the tokens.
- `Lang` is `'ru' | 'en' | 'uk'` everywhere; `src/lib/locale.ts` holds the
  Intl tags, the language links and `localizedPath`. `tests/ukrainian.test.ts`
  fails a Ukrainian value with a Russian-only letter.
- Settings split into `src/components/settings/` (strings, controls, one file
  per tab); preferences in `src/lib/preferences.ts`; alerts in
  `src/lib/attention.ts`, fired by `TurnCard` and `useLobbySync`.

## [2.15.0] — 2026-10-07 (minor) — **Name That Tune**

> The eleventh game: half a second of a song, and the snippet grows with every try.

### Changed
- **The Russian pages are back in search.** Taking them out on 2026-10-05
  turned out to take out most of the site's search: Search Console showed
  about 70% of the impressions coming from Russian-speaking countries, nearly
  all for Russian Spyfall queries ranking 9th to 15th, while English queries
  sat on the fourth page and below. English stays the default at the bare
  addresses; `/ru/…` is indexed again, and every page names its translation.

### Added
- **Every Spyfall location on the game's page** — 330 in 15 packs, by pack,
  in both languages, from the game's own data. People search for the list on
  its own, and it is the most content any page can carry that no other site
  has word for word.
- **Songler — a new game, the eleventh.** Name the song from a snippet that
  grows with every try, in the spirit of Heardle and Songless: 0.5, 1, 2, 4,
  8 and 15 seconds, six tries, a Skip to hear more — and after a miss the
  longer snippet plays at once. 1–20 players hear the same song at the same
  time; the others see only how far each player has got.
  - **Score.** Named on the first try 1,000, then 800, 600, 400, 250 and 100;
    another song by the right artist but never this one, 100. The three who
    named it in the fewest tries (the quicker on a tie) get +100 / +60 / +30
    — the last place never does — and time melts up to 200 from the first
    second.
  - **37 categories**, grouped in the lobby: everything, current hits, the
    decades from the 1960s to the 2020s, fifteen genres (pop, rock, metal,
    punk, alternative, hip-hop, R&B, funk & disco, electronic, Latin, K-pop,
    country, jazz & blues, classical, afrobeats), film, Disney, game and anime
    music, Eurovision, Christmas, summer hits, French songs, and Russian pop,
    Russian rock, Russian rap, Soviet pop and Ukrainian music. Difficulty by
    how often a song is played, as in Wikiler and Timler.
  - **The answer** is picked from suggestions as you type — the title or the
    artist — drawn from every song in the game, so the list never narrows
    the answer. A remaster, a single or a live version of the right song
    counts as the right song.
  - **After a round**: the cover, title, artist and year, the whole
    30-second preview, a link to the song on Deezer, and who named it on
    which try. A live leaderboard beside the round, as in Flager and Timler.
  - Statistics split solo from together (alone, a match is won by naming
    more than half the songs), and seven achievements: a ladder of wins
    (DJ), First Note, Perfect Pitch, Clean Sweep, Last Chance, Lightning and
    Deep Cut.
  - Rules in both languages, a public page with its FAQ, the sitemap entry
    and preview card. The privacy policy now names Deezer: the browser loads
    the previews and covers from it, so it sees the player's IP address.
- **4,091 songs** from Deezer: its editors' playlists, and for Russian,
  Soviet and Ukrainian music — where Deezer has no editors — the most played
  tracks of named artists, only those where the artist is the main one.

### Engineering
- `scripts/songler-pool.mjs` builds `public/songler/songs.json` and
  `categories.json`: one song per title and artist (the most played
  version), each track looked up for its preview and year, a reissue's year
  outside its decade left out rather than shown wrong, remaster notes taken
  off titles, an artist taken only on an exact name.
- `/api/songler/preview/<id>` looks up a fresh preview link and redirects to
  it: Deezer signs the links for about fifteen minutes and sends no CORS
  headers from its API, while its CDN does — so the page decodes the MP3 with
  Web Audio and plays exactly half a second (`src/lib/songler/audio.ts`).
  The next song loads while everyone looks at the results.
- Pure rules in `src/lib/gameLogic/songler.ts` — snippets, score, places,
  when two names are one song — with tests for the core, a round played by
  several players on the in-memory room, the pool and the suggestions.

## [2.14.4] — 2026-10-07 (patch)

### Fixed
- **A room whose host has gone closes in a minute or two, not fifteen.**
  A waiting room whose last tab closed sat in the list for up to fifteen
  minutes — ten without a ping, then up to five until the sweep — and
  whoever joined it was dropped fifteen seconds later, when their client
  removed the absent host. Now a closing tab says so (`pagehide`, and
  leaving the room's page inside the site), which leaves the room a minute
  before it is swept unless anyone still inside pings; the sweep runs every
  minute instead of every five; and the list hides a waiting room nobody
  has had open for two minutes even before it is deleted. A phone switching
  apps or a sleeping laptop still keeps the full ten minutes.
- **An abandoned match is gone in half an hour, not a week.** The game
  screens now ping too, so a match is alive while anyone has it open; one
  with no ping and no move for thirty minutes is deleted (it used to be
  judged by its last move alone and kept seven days).
- **Minesweeper for three and four: every board whole, framed and centred.**
  Each board is scaled to fit its card — measured on the real cells, a
  phone's 24 px or a desktop's 32 px plus the gaps — where a 16 × 16 board
  used to spill past every edge of a quarter-screen card, its frame cut off
  and the board pushed off centre (it was centred on a guess of 32 px a
  cell). The frame is darker, with a soft shadow, so the board's edge reads
  against the page. Your own board gets most of the room: on a phone most
  of the height with the others in a strip below, on a wide screen the left
  side with the others stacked on the right. Zoom and pan still work on top.

### Engineering
- `supabase/migrations/20261007000000_lobbies_close_sooner.sql` (applied):
  `touch_lobby(id, leaving)`, `last_seen_at` readable by the list, the
  thirty-minute rule for matches, the sweep every minute.
  `scripts/authz-test.mjs` checks that only a participant can mark a room
  left and that the next ping takes it back.
- The room ping moved from the lobby screen into `useLobbySync`, which
  every game runs in every phase.
- The ping never throws (it runs from a timer, where an error goes
  unhandled), and the in-memory Supabase of the game-flow tests answers
  `auth.getSession` and `touch_lobby` — the first build of 2.14.4 passed
  every test but failed CI on the unhandled rejections.

## [2.14.3] — 2026-10-06 (patch)

### Changed
- **Timler: a leaderboard all the time.** The players card shows everyone's
  total during the round too, best first, as Flager's does — beside
  "thinking…" or "answered ✓".
- **Timler: the phone's answer bar folds.** It starts as one line — your
  year and an Answer button — so the picture and the table stay in view; a
  tap opens the full form, "Hide" folds it, and it folds itself once you
  have answered or the round moves on.

## [2.14.2] — 2026-10-06 (patch)

> Timler dates paintings too: from the Renaissance to the avant-garde, on their own or mixed with photos.

### Added
- **Timler: paintings.** A new lobby setting, "What to date": photos (the
  default, as before), paintings, or both — then each round is a photo or a
  painting, half and half. Paintings run from the 14th century to 1945 and
  have their own eras: before 1600, 1600–1799, 1800–1899, 1900–1945; the
  lobby offers only the eras the chosen kind has, and switching kinds puts
  an era it lacks back to all time. A painting round asks "When was this
  painted?", and afterwards names the painting and the painter, with the
  article and the file on Commons. Scoring is unchanged — room in
  proportion to age, so twenty years off a 16th-century canvas still gives
  over 800.
- **6,847 paintings**, from Wikidata: paintings written about on two or more
  Wikipedias whose year is known for certain — no "circa", no "between", no
  two different years, and no file whose name dates it otherwise ("1432 ca.",
  "1413-15"): 1,257 before 1600, 1,535 from 1600–1799, 3,054 from the 19th
  century, 1,001 from 1900–1945. When Wikidata names two painters, the one
  the description names is shown (one painting had an actor added as
  Kandinsky's co-author). In 18+ mode they add nudes, battles,
  crucifixions, martyrs and executions; never blood, torture or severed
  heads (Judith, Salome, John the Baptist), the Massacre of the Innocents or
  anatomy lessons.

- **Timler: "18+ only".** The 18+ setting in the advanced settings gets a
  third choice that draws only what is marked 18+ — for photos, battles,
  disasters, concentration camps and fine-art nudes; for paintings, nudes,
  battles, crucifixions, martyrs and executions. What is never in the game
  stays out here too. The round card says "18+ only" while it is on.

### Security
- `sharp` 0.35.5 (a librsvg advisory, GHSA-wq5f-xc86-pv6w — the image
  optimiser renders the SVG avatars through it) and `source-map-js` 1.2.2
  (GHSA-68fv-2mgg-jv7q). The shipped dependencies are at zero advisories again.

### Changed
- The 19th-century photo era is now "1800–1899" (it was "Before 1900"); a
  room from before keeps working.
- Antiquarian: the exact year of a photo **or painting** from before 1900.

### Engineering
- `scripts/timler-paintings.mjs` builds `public/timler/paintings/<era>.json`
  through QLever — the Wikidata Query Service times out on a million
  paintings, and Wikidata's own API turns bots away for hours while its
  replication lags; photos moved to `public/timler/photos/`. What both
  builders share (cache, retries, the Commons passes) is
  `scripts/lib/wikimedia.mjs`.
- Create-screen choices can depend on other options: a choice may be offered
  only when `showWhen` holds, and preview what it holds for the current
  values; a value taken off offer goes back to its default.

## [2.14.1] — 2026-10-05 (patch)

> English at the root, and a site that says who makes it.

### Changed
- **English is the site's default language, at the bare addresses.** `/`,
  `/games`, every game page, the privacy policy and the changelog are now in
  English, like the app, which starts in English; Russian moved to `/ru`
  (`/ru/games/coup`). The old `/en/…` addresses redirect permanently, so
  the English pages Google already lists keep their place.
- **Only English is indexed for now.** The Russian pages answer
  `noindex, follow` and are left out of the sitemap and of hreflang; one
  switch (`INDEXED_LOCALES` in `src/lib/seo.ts`) brings them back.
- **Structured data joins okhten.com's.** The company and the developer use
  the same ids okhten.com publishes (`okhtengroup.com/#organization`,
  `okhten.com/#artem-okhten`), the developer carries both spellings of the
  name, the handle and Ukrainian nationality, the site names Darhaal as an
  alternate name and its creator, and every game names its author. Before,
  the site's only organisation was a company with the games' logo and no
  people — a search for "darhaal games" was corrected to "darfall games",
  and Google's AI answer called the platform Russian.

### Added
- **Who makes Darhaal Games**, on the home page in both languages: Artem
  Okhten, a Ukrainian developer whose handle is Darhaal; the platform belongs
  to Okhten Group LLC; the source is on GitHub. Every public page links to
  the author's site and the repository in its footer, and the home page
  names the brand above its heading.

## [2.14.0] — 2026-10-05 (minor) — **Time Will Tell**

> The tenth game: a photograph, and one question — when was it taken?

### Added
- **Timler — a new game, the tenth.** Everyone sees the same photograph and
  names when it was taken: the year is a must, the day and month a bet.
  1–20 players, 1–20 rounds of 15 s to 3 min, a three-second countdown while
  the photo loads; the next one loads while everyone looks at the results.
  - **Score.** 1000 for the exact year, less the further off, with room in
    proportion to the photo's age — a quarter of its age in years, never
    under two: five years off is worth about 900 on a photo from the 1840s,
    700 on one from the 1960s, 160 on one from 2015 and 80 on one from the
    last few years. The date is a bet: the very day +300, a week off +143,
    a month off −53, further down to −100. The three most accurate get
    +100 / +60 / +30 — the last place never does. Time melts up to 200 from
    the first second, so whoever answers first loses least. A round never
    scores below 0.
  - **The results.** Everyone's answers land as bubbles in their colour with
    their avatar inside, on a timeline scaled to fit them; close answers
    stack, the right date is a red line. Under it each player's answer, how
    far off it was and the points; under the photo what it shows, a link to
    the Wikipedia article in the reader's language, the author and the
    licence.
  - **The lobby.** Era — all time, before 1900, 1900–1945, 1946–2000, since
    2001 — and difficulty by how well known the photo is, the best known
    third easy. In the advanced settings an 18+ mode, off by default, that
    adds battles, disasters and nudes in fine-art photography; even with it,
    never bodies, executions or blood.
  - **Controls.** A year slider, − and + buttons, or type the year; on a
    phone the answer stays pinned under the thumb. ← and → move the year,
    Shift for ten; Enter answers; after a round Enter presses Next.
  - **Photos: 7,543**, from Wikidata and Wikimedia Commons — notable events
    with a photo taken in the event's own year (paintings, maps and later
    pictures of a memorial are left out), and dated photographs with a
    Wikipedia article: 224 before 1900, 895 from 1900–1945, 1,054 from
    1946–2000, 5,370 since 2001. They load straight from Commons.
  - Statistics split solo from together (alone, a match is won with more
    than half the rounds within five years), and seven achievements: a
    ladder of wins (Chronicler), Bullseye (the exact year), To the Day (the
    exact date), Time Machine (5+ rounds, never more than 2 years off), So
    Close (exactly a year off), Antiquarian (the exact year of a photo
    before 1900), Lightning (the exact year within 5 seconds).
  - Rules in both languages, a public page with its FAQ, the sitemap entry
    and preview card; the privacy policy now names Wikimedia Commons beside
    Wikipedia.

### Security
- **Next.js 16.3.8.** It closes a critical advisory in `next/og`'s
  `ImageResponse` — remote code execution (GHSA-vcvr-r3jv-pc5j) — which is
  what draws the site's preview cards. The shipped dependencies are at zero
  advisories again. One remains in the linter's toolchain: `braces`, under
  `eslint-config-next`, is flagged in every version, so there is nothing to
  move to; it never reaches the site.

### Changed
- Wikiler and Timler share one set of difficulty levels
  (`src/data/difficulty.ts`).

### Engineering
- `scripts/timler-pool.mjs` builds `public/timler/<era>.json`: Wikidata in
  year slices (a long answer is cut off mid-stream), Commons in two passes —
  dates first, then categories and article use only for what passed — with
  answers cached on disk, a 30-second timeout, a batch Commons hangs on
  split until the culprit is left out, and a time budget so a run can stop
  and the next carry on (`POOL_BUDGET_MIN`).
- Pure rules in `src/lib/gameLogic/timler.ts` — the score, the places, the
  timeline's axis and bubble rows; the round is scored once, for everyone,
  by whoever closes it. Tests for the core, a round played by several
  players on the in-memory room, and the pool's eras and difficulties.
- `TODO.md`: an achievements update across all games, with Wikiler's and
  Timler's first sets in it.

## [2.13.0] — 2026-10-02 (minor) — **Easy, Medium, Hard**

> Every Wikiler topic in three difficulties, by how well known its articles are.

### Added
- **Difficulty in Wikiler**, beside the topic: Any, Easy, Medium, Hard. A
  topic's articles are ranked by how much they are read in the round's
  language — views in the last 30 days — and cut in thirds: the most read
  third is Easy, the least read Hard. So every topic comes in three
  variations ("All people — easy" is the most famous third of them). A
  random article uses view bands instead (en: 20,000+ / 3,000–20,000 /
  under 3,000; ru: 5,000+ / 800–5,000 / under 800) and falls back to the
  pool at the same difficulty. The round's label names it.
- The topic pool carries each title's views (`public/wikiler/<topic>.json`
  rows are titles, then views); `byDifficulty` in `src/lib/wikiler/pick.ts`
  makes the thirds, and `tests/wikiler-pool.test.ts` checks every topic has
  at least 15 articles per difficulty in each language.

## [2.12.4] — 2026-10-02 (patch)

### Changed
- **Wikiler opens a quarter of the words by default** (75% hidden, was 90%).
- **The title's translations never open at the start.** The bracket right
  after an article's bold title holds the title in other languages, its
  transcription and dates — «Аристотель (др.-греч. Ἀριστοτέλης, …)»,
  "Isaac Newton (/ˈnjuːtən/; …)". A random opening could show
  "Ἀριστοτέλης" or "Newton" and give the answer away; the words of that
  bracket are now held back like the title's own, and open only when typed.
  The text itself is unchanged.

### Fixed
- **On a phone the chat button covered Wikiler's send button.** During a
  round the guess bar is pinned to the bottom of a phone screen, so the chat
  button moves to the top there; on a wide screen it stays in its corner.

## [2.12.3] — 2026-09-30 (patch)

### Changed
- **Wikiler costs less per attempt.** A missed word costs 10 and a word the
  article has costs 2, however often it occurs (was 25 for a miss, down to
  nothing for a word found five times or more). That is at 50 attempts; a
  tighter limit makes each attempt dearer in proportion — at 10 attempts a
  miss costs 50 and a find 10 — so spending every attempt weighs the same
  whatever the limit. Unlimited rounds cost the base. A wrong title still
  costs 50.
- **Smoother Wikiler text.** A grey block is now measured to the exact width
  its word takes, so opening a word swaps it in place instead of reflowing
  the paragraph; the word fades in, and the newest word's mark fades out
  when the next one opens. The live score steps once a second with the
  clock instead of four uneven steps a second.

## [2.12.2] — 2026-09-30 (patch)

### Added
- **A changelog page**, `/changelog` and `/en/changelog`: every version from
  1.0.0 with its date, grouped by release line under its major, each with
  what it brought and what it fixed, and a row of links to jump to a line.
  Linked from the footer of the public pages and from the version timeline
  in the app; in the sitemap with its hreflang pair.

### Changed
- **The game's version timeline shows 2.0 on**, and ends in a link to the
  full history. The 1.x line moved to `src/constants/versionLegacy.ts`,
  which only the changelog page loads, so the app's bundle no longer carries
  it.
- **The version notes are rewritten as a history**: what each version
  brought, and its fixes in a list of their own (`fixes`), in both
  languages. The 1.x notes are tidied — game names as the app spells them,
  "Launch" in Russian too. Release days are ISO dates, spelled out per
  language without a time zone to trip on.
- `tests/version-history.test.ts` keeps it in order: newest first, every
  version once, dates never going forward, both languages, the current
  version matching `package.json` and this file.

## [2.12.1] — 2026-09-30 (patch)

### Changed
- **Wikiler hides 90% of the words by default, not all of them.** A few
  scattered words are open from the start, so the first guesses have
  something to go on; a word of the title is never among them. The host can
  still set anything from 50 to 100% in the advanced settings.

## [2.12.0] — 2026-09-30 (minor) — **Word by Word**

> The ninth game: name a Wikipedia article from the words you open in it —
> each player reading it in their own language.

### Added
- **Wikiler — a new game, the ninth.** A Wikipedia article with its meaningful
  words hidden and the whole title; type a word and it opens everywhere it
  occurs, with its grammatical forms, and you see how many times. Name the
  article — by opening every word of its title, or by risking the title
  outright. 1–20 players on the same article; 1–20 rounds of 1 to 15 min; 1000
  points a round, less up to 500 for time, 25 for a missed word (cheaper the
  more often a word occurs), 50 for a wrong title. Unlimited or 1–50 attempts;
  50–100% of words hidden; letter counts on the hidden words or only on a tap;
  a random article from all of Wikipedia or one of 34 topics in a grouped list
  (all people or ten kinds of them, countries, cities, animals, physics…).
  Everyone gets the same article, each reading it in their own interface
  language, Russian or English — the language versions Wikipedia links
  together, not a translation — or, if the host chooses, everyone in the
  host's. When the round ends for a player — above all when they missed it —
  the whole article opens under its Wikipedia card: picture, description,
  first lines. Rules and scoring are in `docs/wikiler-spec.md`.
  - Articles come straight from Wikipedia to the player's browser, each
    language at a fixed revision so everyone reading it gets the same text —
    nothing passes through our servers. Credited under CC BY-SA 4.0 with
    links to the article and its authors; the privacy policy says Wikipedia
    sees the reader's address.
  - Statistics split solo from together, and six achievements of its own.
- The create screen can show a long list as a dropdown with headings, and a
  control only when another setting calls for it (Wikiler's attempt limit).
  Fine-tuning most rooms leave alone folds into "Advanced settings" at the
  bottom, so the form shows what every host sets.

### Changed
- Dev tooling: the lockfile takes a fixed `brace-expansion` (a denial-of-service
  advisory in ESLint's dependencies; nothing that ships to the browser).

## [2.11.1] — 2026-09-28 (patch)

### Changed
- **Win rate counts only matches against other players.** A solo game beats
  nobody, so solo Minesweeper and Flager no longer lift (or sink) it, and they
  neither extend nor break a winning streak. They still count as matches and
  wins played. The old Minesweeper and Flager totals mixed solo and together
  in one line, so they stay out of the rate; a game played only alone shows
  "solo only" instead of a percentage.

## [2.11.0] — 2026-09-26 (minor) — **Every Match Counts**

> Every finished match kept once, counted honestly, and turned into
> achievements, a level and a history.

### Added
- **Achievements.** 63 of them, 93 steps in all.
  - *Ladders* climb bronze, silver, gold: matches played, wins, hours at the
    table, winning streaks, days in a row, trying every game, winning at every
    game, and a ladder of wins for each game.
  - *Feats* are one thing done once — four for anyone (a match after
    midnight, ten in a day, a win after five losses, a half-hour match) and
    four to seven for each game: a Minesweeper board cleared without a single
    flag, every flag of a match named on the first guess, a flag in three
    seconds, a fleet sunk in 40 shots, three bluffs in a winning Coup, the spy
    lasting the whole round, a Wall Rush won in the fewest moves, five boxes
    in one turn, all four corners in Reversi — and a few for the unlucky:
    a mine with one cell to go, an innocent convicted on your word.
- The games now keep what the feats need: shots fired, pawn moves, boxes
  closed in one turn, bluffs and challenges won, how fast each flag was named.

### Changed
- **Flager takes up to 20 players** (was 4): everyone answers the same flag at
  once, so a whole class can play. A long list of players scrolls inside its
  card instead of stretching the page.
- **A level.** Experience for every match, more for a win and for time played,
  and a lump for each achievement step; the progress page shows the level and
  how far it is to the next.
- **Match history.** Every match you finish is kept: the game, the result, how
  long it took, when. The progress page lists it, and builds streaks and
  personal records from it — fastest win, best score, solo against together.
- **"Achievement unlocked"** appears at the end of the match that earned it.
- **The progress page, redone** in the site's style: level and totals on top,
  then Achievements (by group, with the next step and how far off it is),
  Games and History. `/achievements?tab=history` opens a tab directly.

### Fixed
- **A finished match was counted again on every reload** of its results, and
  with a longer time each time. Each match is now one row with its own key,
  and the database ignores a second write of it.
- **Walking out of a match did not count as a loss** — the player who stayed
  got the win, the one who left got nothing (Battleship showed 11 wins against
  8 losses between two sides).
- **Minesweeper recorded nothing for players still on their board** when
  someone else won; and it recorded from inside a write that can be retried.
- **Flager alone counted every match as a win,** and its time as rounds ×
  the round limit (about 30 hours too many across all players). A solo match
  is now a win with more than half the flags; time is time spent guessing.
- Match times are kept in seconds, not rounded up to a minute each.
- Two matches finishing at once could lose one of them.
- The old totals are kept as a baseline: one player's ten hidden Flager
  matches restored, a removed game's leftovers dropped.

## [2.10.0] — 2026-09-25 (minor) — **One Table for Every Game**

> Every game screen in the same hand, an interface that reads in English from
> the first visit, and the rules that hold when a player walks out — now under
> test.

### Changed
- **Every game screen is built from the same parts** (`src/components/game/`):
  the page layout, a Turn card (a Status card in games without turns), a
  Players card that doubles as the legend, and one result dialog that can be
  put aside to look at the final board. Coup keeps its hand pinned to the
  bottom and Minesweeper its full-height boards; everything else is shared.
  `docs/design-system.md` has the rules and `docs/design-audit.md` the
  before-and-after.
- Header titles come from the game registry in the reader's language.
- One hurry threshold (10 s) for the clock and the turn bar; round and match
  clocks are labelled.
- Minesweeper: warm grey closed tiles, square cells, localised status chips.
- Battleship: Russian ship names, full words instead of `BATT / CRUI`, the
  shared grid; Reversi: white-on-grey board, last disc ringed.
- New accounts start in English until a language is chosen in settings.

### Added
- **Notices in Minesweeper and Battleship**, the same toast as the other
  games: who hit a mine and who left; whose fleet is ready and whose clock ran
  out. Coup keeps its history card.
- **Flager: a minute between rounds.** The dialog counts it down, then the
  next round starts on its own, so a player who closed their tab cannot hold
  it back. Written into the rules.
- **Tests for the game hooks.** The real hooks now run several players at once
  against an in-memory copy of the room (`tests/support/`): Coup's phases,
  Flager's rounds, the write path's retries and the notices — 638 tests, up
  from 564.

### Fixed
- **A Flager room froze between rounds** when the last player not yet ready
  left.
- **Coup: leaving mid-action** handed the player who acted a second turn, or
  undid a claim they had already proved. Now the table carries on by the
  leaver's part: a target's action is dropped and the turn passes, a blocker's
  block falls, a lost challenge still decides the outcome, and if everyone
  left has passed the action resolves at once. The idle kick follows the same
  rules, the history names who left, and an exchange cut short returns its
  cards to the deck.
- **A move that failed to save** was dropped without a word and stayed on
  screen; it is taken back and reported. The "did not apply" notice was in
  Russian for players who had not picked a language.
- Reversi and the Spyfall vote never trimmed their notices.
- Coup's history was written in Russian only; entries now carry both
  languages. The answer panel showed an action's code ("STEAL!").
- «(Вы)» hard-coded in Minesweeper and Spyfall; WON / DEAD / LEFT stickers in
  every language.
- Minesweeper told every player «Победа» when anybody won.
- Spyfall location art was letterboxed with grey bands.
- Flager showed continents in English (EUROPE, NORTH AMERICA) in the Russian
  interface.
- Battleship's result replaced the whole screen.

## [2.9.0] — 2026-09-24 (minor) — **Wall Rush, Redrawn**

> The game screen in the same hand as the menus, and that hand written down.

### Changed
- **The Wall Rush board is plain again.** White squares on a grey
  (`#E6E1DC`) grid, square at every corner including the outer edge, which is
  one gap wide. Walls are flat bars in the owner's colour softened toward
  white, square-ended so walls in line still meet; a wall whose owner has
  left keeps its full grey so it does not disappear into the grid. Finish
  lines run along the outer edge in the same soft tone. The stone rim, the
  tiles and the brick pattern from 2.8.0 are gone.
- **The panels around the board are the main menu's cards.**
  - *Turn*: whose move, their piece, a one-line hint, and a thin bar of the
    turn clock in their colour that turns red in the last five seconds.
  - *Your walls*: the count, the tray — plain bars with slightly eased
    corners — a hint that follows what you can do right now, and Resign
    under a divider.
  - *Players*: each avatar carries the same shaped piece as the board, so the
    list is the legend; the separate legend is gone.

### Added
- **"View the board" on the result**, to put it aside and study the final
  position; "Results" in the turn card brings it back. Escape closes the
  result and the resign dialog.
- **`docs/design-system.md`** — the look of the main menu, `/create` and
  `/play` written down: tokens, and copyable recipes for cards, buttons,
  inputs, chips, empty states, headers and modals, plus the rules for game
  boards. **`CLAUDE.md`** points to it.

## [2.8.0] — 2026-09-24 (minor) — **Keys That Work**

> Every shortcut the rules promise now does what they say — and none of them
> fires while you are typing.

### Added
- **Keyboard controls, written down.** Each game with a shortcut has a
  Controls section in its rules (RU and EN); `docs/games.md` has the full
  table.
  - Minesweeper: **Space** flags the cell under the pointer, or chords an open
    number; **arrows** pan as well as WASD; **0** resets the view.
  - Wall Rush: **arrows / WASD** step the pawn, jumping one in the way; while a
    wall is in hand, **R, Q, E or Space** turn it and **Esc** puts it back.
  - Flager: after a round "Next" is focused, so **Enter** carries on.
- **A Wall Rush board that reads as a board.** Grooves and rim are one stone
  surface with square tiles set into it; finish lines sit in the rim, and the
  goal row is washed faintly in its owner's colour.

### Fixed
- **Space did nothing in Minesweeper.** It now flags or chords.
- **Typing in the chat pressed game keys.** "wasd" panned the Minesweeper
  board and a space rotated a Battleship ship instead of appearing in the
  message. Board keys now go through one hook that ignores text fields,
  dialogs, Ctrl/Alt/Cmd combinations, and anything pressed while a modal such
  as the rules is open.
- **Ctrl + wheel zoomed the whole page** along with the Minesweeper board:
  React registers wheel listeners as passive, so the board could not stop the
  browser's zoom. A native listener now does, and the wheel alone zooms the
  board, the way a map works.
- **Walls floated in their grooves and hung off the board.** A wall now fills
  its groove and sits flush against the tiles. Where walls meet is decided
  per intersection: two in line meet half way, a wall ending against another's
  middle stops at it instead of painting over it, an L corner is filled once,
  and nothing reaches past the board edge.
- WASD also works on a Russian layout, and with input methods that report the
  character but not the key.
- `docs/games.md` described five games; it now covers all eight.

## [2.7.0] — 2026-09-24 (minor) — **Talk at the Table**

> Something to say "gg" in, and a reason to: the score now follows the table
> from one room to the next.

### Added
- **Chat in every room of all eight games,** in the lobby, through the match
  and on the results, with a row of thirty emoji. It is one component mounted
  as the same element in both the lobby and the match view, so starting the
  game keeps it open with a half-typed message intact.
- Messages live in their own table, `lobby_messages`, and not in
  `game_state`: that row is written under a compare-and-swap, and every
  message there would be a write competing with somebody's move.
  - Readable only by the room's participants (row-level security). Holding
    the link is not enough.
  - Writable only through `send_lobby_message`, which checks the seat, trims
    and caps the text at 300 characters, allows five messages in five
    seconds, and takes the author's name from the room's roster, so a message
    cannot claim to come from somebody else.
  - Deleted with the room by cascade, on the schedule rooms already have.
  - Delivered over realtime and fetched again on every reconnect, merged by
    id: a phone that slept through part of a match catches up, and a message
    that arrives both ways shows once.
- An unread count on the closed chat, for other people's messages only; how
  far you read is kept for the tab, so a reload does not resurface them.
- **The score of a series.** "Play again" opens a new room, and the tally now
  travels with it: the new lobby shows who has taken how many, including
  players who have not rejoined yet.
- **Spyfall scoring:** a spy's win is worth 5, a local's 1, plus a point for
  the accusation that caught the spy. The in-room scoreboard and the series
  read the same rule.
- **Resign in Wall Rush.** The pawn leaves the board and the player stays to
  watch. A duel ends for the player who stayed; at three or four the rest
  play on; in 2v2 a partner carries the team. The turn order skips anyone no
  longer racing, instead of handing a spectator a thirty-second clock.

### Changed
- Wall Rush walls are laid as brickwork, fill most of the gutter, and meet:
  two walls in line used to leave the gutter between them undrawn, so a
  continuous barrier looked broken.
- On phones, the lobby, Battleship and Spyfall leave room at the bottom so
  their last buttons scroll clear of the chat button. In Coup, and on
  Flager's results, where controls are pinned to the bottom edge, the chat
  button sits at the top instead.
- Privacy policy: what chat stores, who can read it, and when it goes.

## [2.6.2] — 2026-09-22 (patch)

### Fixed
- **Every event was landing in one endless session.** `session_id` was being
  set to the browser id, so GA saw a single visit per person that never
  ended: return visits were never counted and every engagement figure derived
  from sessions was wrong. The browser now keeps a session id that rotates
  after thirty minutes without an event, which is the window GA itself uses,
  and the server validates it before passing it on.

### Added
- `room_closed`, with `where` telling apart a host who closed the room and a
  host who vanished. The behaviour shipped in 2.5.0; it was simply not
  counted.
- `docs/analytics.md` now lists the custom dimensions to register in GA.
  Every event already carries `game`, so the data to break `match_started`
  down by game is there — GA just will not show a parameter in a report until
  it is registered, and registration is not retroactive.

## [2.6.1] — 2026-09-22 (patch)

### Added
- **A way to tell whether analytics is actually running.** The POST answers
  `204` to everything by design, which left no way to distinguish a configured
  deployment from one whose environment variable never took — and Vercel only
  applies a new variable on the next deploy, so "the key was added" and "the
  key is live" are different statements.

  `GET /api/analytics` reports whether a secret is present, never what it is.
  `?validate=1` sends a probe to Google's debug endpoint and returns Google's
  own verdict, because GA drops a malformed event in silence on the real one.
  The probe goes through the same payload builder as a real event: a
  self-check that builds its own payload proves only that the self-check
  works.

## [2.6.0] — 2026-09-22 (minor) — **Analytics Without a Middleman**

> Measurement that cannot leak a room link, because the browser never names a
> page to Google.

### Added
- **Analytics is back, through this site's own server.** The page posts an
  event to `/api/analytics`; that route forwards it to GA4 over the
  Measurement Protocol. Google supplies nothing that runs in the browser:
  no script, no cookie, and the visitor's IP address never reaches them —
  the request comes from the server and `ip_override` is deliberately not
  sent.
- The route refuses an unknown event name, a client id it would not have
  generated, any parameter outside `ALLOWED_PARAMS`, and anything at all
  without `GA_API_SECRET`. It answers `204` in every case, because a
  measurement endpoint that reports on itself is a way to probe the site.

### Security
- **The room id cannot reach Google now, rather than being asked not to.**
  Four releases tried to talk gtag out of reporting the page address and all
  four leaked, because gtag fills that field in itself from
  `document.location`. The address is now a string the server assembles from
  a path it has redacted itself, ignoring whatever the client sent. The id is
  stripped twice: once in the browser, once on arrival.
- `tests/analytics-route.test.ts` asserts on the outgoing payload directly —
  the thing the four failed attempts never checked. Removing the redaction
  from the route fails four of its tests, which was verified rather than
  assumed.

### Changed
- The privacy policy now describes this arrangement, which is a better one to
  describe: no third-party script, no third-party cookie, no IP, a random
  browser id that is deleted on refusal.

## [2.5.3] — 2026-09-22 (patch)

### Security
- **Analytics is switched off.** Four releases in a row claimed to have stopped
  the room id reaching Google, and end-to-end measurement showed each of them
  still leaking. gtag attaches the page address to every hit, the address of a
  game screen contains the room id, and a room link is its invitation — for a
  private room, the only thing between it and a stranger.

  `ANALYTICS_ENABLED` is now `false` and nothing is collected. The consent
  banner, the privacy policy and every call site stay in place and inert.
  `docs/analytics.md` records what was tried, why two of the "fixes" were
  reported as working when they were not — the check watched `fetch` and
  `sendBeacon`, while gtag sends by image pixel and XHR — and the end-to-end
  check that has to pass before this goes back on.

## [2.5.2] — 2026-09-22 (patch)

### Security
- **The room address has finally stopped reaching analytics.** 2.4.1 and 2.5.1
  both claimed this and both were wrong, because both were checked by watching
  `fetch` and `sendBeacon` — and gtag sends most hits by image pixel and XHR,
  which the check never saw. With every transport intercepted, an end-to-end
  run on a real room showed the room's UUID going out in `dl`.

  What works, measured rather than assumed: `page_location` in the event's own
  parameters. `gtag('set', …)` and `page_location` on `config` do not hold
  reliably. The address now rides on every event and nowhere else.

  Verified end to end after deploying: create a room, then assert the room's
  id appears in no outgoing request at all.

## [2.5.1] — 2026-09-22 (patch)

### Security
- **The room address was still reaching analytics**, after 2.4.1 claimed to
  have stopped it. Measured against the live library rather than reasoned
  about, only one of the four ways to override the reported address actually
  does anything:

  | | result |
  |---|---|
  | `gtag('set', 'page_location', …)` | **works** |
  | `gtag('set', { page_location: … })` | ignored |
  | `gtag('event', …, { page_location: … })` | ignored |
  | `gtag('config', id, { page_location: … })` | ignored |

  The object form is the one the documentation suggests, and it is the one
  2.4.1 used — which is how a fix for this shipped once without fixing
  anything. The address is now pinned before every hit, not only on
  navigation, so nothing can ride out on an event fired between page views.

## [2.5.0] — 2026-09-22 (minor) — **Wall Rush for Three**

### Added
- **A three-player Wall Rush.** An 11x11 board, three players on three sides,
  8 walls each, all racing for the golden square in the middle. Three pawns
  cannot each have an opposite edge, so the centre goal the four-player table
  already uses is the answer here too — and with a centre goal every side sits
  the same distance from the target, so which one is left empty changes
  nothing about the race.

### Changed
- **A room closes when its host leaves.** It belongs to whoever opened it, and
  handing it to somebody who did not choose to run it kept rooms alive that
  nobody had asked to keep. The host's leave button now closes the room, after
  a confirmation — dropping everyone is not what "leave" reads like. If the
  host vanishes without leaving, a remaining player removes them and everyone
  is told why and shown out; the last one deletes the row.
- The double jump is now keyed to the goal rather than to the mode's name.
  Pawns pile up around a single target and a single hop stops being enough —
  that is the reason, so the three-player table gets it for the same reason
  the four-player one does.

## [2.4.1] — 2026-09-22 (patch)

### Security
- **The room id was reaching Google anyway.** 2.4.0 stripped it from the URL
  before reporting, and the stripping worked — but gtag fills `dl` from
  `document.location` on every hit by itself, and a repeated `config` call
  does not override it. So the redaction ran and was beside the point: the
  raw `/game/reversi?id=…` travelled in a field the library adds.
  The cleaned address is now attached explicitly to every hit, and page views
  go through `set` plus an explicit `page_view` event rather than a second
  `config`.

  Caught by checking what actually left the browser on production, which the
  unit tests could not see: they proved the redactor correct, and the redactor
  was correct. It simply was not the thing filling in the field.

> 2.4.0 was tagged and deployed but never published to the public repository;
> this release carries both.

## [2.4.0] — 2026-09-22 (minor) — **Analytics and Privacy**

> The site learns what people play, without learning who they are.

### Added
- **Google Analytics, behind consent.** gtag.js is not merely told to store
  nothing — it is not put on the page until the visitor has said yes, so a
  refusal means the script is never fetched and can neither set a cookie nor
  read one. Consent Mode v2 starts at denied for everything; advertising
  storage stays denied even after a yes, because the site does not advertise.
  Both buttons on the banner are the same size and weight.
- **Events**: lobby created, lobby joined, match started, match finished with
  its duration, rematch, and uncaught errors. The error count is hooked to
  real crashes rather than to the toast layer, which also carries ordinary
  refusals like a wrong room password — the app working, not the app breaking.
- **A privacy policy** at `/privacy` and `/en/privacy`, written from what the
  code does rather than from a template: every claim in it is checkable
  against a file. Linked from the footer, the sitemap and the banner.

### Security
- **Room links are stripped before anything is reported.** A room link *is*
  the invitation, and for a private room it is the only thing standing between
  it and a stranger — but it also sits in the address bar, which is exactly
  what GA reports as `page_location`. `send_page_view` is therefore off and
  views go through a redactor that replaces `id`, `code`, `returnUrl` and
  `token`. Crash messages get the same treatment: anything URL-shaped is
  dropped before the reason is sent.
- Analytics runs on the production host only, so a developer reloading
  localhost cannot move the numbers.

## [2.3.3] — 2026-09-22 (patch)

### Changed
- **Small text grows on a large screen.** The interface was drawn for a laptop,
  where a 10px caption reads fine; on a 27" monitor at arm's length the same
  caption is a smudge. Past 1280px the bottom of the type scale moves up —
  roughly 9→10.5, 10→11.5, 12→13.5, 14→15 — while headings and body copy stay
  where they are, so nothing reflows. Phones and tablets are untouched, which
  is where the tight sizes earn their keep.
- 123 hardcoded `text-[10px]` / `text-[9px]` / `text-[11px]` became the named
  tokens `text-2xs`, `text-3xs` and `text-xs`. A literal pixel value cannot
  respond to a screen size, which is why they were the sizes that needed to.
  A test now rejects new ones; the handful left are glyphs sized to their
  container, like the skull in a sunk Battleship cell.

## [2.3.2] — 2026-09-22 (patch)

### Changed
- **The opening move is drawn for, not given to the host.** Every game handed
  it to `players[0]`, which is whoever opened the room — so the host played
  Dark in every Reversi, shot first in every Battleship and took the first line
  in every Dots match. Battleship, Coup, Wall Rush and Dots now pick a random
  starting seat; Reversi shuffles the seating, because seat 0 *is* Dark and
  Dark opens, so colour and first move are the same draw. Wall Rush seats still
  decide sides and teams — only who begins changed.
- **The rules button is labelled.** A bare question mark could open anything,
  and its tooltip never appears on a touch screen, which is exactly where a
  player goes looking for the rules. The header now gives way at the title
  rather than pushing the controls off a narrow screen.
- Larger type across the Dots and Reversi boards, and a stronger fill on a
  claimed box — at fifteen percent opacity it was barely a tint, and who owns
  which half of the board is the whole scoreboard.

### Added
- **Dots & Boxes shows the last move**, drawn heavier than the rest. Every line
  weighed the same, so a move made while you were reading the other side of the
  grid left nothing to find. The in-game rules now say so, along with the
  colouring they never mentioned either.

## [2.3.1] — 2026-09-21 (patch)

> Rooms that nobody is in stop pretending otherwise.

### Added
- **A lobby nobody has open times out.** The auto-kick is run by the host and
  never kicks itself, so a host who closed their tab left the room frozen —
  no one to clear the ghosts, and no start button for anyone. The host role is
  now handed to the first player still present, and a lobby nobody has had
  open for ten minutes is collected instead of sitting in the list for a week.
  Presence lives in the Realtime service and the cleanup job runs in SQL, so
  the lobby screen writes the fact down through `touch_lobby`.
- The Spyfall score **survives a rematch**. It is documented as running across
  a series of games, and inside a room it did, but "play again" opens a new
  room with an empty roster, so the series reset whenever the table wanted
  another game.

### Changed
- **An old room link follows "play again".** The successor keeps the finished
  room's results readable, but the link already shared for it pointed at a room
  nobody would play in again — and a private room shares exactly one link.
  A visitor who is not seated is now forwarded; a player still reading the
  scoreboard is left where they are.
- **Full rooms are no longer listed.** One sat in the list wearing a disabled
  "Full" button, which reads as something you might be able to do. Rooms you
  are in still appear, full or not.

### Fixed
- **The signup trigger was still calling a third party.** It wrote an
  `api.dicebear.com` URL with the Supabase user id inside it into
  `profiles.avatar_url` long after the app moved to rendering the same artwork
  locally — the two had drifted despite a comment asking they be kept in sync.
  7 of 31 profiles carried one; the trigger and the existing rows now use
  `/avatar/<id>`.
- The lobby list read `settings.maxPlayers` raw while every game screen goes
  through `roomCapacity()`, so a row outside the game's range displayed as
  written — "2/99" for a two-player game, and a room that could never read as
  full.
- **Guest accounts are collected.** Guest sign-in creates a real `auth.users`
  row and nothing removed it; 20 of 31 accounts were guests. Anonymous accounts
  idle for 30 days are swept daily. Registered accounts are never touched.

## [2.3.0] — 2026-09-21 (minor) — **Three New Games**

> The line-up grows from five games to eight, and adding the ninth is now a
> single registry entry rather than a tour of a dozen files.

### Added
- **Wall Rush** — race to the far side of the board, or spend a wall and send
  your rival the long way round. 1v1, 2v2 and four-player free-for-all, built
  to the rules the reference game actually uses rather than plain Quoridor.
- **Dots & Boxes** — 3×3 to 8×8, two to four players, including the rule the
  game turns on: close a box and you go again, twice over for a double close.
- **Reversi** — eight by eight, two players, with the automatic pass handled
  properly. A player with no legal move does not stall the match; the turn
  returns, and when neither side can move the game ends on the count.
- **"Play again" opens a new room, in every game.** The new lobby inherits the
  parent's settings — a private room stays private with the same password —
  and both players pressing the button land in the same room rather than two.
- **A game registry** (`src/games/registry.ts`): every per-game fact — name,
  player range, colour, icon, options, initial state — lives in one keyed
  record. A half-registered game is now a type error, not a runtime surprise.

### Fixed
- **Coup could never start.** `startGame` assigned `version: 1` after spreading
  the current state, so the compare-and-swap write asked the database for a
  version that had long passed. Any room with a second player refused to begin,
  and no Coup match had ever been recorded in `player_stats`. Both rules that
  keep the write path honest are now enforced by tests.
- **Simultaneous actions no longer cost a move.** 31 of 37 write paths used a
  non-retryable form of `updateState`, so Spyfall votes, Coup passes and blocks,
  Flager "ready" taps and joins through an invite link could be dropped in
  silence. All 37 now rebuild against fresh state on a conflict.
- **A disconnecting player no longer freezes the room.** Five separate hangs:
  the Spyfall vote had no timeout at all, Coup's AFK kick could only be fired by
  the absent player, Battleship's timeout required it to be your turn, Flager
  did not re-check the round end on leave, and Minesweeper never finished. Every
  deadline is now authoritative and any client may act on it.
- **The homepage promised five games** while the registry held eight — on the
  page, in the `/games` intro and in the search snippet Google prints. The count
  is derived from the registry now, in both languages and all three Russian
  grammatical forms.
- Russian counts read correctly: "1 квадрат", "2 квадрата", "5 квадратов",
  rather than the genitive everywhere.

## [2.2.0] — 2026-09-02 (minor) — **Spyfall Expanded**

### Added
- **Spyfall content**: 15 packs of 22 locations with 20 roles each — 330
  locations and 6600 roles, up from 30 and 150. New packs: Nature, History,
  Sci-Fi, Sports, Food.
- **Location artwork**, generated per card rather than downloaded: a
  deterministic colour field seeded by the location id plus a thematic icon.
  No requests, no hosting bandwidth, identical for every player.

### Fixed
- Location images had been returning **404 since the packs were written** —
  `public/spyfall/` was never populated. The UI hid the broken image behind a
  gradient, so it degraded quietly instead of visibly.
- **Avatars no longer call a third party.** The previous URL sent the Supabase
  user id to `api.dicebear.com` on every render; the same artwork is now
  produced by the app itself and cached immutably.

## [2.1.0] — 2026-08-20 (minor) — **New Home**

> The platform moves to its own domain and gains a public, crawlable surface.

### Added
- **New domain**: the platform now lives at `games.okhten.com`; the previous
  deployment URL redirects to it.
- **Public game pages** with descriptions, rules and screenshots — reachable
  without signing in, so a game can be shared as a plain link.
- Search-engine groundwork: per-page titles and descriptions, social preview
  cards, `robots.txt`, `sitemap.xml` and a web app manifest.

### Changed
- **Modular UI architecture**: shared layout, header and localization extracted
  into reusable modules instead of being repeated per page.
- Faster first load — less JavaScript shipped for pages that do not need it.
- Refreshed navigation between the lobby, game and statistics screens.

## [2.0.4] — 2026-08-05 (patch)
- Stability on weak connections: rejoin your room without losing your seat, with
  clear notifications when the connection drops.

## [2.0.3] — 2026-07-27 (patch)
- Mobile: larger tap targets, fixed layout on narrow screens, and refined
  gestures in Minesweeper and Battleship.

## [2.0.2] — 2026-07-18 (patch)
- Faster room list and statistics page, with reduced traffic during match
  synchronization.

## [2.0.1] — 2026-07-11 (patch) — Polish
- The avatar-delete **native `confirm()` replaced with an in-app confirmation
  dialog** (Escape / backdrop to cancel) — the last native dialog is gone.
- **Zero-warning codebase**: remaining ESLint warnings resolved (unused
  imports/vars removed; intentional `exhaustive-deps` effects documented).
- Removed dead code and unused props.

## [2.0.0] — 2026-07-09 (major) — 🚀 **Platform 2.0**

> A full-codebase audit plus a round of hardening and polish. Consolidates the
> initial 2.0.0 launch and its same-day follow-ups (branding, keyboard UX, input
> fixes, controls & rules audit) into one release.

### Security
- Room passwords **never leave the database**: server-side verification via the
  `join_lobby_check` RPC; the lobby list no longer selects the `password` column.
- **Optimistic locking** for every game-state write (CAS RPC `update_game_state`)
  with automatic client re-sync on version conflicts.
- Username → email sign-in resolution behind the `get_login_email` RPC; RLS
  enabled on `profiles`; owner-only statistics reads; schema repair
  (`profiles.username`, signup trigger, user backfill).
- Credentials strictly from environment variables; 8 dependency vulnerabilities
  fixed; Next.js 16.2.10. All config centralized in `src/constants/app.ts`.

### Games & UX
- **Honest statistics in every game** (Spyfall recorded for the first time;
  Flager solo/multi parity; real match durations for Coup/Battleship).
- **Join-by-link for Coup**, a "game already in progress" screen for late
  visitors, **forgot-password** flow.
- **Keyboard controls**: Escape closes dismissible dialogs, Enter submits the
  private-room password, arrow keys navigate the Flager suggestions, Battleship
  rotate keys; dialogs also close on backdrop click.
- **Minesweeper chord** on a left-click/tap of a number (open remaining
  neighbors when the flag count matches) + keyboard zoom.
- **Sound**: synthesized WebAudio cues wired to the volume setting.
  **Toasts** replace every native `alert()`.
- **Branding**: platform *Darhaal Games*, a product of **Okhten Group LLC**
  (LICENSE, footers, README). Settings reachable from every page; the panel
  renders through a portal so it is never clipped by blurred headers.

### Engineering
- **Zero ESLint errors** (from 82): all `any` eliminated, `useLang` via
  `useSyncExternalStore`, nested render components hoisted.
- **Shared sync core** `hooks/core/useLobbySync` deduplicated out of all five
  game hooks (−350 lines). Pure game logic extracted to `src/lib/gameLogic/`.
- **Unit tests** (vitest) for placement/fleet, mines/flood-fill/chord,
  deck/roles, scoring. CI: build + blocking lint + tests. `next/image` everywhere.
- Full documentation set (`docs/`), SQL migrations.

### Fixed (highlights)
- Sign-in by email; Battleship waiting-lobby leave counted as a win; Minesweeper
  losses not recorded / all-lost game never finishing; Minesweeper cell clicks
  swallowed by pointer capture; Coup turn-order corruption on leave; multi-client
  timer races; Spyfall vote-timer overlap; room-code generation & collisions;
  the dead background-texture CDN; the settings panel clipped on secondary pages.

## [1.9.3] — 2026-06-22 (patch)
- Rule and hint copy fixes, with typos corrected in the Russian localization.

## [1.9.2] — 2026-06-10 (patch)
- Fixed closing the rules dialog on mobile and improved the layout of long
  descriptions.

## [1.9.1] — 2026-06-01 (patch)
- Rules open straight from the lobby, with short hints added for newcomers.

## [1.9.0] — 2026-05-14 (minor) — **Rules**
- Built-in rules for every game: a single dialog covering the goal, turn order
  and win conditions in Russian and English.

## [1.8.4] — 2026-05-06 (patch)
- Rare locations rebalanced and duplicate entries removed from the packs.

## [1.8.3] — 2026-04-28 (patch)
- Fixed pack selection when a round is restarted.

## [1.8.2] — 2026-04-20 (patch)
- Improved role card readability and refreshed the location icons.

## [1.8.1] — 2026-04-13 (patch)
- Minor Spy Mode fixes and voting stability.

## [1.8.0] — 2026-04-08 (minor) — **Theme Packs**
- New location sets for Spy Mode: school, university, office, horror, gaming,
  USA, USSR and extended general packs.

## [1.7.5] — 2026-03-31 (patch)
- Fixed rare cases where a room stayed in the list after every player had left.

## [1.7.4] — 2026-03-25 (patch)
- Faster room list updates and a corrected player counter.

## [1.7.3] — 2026-03-20 (patch)
- Copying the room code now works in every browser.

## [1.7.2] — 2026-03-17 (patch)
- Fixed host transfer when the room creator leaves.

## [1.7.1] — 2026-03-14 (patch)
- Minor private room and list filter fixes.

## [1.7.0] — 2026-03-12 (minor) — **Lobby**
- A reworked lobby: private rooms with a password, short invite codes, per-game
  filters, and automatic removal of disconnected players with a reconnect grace
  period.

## [1.6.4] — 2026-03-06 (patch)
- Fixed the average match duration calculation.

## [1.6.3] — 2026-03-01 (patch)
- Avatars: a file size limit and a clear error message on upload.

## [1.6.2] — 2026-02-25 (patch)
- Fixed statistics display for new players.

## [1.6.1] — 2026-02-22 (patch)
- Minor profile and settings fixes.

## [1.6.0] — 2026-02-20 (minor) — **Profile**
- Personal profile and achievements: a per-game statistics page, custom avatar
  uploads, and generated avatars for new accounts.

## [1.5.4] — 2026-02-08 (patch)
- Bug fixes, improved lobby performance, and additional cards and packs for Spy Mode.

## [1.5.3] — 2026-02-07 (patch)
- Reworked settings and achievements system, minor bug fixes, and overall stability and performance improvements.

## [1.5.2] — 2026-02-06 (patch)
- Minor bug fixes, reworked and simplified game rules, improved readability and design.

## [1.5.1] — 2026-02-06 (patch)
- Fixed Spyfall bugs, resolved rare crashes, and improved match stability and state synchronization.

## [1.5.0] — 2026-02-05 (minor) — **Spy Mode**
- Added Spy Mode, refreshed the UI visual style, improved new player onboarding, and fixed bugs.

## [1.4.5] — 2026-02-03 (patch)
- Minor bug fixes, improved UI responsiveness and click handling.

## [1.4.4] — 2026-02-03 (patch)
- Multiplayer fixes, improved lobby and timer stability.

## [1.4.3] — 2026-02-03 (patch)
- UX improvements for Minesweeper, animation optimizations.

## [1.4.2] — 2026-02-03 (patch)
- Fixed board generation issues and flag logic.

## [1.4.1] — 2026-02-03 (patch)
- Performance and networking optimizations.

## [1.4.0] — 2026-02-03 (minor) — **Minesweeper**
- Added Minesweeper: multiplayer, flags and board zoom.

## [1.3.5] — 2026-02-02 (patch)
- Localization fixes and question correctness.

## [1.3.4] — 2026-02-02 (patch)
- Quiz UI and animation smoothness improvements.

## [1.3.3] — 2026-02-02 (patch)
- Pixel Match optimizations and faster loading.

## [1.3.2] — 2026-02-01 (patch)
- Fixed rare score calculation issues.

## [1.3.1] — 2026-02-01 (patch)
- Minor bug fixes and stability improvements.

## [1.3.0] — 2026-02-01 (minor) — **Flager**
- Added flag quiz with Pixel Match mechanic.

## [1.2.5] — 2026-01-31 (patch)
- Drag&Drop and network sync optimizations.

## [1.2.4] — 2026-01-31 (patch)
- Visual bug fixes and improved responsiveness.

## [1.2.3] — 2026-01-31 (patch)
- Fixed ship placement issues.

## [1.2.2] — 2026-01-30 (patch)
- Match and timer stabilization.

## [1.2.1] — 2026-01-30 (patch)
- Minor bug fixes and UI improvements.

## [1.2.0] — 2026-01-30 (minor) — **Battleship**
- Added real-time Battleship.

## [1.1.5] — 2026-01-29 (patch)
- Role balance and card logic fixes.

## [1.1.4] — 2026-01-29 (patch)
- Network desync fixes.

## [1.1.3] — 2026-01-29 (patch)
- UI and match stability improvements.

## [1.1.2] — 2026-01-28 (patch)
- Fixed round ending issues.

## [1.1.1] — 2026-01-28 (patch)
- Minor bug fixes and optimizations.

## [1.1.0] — 2026-01-28 (minor) — **Coup**
- Added the card game Coup.

## [1.0.2] — 2026-01-27 (patch)
- Added RU/EN localization and audio settings.

## [1.0.1] — 2026-01-27 (patch)
- Authentication and lobby fixes.

## [1.0.0] — 2026-01-27 (init) — **Launch**
- Initial platform release: accounts, profiles and lobbies.
