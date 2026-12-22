import { describe, it, expect } from 'vitest';
import {
  calcFlagerAccuracy, calcFlagerPoints, flagerWinners, FLAGER_BASE_SCORE, FLAGER_MIN_SCORE
} from '@/lib/gameLogic/flager';
import { suggestCountries } from '@/lib/gameLogic/flagerSearch';
import { COUNTRIES } from '@/data/flager/countries';
import type { RoundResult } from '@/types/flager';

describe('calcFlagerPoints', () => {
  it('perfect answer: first attempt, instant', () => {
    expect(calcFlagerPoints(1, 0)).toBe(FLAGER_BASE_SCORE);
  });

  it('subtracts 50 per extra attempt', () => {
    expect(calcFlagerPoints(3, 0)).toBe(FLAGER_BASE_SCORE - 100);
  });

  it('subtracts 10 per second', () => {
    expect(calcFlagerPoints(1, 12)).toBe(FLAGER_BASE_SCORE - 120);
  });

  it('floors partial seconds', () => {
    expect(calcFlagerPoints(1, 1.9)).toBe(FLAGER_BASE_SCORE - 19);
  });

  it('never goes below the minimum', () => {
    expect(calcFlagerPoints(10, 500)).toBe(FLAGER_MIN_SCORE);
  });
});

describe('suggestCountries — Enter answers with the leading suggestion', () => {
  const first = (typed: string, lang: 'ru' | 'en' | 'uk' = 'ru') => suggestCountries(typed, lang).codes[0];

  it('a country typed in full leads, in every language', () => {
    for (const { code, name } of Object.values(COUNTRIES)) {
      for (const lang of ['ru', 'en', 'uk'] as const) {
        expect(first(name[lang], lang), name[lang]).toBe(code);
      }
    }
  });

  it.each([
    ['Судан', 'sd'], ['Ливия', 'ly'], ['ОАЭ', 'ae'], ['UAE', 'ae'], ['Russia', 'ru'], ['US', 'us'], ['U.S.', 'us'], ['UK', 'gb']
  ])('%s is %s', (typed, code) => {
    expect(first(typed)).toBe(code);
  });

  it.each([
    ['Шри Ланка', 'lk'], ['гвинея бисау', 'gw'], ['Turkiye', 'tr'], ['Cote dIvoire', 'ci'], ['Вʼєтнам', 'vn'],
    ['Бирма', 'mm'], ['Burma', 'mm'], ['Vatican', 'va'], ['Trinidad & Tobago', 'tt'], ['St. Lucia', 'lc'],
    ['St Martin', 'mf'], ['Багамские острова', 'bs'], ['US Virgin Islands', 'vi'], ['Британские Виргинские острова', 'vg']
  ])('finds the usual spelling %s', (typed, code) => {
    expect(first(typed)).toBe(code);
  });

  it('puts names that start with the query before names that contain it', () => {
    expect(suggestCountries('гвин', 'ru').codes.slice(0, 2).sort()).toEqual(['gn', 'gw']);
  });

  it("the player's own language comes before the others and before aliases", () => {
    // «ПАР» is South Africa in Ukrainian, and the start of Парагвай in Russian.
    expect(first('пар', 'uk')).toBe('za');
    expect(first('пар', 'ru')).toBe('py');
    expect(first('вен', 'uk')).toBe('ve');
    // The Falklands are also «Мальвинские острова».
    expect(suggestCountries('маль', 'ru').codes.slice(0, 2).sort()).toEqual(['mt', 'mv']);
  });

  it('leaves out countries already tried', () => {
    expect(suggestCountries('гвин', 'ru', ['gn']).codes).not.toContain('gn');
  });

  it('a full name already tried is not answered with its namesake', () => {
    expect(suggestCountries('Судан', 'ru', ['sd'])).toEqual({ codes: ['ss'], lead: -1 });
    // «Конго» names two countries, so the other one is still an answer.
    expect(suggestCountries('Конго', 'ru', ['cd'])).toEqual({ codes: ['cg'], lead: 0 });
  });

  it('suggests nothing for an empty or a meaningless query', () => {
    expect(suggestCountries('  ', 'ru').codes).toEqual([]);
    expect(suggestCountries('-', 'ru').codes).toEqual([]);
  });
});

const round = (isCorrect: boolean, attempts: number): RoundResult => ({
  flagCode: 'fr', isCorrect, attempts, points: isCorrect ? 500 : 0
});

describe('flagerWinners', () => {
  const alone = (right: number, rounds: number) => [{
    score: right * 500,
    history: Array.from({ length: rounds }, (_, i) => round(i < right, 3))
  }];

  it('alone, a win takes more than half of the flags', () => {
    expect(flagerWinners(alone(1, 5), 5)).toHaveLength(0);
    expect(flagerWinners(alone(2, 4), 4)).toHaveLength(0);
    expect(flagerWinners(alone(3, 5), 5)).toHaveLength(1);
  });

  it('together, the top score wins and a tie wins for everyone on it', () => {
    const at = (score: number) => ({ score, history: [] });
    expect(flagerWinners([at(900), at(400)], 5)).toEqual([at(900)]);
    expect(flagerWinners([at(900), at(900), at(400)], 5)).toHaveLength(2);
  });

  it('whoever stays after the rivals left was not playing alone', () => {
    expect(flagerWinners(alone(2, 5), 5, 2)).toHaveLength(1);
    expect(flagerWinners(alone(0, 5), 5, 2)).toHaveLength(0);
  });

  it('nobody wins a match in which nobody scored', () => {
    expect(flagerWinners([{ score: 0, history: [] }, { score: 0, history: [] }], 5)).toEqual([]);
  });
});

describe('calcFlagerAccuracy', () => {
  it('does not count the last round twice once it has closed', () => {
    const player = { guesses: ['de', 'it', 'fr'], history: [round(true, 1), round(true, 3)] };
    expect(calcFlagerAccuracy(player, null)).toBe(50);
  });

  it('counts the round being played, which is not in the history yet', () => {
    expect(calcFlagerAccuracy({ guesses: ['de'], history: [round(true, 1)] }, 'FR')).toBe(50);
    expect(calcFlagerAccuracy({ guesses: ['de', 'fr'], history: [] }, 'FR')).toBe(50);
  });

  it('is zero before the first guess', () => {
    expect(calcFlagerAccuracy({ guesses: [], history: [] }, 'FR')).toBe(0);
  });
});
