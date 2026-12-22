/**
 * Counts what is really in the Wikiler, Timler and Songler pools and writes
 * src/content/poolFacts.json — the numbers the public game pages print.
 *
 *   node scripts/pool-facts.mjs
 *
 * Run it after rebuilding any pool; tests/pool-facts.test.ts fails while the
 * file and the pools disagree. The pages read this small file and not the
 * pools themselves, which are megabytes and live under public/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src/content/poolFacts.json');

const read = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, 'public', file), 'utf8'));
const files = (dir) => fs.readdirSync(path.join(ROOT, 'public', dir)).filter((f) => f.endsWith('.json')).sort();

/** Articles per topic and in total, by Wikipedia language. */
function wikiler() {
  const seen = { en: new Set(), ru: new Set(), uk: new Set() };
  const topics = {};
  for (const file of files('wikiler')) {
    const { langs, articles } = read(`wikiler/${file}`);
    const count = {};
    langs.forEach((lang, i) => {
      const titles = articles.map((a) => a[i]).filter(Boolean);
      count[lang] = titles.length;
      titles.forEach((title) => seen[lang].add(title));
    });
    topics[path.basename(file, '.json')] = count;
  }
  return { total: Object.fromEntries(Object.entries(seen).map(([lang, titles]) => [lang, titles.size])), topics };
}

/** Pictures a room deals by default; the 18+ ones are counted apart. */
function timlerMedium(medium) {
  const byFile = {};
  const byDecade = {};
  const artists = new Set();
  let total = 0;
  let adultOnly = 0;
  let exactDay = 0;
  for (const file of files(`timler/${medium}`)) {
    const { fields, photos } = read(`timler/${medium}/${file}`);
    const at = Object.fromEntries(fields.map((name, i) => [name, i]));
    const era = path.basename(file, '.json');
    byFile[era] = 0;
    for (const row of photos) {
      if (row[at.adult]) {
        adultOnly++;
        continue;
      }
      total++;
      byFile[era]++;
      const date = String(row[at.date]);
      if (date.length === 10) exactDay++;
      const decade = `${date.slice(0, 3)}0`;
      byDecade[decade] = (byDecade[decade] ?? 0) + 1;
      if (at.creatorEn !== undefined && row[at.creatorEn]) artists.add(row[at.creatorEn]);
    }
  }
  return medium === 'photos'
    ? { total, adultOnly, exactDay, byDecade }
    : { total, adultOnly, artists: artists.size, byEra: byFile };
}

function songler() {
  const categories = read('songler/categories.json');
  return {
    total: read('songler/songs.json').songs.length,
    categories: Object.fromEntries(Object.entries(categories).map(([id, songs]) => [id, songs.length]))
  };
}

export const poolFacts = () => ({
  wikiler: wikiler(),
  timler: { photos: timlerMedium('photos'), paintings: timlerMedium('paintings') },
  songler: songler()
});

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(OUT, `${JSON.stringify(poolFacts(), null, 2)}\n`);
  console.log(`wrote ${path.relative(ROOT, OUT)}`);
}
