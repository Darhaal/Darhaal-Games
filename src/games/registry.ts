/**
 * The single source of truth for "what games exist and what are they like".
 *
 * Before this module the same five facts were written out in six places —
 * the create screen, the lobby list, the achievements grid, the lobby header,
 * each game route and the SEO content module — and every one of them had its
 * own copy of the player counts and the display names. They had already
 * drifted: the lobby list said "Сапер" while the public page said "Сапёр".
 *
 * Deliberately server-safe: no React, no lucide-react, no `'use client'`
 * import anywhere in its graph. `src/content/games.ts` builds on it, and that
 * module feeds statically rendered pages — pulling an icon component in here
 * would drag the client bundle into them. Icons live in `./icons`, the create
 * screen's option controls in `./options`, and the starting states in
 * `./initialState`; each of those is imported only by the screens that need it.
 *
 * Adding a game: append an id to GAME_IDS, add one entry here, then follow the
 * checklist in docs/adding-a-game.md — the type errors walk you through the
 * rest.
 */

export type Locale = 'ru' | 'en' | 'uk';

/**
 * Every game the platform ships, in the order players see them.
 *
 * This is also the stored `game_state.gameType` and the `/game/<id>` route
 * segment, so renaming an id orphans existing lobbies and inbound links.
 */
export const GAME_IDS = [
  'spyfall', 'minesweeper', 'flager', 'battleship', 'coup', 'wallrush', 'dots', 'reversi', 'wikiler', 'timler', 'songler'
] as const;

export type GameId = (typeof GAME_IDS)[number];

export interface GameDefinition {
  id: GameId;
  name: Record<Locale, string>;
  /** One line, used on the create card, the public card and as a subtitle. */
  tagline: Record<Locale, string>;
  players: { min: number; max: number };
  /** Typical match length, shown on the public pages and in JSON-LD. */
  playtimeMinutes: number;
  genre: Record<Locale, string>;
  /** Hex accent for the public cards and the generated OG image. */
  accent: string;
  /** Tailwind classes for the small game chip in the lobby list. */
  tint: string;
  /**
   * Whether a match can be played alone. The progress page splits these
   * games' matches into solo and together.
   */
  hasSoloMode: boolean;
  /**
   * What the game's per-match `score` counts, for the personal record on the
   * progress page — only for games that record one (`src/lib/matchRecords.ts`).
   */
  bestScore?: Record<Locale, string>;
  /**
   * Key of a `choice` option that fixes the headcount, for games where the
   * mode decides it rather than the host. The create screen then hides the
   * player slider and takes the count from the chosen option instead — Wall
   * Rush is a duel or a four, never a three.
   */
  playersFromOption?: string;
}

