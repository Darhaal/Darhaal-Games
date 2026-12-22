import { describe, it, expect } from 'vitest';
import {
  absoluteUrl,
  localizedPath,
  buildAlternates,
  breadcrumbJsonLd,
  faqJsonLd,
  videoGameJsonLd,
  NOINDEX,
  hubMetadata,
  homeMetadata,
  gameMetadata,
  privacyMetadata,
  changelogMetadata,
  INDEXED_LOCALES,
  organizationJsonLd,
  websiteJsonLd,
  PERSON_ID,
  ORGANIZATION_ID
} from '@/lib/seo';
import { FLAGSHIP, GAMES_CONTENT, GAME_SLUGS, HOME_CONTENT, LISTED_GAMES, getGameContent, CONTENT_REVISION, gameRevision } from '@/content/games';
import { SPYFALL_PACKS } from '@/data/spyfall/locations';
import type { Locale } from '@/content/games';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';

/**
 * These are cheap to get wrong and expensive to notice: a malformed canonical
 * or a broken hreflang pair fails silently in production and only shows up
 * weeks later as pages missing from the index.
 */

describe('localizedPath', () => {
  it('serves English from the bare path', () => {
    expect(localizedPath('en', '/games/coup')).toBe('/games/coup');
    expect(localizedPath('en', '/')).toBe('/');
  });

  it('prefixes Russian with /ru', () => {
    expect(localizedPath('ru', '/games/coup')).toBe('/ru/games/coup');
  });

  it('never produces an empty href for the Russian root', () => {
    expect(localizedPath('ru', '/')).toBe('/ru');
  });
});

describe('absoluteUrl', () => {
  it('produces absolute URLs on the canonical host', () => {
    expect(absoluteUrl('/games')).toBe('https://games.okhten.com/games');
  });

  it('tolerates a missing leading slash', () => {
    expect(absoluteUrl('games')).toBe('https://games.okhten.com/games');
  });
});

describe('indexed locales', () => {
  // English at the bare path, Russian under /ru, both indexed (2026-10-07).
  it('offers English, Russian and Ukrainian', () => {
    expect(INDEXED_LOCALES).toEqual(['en', 'ru', 'uk']);
  });

  it('points canonical at the current locale', () => {
    expect(buildAlternates('en', '/games/spyfall')?.canonical).toBe('https://games.okhten.com/games/spyfall');
    expect(buildAlternates('ru', '/games/spyfall')?.canonical).toBe('https://games.okhten.com/ru/games/spyfall');
    expect(buildAlternates('uk', '/games/spyfall')?.canonical).toBe('https://games.okhten.com/uk/games/spyfall');
  });

  it('pairs the three as translations, English the default', () => {
    const langs = buildAlternates('ru', '/games/coup')?.languages as Record<string, string>;
    expect(langs).toEqual({
      en: 'https://games.okhten.com/games/coup',
      ru: 'https://games.okhten.com/ru/games/coup',
      uk: 'https://games.okhten.com/uk/games/coup',
      'x-default': 'https://games.okhten.com/games/coup'
    });
    expect(buildAlternates('en', '/games/coup')?.languages).toEqual(langs);
    expect(buildAlternates('uk', '/games/coup')?.languages).toEqual(langs);
  });

  it('leaves every page to the root layout robots (index, follow)', () => {
    const coup = getGameContent('coup')!;
    for (const locale of ['en', 'ru', 'uk'] as const) {
      for (const meta of [homeMetadata(locale), hubMetadata(locale), gameMetadata(coup, locale)]) {
        expect(meta.robots).toBeUndefined();
      }
    }
  });

  it('lists both languages in the sitemap, each with its pair', () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).toContain('https://games.okhten.com/');
    expect(urls).toContain('https://games.okhten.com/ru');
    expect(urls).toContain('https://games.okhten.com/ru/games/spyfall');
    expect(urls.filter((url) => url.includes('/en'))).toEqual([]);
    const spyfall = entries.find((e) => e.url === 'https://games.okhten.com/ru/games/spyfall');
    expect(spyfall?.alternates?.languages).toMatchObject({ en: 'https://games.okhten.com/games/spyfall' });
  });

  it("dates each game page by its own copy, not by the site's", () => {
    const entries = sitemap();
    for (const game of GAMES_CONTENT) {
      const entry = entries.find((e) => e.url === `https://games.okhten.com/games/${game.slug}`);
      expect(entry?.lastModified, game.slug).toBe(gameRevision(game.slug));
      expect(gameRevision(game.slug) >= CONTENT_REVISION, game.slug).toBe(true);
    }
    expect(entries.find((e) => e.url === 'https://games.okhten.com/games')?.lastModified).toBe(CONTENT_REVISION);
  });

  it('leaves the changelog out of the sitemap', () => {
    expect(sitemap().filter((entry) => entry.url.includes('/changelog'))).toEqual([]);
  });
});

