import { COUNTRIES } from '@/data/flager/countries';

type Lang = 'ru' | 'en' | 'uk';
const LANGS: readonly Lang[] = ['ru', 'en', 'uk'];

/**
 * A name as it is compared: no case, accents, apostrophes or hyphens, so
 * "Шри Ланка" finds «Шри-Ланка», "Cote dIvoire" finds "Côte d'Ivoire" and any
 * of the marks typed for an apostrophe finds «В'єтнам». Initials lose their
 * dots ("U.S." is "US") and "St Lucia" is read as "Saint Lucia".
 */
export const foldCountryName = (name: string): string =>
  name
    .replace(/['’‘ʼ`´]/g, '')
    .replace(/&/g, ' and ')
    .replace(/(?<!\p{L})(\p{L})\./gu, '$1')
    .normalize('NFKD').replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/^st (?=\S)/, 'saint ');

/** Every name a country answers to, folded once. */
const FOLDED = Object.values(COUNTRIES).map(({ code, name, aliases = [] }) => ({
  code,
  name: { ru: foldCountryName(name.ru), en: foldCountryName(name.en), uk: foldCountryName(name.uk) },
  aliases: aliases.map(foldCountryName)
}));

const NO_MATCH = 9;

/** Ranks for: the whole name, its start, the start of a word in it, anywhere. */
type Ranks = readonly [whole: number, start: number, word: number, inside: number];

// The name on the player's own screen comes before the other languages: «Пар»
// is the start of Парагвай to a Russian player, though «ПАР» is Ukrainian for
// South Africa. A whole alias (US, UK, ОАЭ) is as good as the name.
const OWN: Ranks = [0, 1, 3, 5];
const ALIAS: Ranks = [0, 3, 3, 6];
const FOREIGN: Ranks = [2, 4, 4, 6];
const WHOLE = [OWN[0], ALIAS[0], FOREIGN[0]];

const rankOf = (name: string, query: string, [whole, start, word, inside]: Ranks): number => {
  if (name === query) return whole;
  if (name.startsWith(query)) return start;
  if (name.includes(` ${query}`)) return word;
  return name.includes(query) ? inside : NO_MATCH;
};

export interface CountrySuggestions {
  /** Lower-case codes, the closest name first. */
  codes: string[];
  /** The row Enter answers with before the player moves: 0, or −1 for none. */
  lead: 0 | -1;
}

/**
 * The countries to suggest for what was typed.
 *
 * Enter answers with the first one, so a country typed in full has to lead:
 * in list order «Судан» gave South Sudan and "Russia" gave Belarus. And when
 * the country typed in full was already tried, Enter must not answer with the
 * next one that happens to contain the word — it is offered, not chosen.
 */
export const suggestCountries = (
  input: string,
  lang: Lang,
  tried: readonly string[] = [],
  limit = 5
): CountrySuggestions => {
  const query = foldCountryName(input);
  if (!query) return { codes: [], lead: 0 };

  const matches = FOLDED
    .map(({ code, name, aliases }) => ({
      code,
      rank: Math.min(
        ...LANGS.map((l) => rankOf(name[l], query, l === lang ? OWN : FOREIGN)),
        ...aliases.map((alias) => rankOf(alias, query, ALIAS))
      )
    }))
    .filter(({ rank }) => rank < NO_MATCH)
    .sort((a, b) => a.rank - b.rank); // stable: list order within a rank

  const left = matches.filter(({ code }) => !tried.includes(code));
  const best = matches[0]?.rank;
  const namedATriedOne = WHOLE.includes(best) && left[0]?.rank !== best;

  return { codes: left.slice(0, limit).map(({ code }) => code), lead: namedATriedOne ? -1 : 0 };
};
