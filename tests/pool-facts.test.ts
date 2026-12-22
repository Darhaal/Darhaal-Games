import { describe, it, expect } from 'vitest';
import flagPairs from '@/content/flagPairs.json';
import stored from '@/content/poolFacts.json';
import { getGameContent } from '@/content/games';
import { COUNTRIES } from '@/data/flager/countries';
import { CATEGORIES } from '@/data/songler/categories';
import { POOL_TOPICS } from '@/data/wikiler/topics';
import { poolFacts } from '../scripts/pool-facts.mjs';

/**
 * The Wikiler, Timler and Songler pages print how much is in each pool. A
 * rebuilt pool with the old numbers on the page is a page that lies.
 */
describe('the pool numbers on the public pages', () => {
  it('match the pools (node scripts/pool-facts.mjs after a rebuild)', () => {
    expect(stored).toEqual(poolFacts());
  });

  it('cover every topic and category the lobby offers', () => {
    expect(Object.keys(stored.wikiler.topics).sort()).toEqual([...POOL_TOPICS].sort());
    expect(Object.keys(stored.songler.categories).sort()).toEqual(
      Object.keys(CATEGORIES).filter((id) => id !== 'all').sort()
    );
  });

  it('Flager: the look-alikes were compared over the flags the game has (node scripts/flag-pairs.mjs)', () => {
    expect(flagPairs.flags).toBe(Object.keys(COUNTRIES).length);
    for (const { pair } of flagPairs.alike) {
      expect(pair.filter((code) => !COUNTRIES[code])).toEqual([]);
    }
  });

  it('Flager: the copy names the real number of flags', () => {
    const total = String(Object.keys(COUNTRIES).length);
    for (const copy of Object.values(getGameContent('flager')!.locales)) {
      expect(copy.metaDescription).toContain(total);
      expect(copy.features[0]).toContain(total);
      expect(copy.faq.some(({ a }) => a.startsWith(total))).toBe(true);
    }
  });
});