export const GAMES: readonly GameDefinition[] = [
  {
    id: 'spyfall',
    name: { ru: 'Шпион', en: 'Spyfall', uk: 'Шпигун' },
    tagline: {
      ru: 'Вычислите шпиона в своих рядах или не выдайте себя.',
      en: 'Find the spy among you or blend in without being caught.',
      uk: 'Обчисліть шпигуна у своїх лавах або не видайте себе.'
    },
    players: { min: 3, max: 12 },
    playtimeMinutes: 10,
    genre: { ru: 'Социальная дедукция', en: 'Social deduction', uk: 'Соціальна дедукція' },
    accent: '#7c3aed',
    tint: 'bg-purple-50 text-purple-600',
    hasSoloMode: false
  },
  {
    id: 'minesweeper',
    name: { ru: 'Сапёр', en: 'Minesweeper', uk: 'Сапер' },
    tagline: {
      ru: 'Скоростное разминирование. Кто быстрее очистит поле?',
      en: 'Speed defusal. Who clears the grid first?',
      uk: 'Швидкісне розмінування. Хто швидше очистить поле?'
    },
    players: { min: 1, max: 4 },
    playtimeMinutes: 10,
    genre: { ru: 'Головоломка', en: 'Puzzle', uk: 'Головоломка' },
    accent: '#dc2626',
    tint: 'bg-red-50 text-red-600',
    hasSoloMode: true
  },
  {
    id: 'flager',
    name: { ru: 'Флагер', en: 'Flager', uk: 'Флагер' },
    tagline: {
      ru: 'Викторина по флагам: называй страны и открывай скрытый флаг.',
      en: 'Flag quiz: name countries and reveal the hidden flag.',
      uk: 'Вікторина про прапори: називай країни й відкривай прихований прапор.'
    },
    // Everyone answers the same flag at once, so a whole class can play.
    players: { min: 1, max: 20 },
    playtimeMinutes: 10,
    genre: { ru: 'Викторина', en: 'Quiz', uk: 'Вікторина' },
    accent: '#0891b2',
    tint: 'bg-blue-50 text-blue-600',
    hasSoloMode: true,
    bestScore: { ru: 'Лучший счёт', en: 'Best score', uk: 'Найкращий рахунок' }
  },
  {
    id: 'battleship',
    name: { ru: 'Морской бой', en: 'Battleship', uk: 'Морський бій' },
    tagline: {
      ru: 'Классическая тактика. Потопи флот противника.',
      en: 'Classic tactics. Sink the enemy fleet.',
      uk: 'Класична тактика. Потопи флот суперника.'
    },
    players: { min: 2, max: 2 },
    playtimeMinutes: 15,
    genre: { ru: 'Стратегия', en: 'Strategy', uk: 'Стратегія' },
    accent: '#1d4ed8',
    tint: 'bg-sky-50 text-sky-600',
    hasSoloMode: false
  },
  {
    id: 'coup',
    name: { ru: 'Переворот', en: 'Coup', uk: 'Переворот' },
    tagline: {
      ru: 'Блеф, интриги и влияние. Останься последним.',
      en: 'Bluff, intrigue, influence. Be the last one standing.',
      uk: 'Блеф, інтриги й вплив. Залишся останнім.'
    },
    players: { min: 2, max: 6 },
    playtimeMinutes: 15,
    genre: { ru: 'Карточная игра', en: 'Card game', uk: 'Карткова гра' },
    accent: '#b45309',
    tint: 'bg-orange-50 text-orange-600',
    hasSoloMode: false
  },
  {
    id: 'wallrush',
    name: { ru: 'Стены', en: 'Wall Rush', uk: 'Стіни' },
    tagline: {
      ru: 'Добегите до другого края — или поставьте стену и отправьте соперника в обход.',
      en: 'Race to the far side — or drop a wall and send your rival the long way around.',
      uk: 'Добіжіть до іншого краю — або поставте стіну й відправте суперника в обхід.'
    },
    players: { min: 2, max: 4 },
    playtimeMinutes: 10,
    genre: { ru: 'Абстрактная стратегия', en: 'Abstract strategy', uk: 'Абстрактна стратегія' },
    accent: '#15803d',
    tint: 'bg-emerald-50 text-emerald-600',
    hasSoloMode: false,
    playersFromOption: 'mode'
  },
  {
    id: 'dots',
    name: { ru: 'Точки и квадраты', en: 'Dots & Boxes', uk: 'Точки й квадрати' },
    tagline: {
      ru: 'Чертите линии между точками и закрывайте квадраты. Закрыл — ходишь снова.',
      en: 'Draw a line between two dots and close a box. Close one and you go again.',
      uk: 'Кресліть лінії між точками й закривайте квадрати. Закрив — ходиш знову.'
    },
    players: { min: 2, max: 4 },
    playtimeMinutes: 10,
    genre: { ru: 'Абстрактная стратегия', en: 'Abstract strategy', uk: 'Абстрактна стратегія' },
    accent: '#0d9488',
    tint: 'bg-teal-50 text-teal-600',
    hasSoloMode: false,
    bestScore: { ru: 'Больше всего квадратов', en: 'Most boxes', uk: 'Найбільше квадратів' }
  },
  {
    id: 'reversi',
    name: { ru: 'Реверси', en: 'Reversi', uk: 'Реверсі' },
    tagline: {
      ru: 'Зажмите чужие фишки между двумя своими — и они перевернутся.',
      en: 'Trap a line of your rival between two of yours and the discs turn over.',
      uk: 'Затисніть чужі фішки між двома своїми — і вони перевернуться.'
    },
    players: { min: 2, max: 2 },
    playtimeMinutes: 15,
    genre: { ru: 'Абстрактная стратегия', en: 'Abstract strategy', uk: 'Абстрактна стратегія' },
    accent: '#334155',
    tint: 'bg-slate-100 text-slate-600',
    hasSoloMode: false,
    bestScore: { ru: 'Больше всего фишек', en: 'Most discs', uk: 'Найбільше фішок' }
  },
  {
    id: 'wikiler',
    // One name in both languages, like a word game's.
    name: { ru: 'Wikiler', en: 'Wikiler', uk: 'Wikiler' },
    tagline: {
      ru: 'Угадайте статью Википедии, открывая в ней слово за словом.',
      en: 'Name the Wikipedia article by opening it word by word.',
      uk: 'Вгадайте статтю Вікіпедії, відкриваючи в ній слово за словом.'
    },
    // Everyone reads the same article at once, so the room holds a crowd.
    players: { min: 1, max: 20 },
    playtimeMinutes: 10,
    genre: { ru: 'Словесная викторина', en: 'Word quiz', uk: 'Словесна вікторина' },
    accent: '#4338ca',
    tint: 'bg-indigo-50 text-indigo-600',
    hasSoloMode: true,
    bestScore: { ru: 'Лучший счёт', en: 'Best score', uk: 'Найкращий рахунок' }
  },
  {
    id: 'timler',
    // One name in both languages, like Wikiler's.
    name: { ru: 'Timler', en: 'Timler', uk: 'Timler' },
    tagline: {
      ru: 'Угадайте, когда снята фотография — год или даже день.',
      en: 'Guess when the photo was taken — the year, or even the day.',
      uk: 'Вгадайте, коли знято фотографію, — рік або навіть день.'
    },
    // Everyone looks at the same photo at once, so the room holds a crowd.
    players: { min: 1, max: 20 },
    playtimeMinutes: 8,
    genre: { ru: 'Историческая викторина', en: 'History quiz', uk: 'Історична вікторина' },
    accent: '#b45309',
    tint: 'bg-amber-50 text-amber-700',
    hasSoloMode: true,
    bestScore: { ru: 'Лучший счёт', en: 'Best score', uk: 'Найкращий рахунок' }
  },
  {
    id: 'songler',
    // One name in both languages, like Wikiler's and Timler's.
    name: { ru: 'Songler', en: 'Songler', uk: 'Songler' },
    tagline: {
      ru: 'Угадайте песню по отрывку — с каждой попыткой он длиннее.',
      en: 'Name the song from a snippet that grows with every try.',
      uk: 'Вгадайте пісню за уривком — з кожною спробою він довшає.'
    },
    // Everyone hears the same song at once, so the room holds a crowd.
    players: { min: 1, max: 20 },
    playtimeMinutes: 8,
    genre: { ru: 'Музыкальная викторина', en: 'Music quiz', uk: 'Музична вікторина' },
    accent: '#be185d',
    tint: 'bg-pink-50 text-pink-700',
    hasSoloMode: true,
    bestScore: { ru: 'Лучший счёт', en: 'Best score', uk: 'Найкращий рахунок' }
  }
];