describe('game content integrity', () => {
  it('exposes a slug for every game', () => {
    expect(GAME_SLUGS).toHaveLength(GAMES_CONTENT.length);
    expect(new Set(GAME_SLUGS).size).toBe(GAME_SLUGS.length); // no duplicates
  });

  it('lists every game once, the flagship first', () => {
    expect(LISTED_GAMES[0].slug).toBe(FLAGSHIP);
    expect(LISTED_GAMES.map((g) => g.slug).sort()).toEqual([...GAME_SLUGS].sort());
  });

  it('resolves known slugs and rejects unknown ones', () => {
    expect(getGameContent('coup')?.slug).toBe('coup');
    expect(getGameContent('mafia')).toBeUndefined();
  });

  it('uses a fixed content revision, never a build timestamp', () => {
    expect(CONTENT_REVISION).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('counts the Spyfall packs and locations the way the packs do', () => {
    const locations = SPYFALL_PACKS.reduce((n, pack) => n + pack.locations.length, 0);
    for (const { metaTitle, metaDescription } of Object.values(getGameContent('spyfall')!.locales)) {
      expect(metaTitle).toContain(String(locations));
      expect(metaDescription).toContain(String(locations));
      expect(metaDescription).toContain(String(SPYFALL_PACKS.length));
    }
  });

  for (const game of GAMES_CONTENT) {
    for (const locale of ['ru', 'en', 'uk'] as const) {
      const copy = game.locales[locale];

      it(`${game.slug}/${locale}: has the fields every page and JSON-LD block needs`, () => {
        expect(copy.name.length).toBeGreaterThan(0);
        expect(copy.metaTitle.length).toBeGreaterThan(0);
        expect(copy.intro.length).toBeGreaterThan(0);
        expect(copy.howToPlay.length).toBeGreaterThan(0);
        expect(copy.faq.length).toBeGreaterThan(0);
      });

      /**
       * The rendered title is `%s · Darhaal Games` — the 16-character brand
       * suffix is part of the budget. Google truncates around 60 characters,
       * and six of nine pages were being cut mid-phrase before this was caught.
       */
      it(`${game.slug}/${locale}: rendered title survives SERP truncation`, () => {
        expect(`${copy.metaTitle} · Darhaal Games`.length).toBeLessThanOrEqual(60);
      });

      it(`${game.slug}/${locale}: meta description stays within snippet length`, () => {
        expect(copy.metaDescription.length).toBeGreaterThanOrEqual(100);
        expect(copy.metaDescription.length).toBeLessThanOrEqual(200);
      });
    }

    it(`${game.slug}: player range is coherent`, () => {
      expect(game.players.min).toBeGreaterThan(0);
      expect(game.players.max).toBeGreaterThanOrEqual(game.players.min);
    });
  }
});

describe('hub metadata', () => {
  // A page that sets openGraph loses the picture of the folder above it, and
  // these three shipped without one until 2026-12-21.
  it('gives the pages with no card of their own the home page picture', () => {
    for (const meta of [hubMetadata, privacyMetadata, changelogMetadata]) {
      const picture = (locale: Locale) => (meta(locale).openGraph?.images as { url: string }[])[0].url;
      expect(picture('en')).toBe('https://games.okhten.com/opengraph-image.png');
      expect(picture('ru')).toBe('https://games.okhten.com/ru/opengraph-image.png');
      expect(picture('uk')).toBe('https://games.okhten.com/uk/opengraph-image.png');
    }
  });

  for (const locale of ['ru', 'en', 'uk'] as const) {
    it(`${locale}: rendered hub title survives SERP truncation`, () => {
      const title = hubMetadata(locale).title as string;
      expect(`${title} · Darhaal Games`.length).toBeLessThanOrEqual(60);
    });
  }
});

describe('structured data', () => {
  const coup = getGameContent('coup')!;

  it('emits a VideoGame node with a resolvable url and player range', () => {
    const node = videoGameJsonLd(coup, 'en') as Record<string, unknown>;
    expect(node['@type']).toBe('VideoGame');
    expect(node.url).toBe('https://games.okhten.com/games/coup');
    expect(node.numberOfPlayers).toMatchObject({ minValue: 2, maxValue: 6 });
    expect(node.image).toBe('https://games.okhten.com/games/coup/opengraph-image');
  });

  it('marks single-player-capable games as such', () => {
    const solo = getGameContent('minesweeper')!;
    const node = videoGameJsonLd(solo, 'ru') as Record<string, unknown>;
    // max > 1, so the listing is a multiplayer one even though solo is allowed
    expect(node.playMode).toBe('MultiPlayer');
  });

  it('turns every FAQ entry into a Question/Answer pair', () => {
    const node = faqJsonLd(coup, 'en') as { mainEntity: unknown[] };
    expect(node.mainEntity).toHaveLength(coup.locales.en.faq.length);
  });

  it('numbers breadcrumbs from 1 and resolves each item', () => {
    const node = breadcrumbJsonLd('ru', [
      { name: 'Игры', path: '/games' },
      { name: 'Переворот', path: '/games/coup' }
    ]) as { itemListElement: { position: number; item: string }[] };

    expect(node.itemListElement[0].position).toBe(1);
    expect(node.itemListElement[1].item).toBe('https://games.okhten.com/ru/games/coup');
  });
});

describe('NOINDEX', () => {
  it('keeps app screens out of the index and stops link-following', () => {
    expect(NOINDEX.robots).toMatchObject({ index: false, follow: false });
  });
});

describe('who is behind the site', () => {
  // okhten.com publishes the developer and the company under these ids; the
  // same ids here are what lets a search engine join the two sites.
  it('reuses the ids okhten.com publishes', () => {
    expect(PERSON_ID).toBe('https://okhten.com/#artem-okhten');
    expect(ORGANIZATION_ID).toBe('https://okhtengroup.com/#organization');
  });

  it('names the developer, the handle and the nationality', () => {
    const founder = organizationJsonLd().founder;
    expect(founder['@id']).toBe(PERSON_ID);
    expect(founder.name).toBe('Artem Okhten');
    expect(founder.alternateName).toEqual(expect.arrayContaining(['Артем Охтень', 'Darhaal']));
    expect(founder.nationality.name).toBe('Ukraine');
  });

  it('credits the developer on the site and on every game', () => {
    expect(websiteJsonLd().creator['@id']).toBe(PERSON_ID);
    for (const game of GAMES_CONTENT) {
      expect((videoGameJsonLd(game, 'en') as { author: { '@id': string } }).author['@id']).toBe(PERSON_ID);
    }
  });

  it('answers it on the home page in both languages', () => {
    for (const [locale, name] of [['ru', 'Артем Охтень'], ['en', 'Artem Okhten']] as const) {
      const answer = HOME_CONTENT[locale].faq.find((item) => item.q.includes('Darhaal Games'));
      expect(answer?.a, locale).toContain(name);
      expect(answer?.a, locale).toMatch(/украинск|Ukrainian/);
    }
  });
});

describe('the home page', () => {
  it('is English at the root and Russian under /ru', () => {
    expect(homeMetadata('en').alternates?.canonical).toBe('https://games.okhten.com/');
    expect(homeMetadata('ru').alternates?.canonical).toBe('https://games.okhten.com/ru');
  });

  it('accents a phrase that is in the headline, in every language', () => {
    for (const copy of Object.values(HOME_CONTENT)) {
      expect(copy.heroAccent).not.toBe('');
      expect(copy.heroTitle).toContain(copy.heroAccent);
    }
  });
});

describe('robots.txt', () => {
  const rules = robots().rules;
  const disallow = (Array.isArray(rules) ? rules[0] : rules).disallow as string[];

  it("keeps a game page's Play URL (the home page with ?returnUrl=) out of the crawl", () => {
    expect(disallow).toContain('/*?returnUrl=');
  });

  it('never blocks the public pages', () => {
    const prefixes = disallow.filter((rule) => !rule.includes('*'));
    for (const path of ['/', '/games', '/games/spyfall', '/ru/games/spyfall', '/uk']) {
      expect(prefixes.filter((rule) => path.startsWith(rule))).toEqual([]);
    }
  });
});