const BY_ID = new Map<string, GameDefinition>(GAMES.map((g) => [g.id, g]));

/** True for a string that names a game the platform actually ships. */
export function isGameId(value: string | undefined | null): value is GameId {
  return !!value && BY_ID.has(value);
}

/**
 * Definition for a stored `gameType`, or `undefined` when the value is not one
 * of ours. Callers must handle that case rather than substituting a default:
 * the lobby list used to fall back to Coup, so a row written by a newer
 * version would have shown up wearing the wrong name and icon.
 */
export function getGame(id: string | undefined | null): GameDefinition | undefined {
  return id ? BY_ID.get(id) : undefined;
}

/**
 * Definition for a game this code names literally. Throws rather than
 * returning undefined: a miss here is a typo in our own source, not bad data.
 */
export function requireGame(id: GameId): GameDefinition {
  const game = BY_ID.get(id);
  if (!game) throw new Error(`Unknown game id: ${id}`);
  return game;
}

/**
 * How many players a specific room seats.
 *
 * The host picks this when creating the room, so the stored value wins; the
 * game's maximum is only the fallback for a room that never recorded one.
 * Four of the five game screens used to pass the game maximum straight to the
 * lobby, so a Coup room created for three showed "1/6" and let six people in
 * through the invite link.
 */
export function roomCapacity(game: GameDefinition, storedMax?: number): number {
  if (typeof storedMax !== 'number' || !Number.isFinite(storedMax)) return game.players.max;
  return Math.min(Math.max(storedMax, game.players.min), game.players.max);
}

/** "3–12", or just "2" when the game takes an exact number of players. */
export function playerRange(game: GameDefinition): string {
  return game.players.min === game.players.max
    ? `${game.players.min}`
    : `${game.players.min}–${game.players.max}`;
}
