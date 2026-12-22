import Image from 'next/image';
import type { Locale } from '@/content/games';
import FLAG_PAIRS from '@/content/flagPairs.json';
import FACTS from '@/content/poolFacts.json';
import { CONTINENT_NAMES, COUNTRIES } from '@/data/flager/countries';
import { CATEGORIES, type SonglerCategory } from '@/data/songler/categories';
import { POOL_TOPICS, TOPICS } from '@/data/wikiler/topics';
import { FIRST_YEAR } from '@/lib/gameLogic/timler';
import { pluralEn, pluralRu, type RussianForms } from '@/lib/plural';
import { SectionMark } from './accent';

/**
 * What is really in a quiz's pool, on its public page: Wikiler's articles by
 * topic, Timler's pictures by decade and era, Songler's songs by category,
 * Flager's flags by continent and the ones that look alike.
 *
 * The numbers are the games' own and exist nowhere else, which is why the page
 * prints them. They come from poolFacts.json (scripts/pool-facts.mjs), which a
 * test holds to the pools, and flagPairs.json (scripts/flag-pairs.mjs).
 *
 * A server component: HTML and nothing else.
 */

type Pooled = 'wikiler' | 'timler' | 'songler' | 'flager';
/** `percent` prints the count as one; `flags` are country codes shown before the label. */
interface Item { label: string; count: number; percent?: boolean; flags?: string[] }
interface Card { title: string; items: Item[] }
interface Section { title: string; lead: string; cards: Card[]; example?: React.ReactNode }

const num = (n: number, locale: Locale) => new Intl.NumberFormat(locale).format(n);

/** "8 399 статей" — the number with its noun, in the page's language. */
const counted = (n: number, locale: Locale, en: [string, string], ru: RussianForms, uk: RussianForms) =>
  `${num(n, locale)} ${locale === 'en' ? pluralEn(n, ...en) : pluralRu(n, locale === 'ru' ? ru : uk)}`;

/** Items under their group's heading, in the order the lobby lists them. */
function grouped<T>(ids: readonly T[], group: (id: T) => string, item: (id: T) => Card['items'][number]): Card[] {
  const cards: Card[] = [];
  for (const id of ids) {
    const title = group(id);
    const card = cards.find((c) => c.title === title) ?? cards[cards.push({ title, items: [] }) - 1];
    card.items.push(item(id));
  }
  return cards;
}

function wikiler(locale: Locale): Section {
  const { total, topics } = FACTS.wikiler;
  const articles = counted(total[locale], locale, ['article', 'articles'], ['статья', 'статьи', 'статей'], ['стаття', 'статті', 'статей']);
  return {
    title: { ru: 'Сколько статей в каждой теме', en: 'How many articles each topic holds', uk: 'Скільки статей у кожній темі' }[locale],
    lead: {
      ru: `Темы собраны по списку важнейших статей английской Википедии; на русском из него в игре ${articles}. Одна статья может быть в нескольких темах, а «Случайная статья» берёт любую страницу Википедии.`,
      en: `The topics follow the English Wikipedia’s list of vital articles, and the game has ${articles} from it in English. One article can sit in several topics, and “Random article” takes any page of Wikipedia.`,
      uk: `Теми зібрано за переліком найважливіших статей англійської Вікіпедії; українською з нього в грі ${articles}. Одна стаття може бути в кількох темах, а «Випадкова стаття» бере будь-яку сторінку Вікіпедії.`
    }[locale],
    cards: grouped(
      POOL_TOPICS,
      (id) => TOPICS[id].group[locale],
      (id) => ({ label: TOPICS[id].label[locale], count: topics[id][locale] })
    )
  };
}

const DECADE: Record<Locale, (decade: string) => string> = {
  ru: (d) => `${d}-е`,
  en: (d) => `${d}s`,
  uk: (d) => `${d}-ті`
};

/** The first decades of photography together: some hold a handful of pictures. */
function photoDecades(byDecade: Record<string, number>, locale: Locale): Card['items'] {
  const early = Object.entries(byDecade).filter(([decade]) => decade < '1900');
  const later = Object.entries(byDecade).filter(([decade]) => decade >= '1900');
  return [
    { label: `${FIRST_YEAR}–1899`, count: early.reduce((n, [, count]) => n + count, 0) },
    ...later.map(([decade, count]) => ({ label: DECADE[locale](decade), count }))
  ];
}

const PAINTING_ERAS = ['before1600', '1600-1799', '1800-1899', '1900-1945'] as const;
const BEFORE_1600: Record<Locale, string> = { ru: 'до 1600', en: 'before 1600', uk: 'до 1600' };

function timler(locale: Locale): Section {
  const { photos, paintings } = FACTS.timler;
  const shots = counted(photos.total, locale, ['photo', 'photos'], ['фотография', 'фотографии', 'фотографий'], ['фотографія', 'фотографії', 'фотографій']);
  const works = counted(paintings.total, locale, ['painting', 'paintings'], ['картина', 'картины', 'картин'], ['картина', 'картини', 'картин']);
  const artists = counted(paintings.artists, locale, ['artist', 'artists'], ['художника', 'художников', 'художников'], ['художника', 'художників', 'художників']);
  const exact = num(photos.exactDay, locale);
  const adult = num(photos.adultOnly + paintings.adultOnly, locale);
  return {
    title: { ru: 'Что в игре: снимки и картины', en: 'What is in the game: photos and paintings', uk: 'Що в грі: знімки й картини' }[locale],
    lead: {
      ru: `${shots} и ${works} (${artists}). У ${exact} снимков известен точный день съёмки, у остальных — год. Режим 18+ добавляет ещё ${adult}.`,
      en: `${shots} and ${works} by ${artists}. For ${exact} of the photos the exact day is known, for the rest the year. The 18+ mode adds ${adult} more.`,
      uk: `${shots} і ${works} (${artists}). Для ${exact} знімків відомий точний день зйомки, для решти — рік. Режим 18+ додає ще ${adult}.`
    }[locale],
    cards: [
      {
        title: { ru: 'Фотографии по десятилетиям', en: 'Photos by decade', uk: 'Фотографії за десятиліттями' }[locale],
        items: photoDecades(photos.byDecade, locale)
      },
      {
        title: { ru: 'Картины по эпохам', en: 'Paintings by era', uk: 'Картини за епохами' }[locale],
        items: PAINTING_ERAS.map((era) => ({
          label: era === 'before1600' ? BEFORE_1600[locale] : era.replace('-', '–'),
          count: paintings.byEra[era]
        }))
      }
    ]
  };
}

function songler(locale: Locale): Section {
  const { total, categories } = FACTS.songler;
  const songs = counted(total, locale, ['song', 'songs'], ['песня', 'песни', 'песен'], ['пісня', 'пісні', 'пісень']);
  return {
    title: { ru: 'Сколько песен в каждой категории', en: 'How many songs each category holds', uk: 'Скільки пісень у кожній категорії' }[locale],
    lead: {
      ru: `Всего в игре ${songs}. Одна песня может быть в нескольких категориях — например, и в 80-х, и в роке.`,
      en: `The game holds ${songs}. One song can sit in several categories — in the 1980s and in rock, say.`,
      uk: `Усього в грі ${songs}. Одна пісня може бути в кількох категоріях — наприклад, і у 80-х, і в році.`
    }[locale],
    cards: grouped(
      Object.keys(categories) as (keyof typeof categories & SonglerCategory)[],
      (id) => CATEGORIES[id].group[locale],
      (id) => ({ label: CATEGORIES[id].label[locale], count: categories[id] })
    )
  };
}

/** The site's own 4:3 copy of a flag; decorative wherever its country is named beside it. */
function Flag({ code, alt = '', className }: { code: string; alt?: string; className: string }) {
  return <Image src={`/flags/4x3/${code}.svg`} alt={alt} width={640} height={480} unoptimized className={`object-cover ${className}`} />;
}

const EXAMPLE = {
  ru: { hidden: 'Загадана Франция', named: 'Вы называете Италию', opened: 'Открылись белая и красная полосы' },
  en: { hidden: 'The hidden flag is France', named: 'You name Italy', opened: 'The white and red stripes appear' },
  uk: { hidden: 'Загадано Францію', named: 'Ви називаєте Італію', opened: 'Відкрилися біла й червона смуги' }
} as const;

/** One guess, drawn: Italy shares two of the three stripes with France. */
function FlagerExample({ locale }: { locale: Locale }) {
  const t = EXAMPLE[locale];
  const frame = 'relative aspect-[4/3] overflow-hidden rounded-xl border border-gray-200 bg-night';
  const steps = [
    { caption: t.hidden, picture: <span className="absolute inset-0 flex items-center justify-center text-3xl font-black text-white/50" aria-hidden>?</span> },
    { caption: t.named, picture: <Flag code="it" className="w-full h-full" /> },
    {
      caption: t.opened,
      picture: (
        <>
          <Flag code="fr" className="w-full h-full" />
          <span className="absolute inset-y-0 left-0 w-[34%] bg-night" aria-hidden />
        </>
      )
    }
  ];
  return (
    <ol className="mt-5 grid grid-cols-3 gap-3 md:gap-4">
      {steps.map((step) => (
        <li key={step.caption}>
          <div className={frame}>{step.picture}</div>
          <p className="mt-2 text-xs md:text-sm text-gray-600 font-medium leading-snug">{step.caption}</p>
        </li>
      ))}
    </ol>
  );
}

function flager(locale: Locale): Section {
  const countries = Object.values(COUNTRIES);
  const total = countries.length;
  const name = (code: string) => COUNTRIES[code].name[locale];
  const twins = FLAG_PAIRS.alike.filter((p) => p.percent === 100).length;
  const alike = counted(FLAG_PAIRS.alike.length, locale, ['pair', 'pairs'], ['пары', 'пар', 'пар'], ['пари', 'пар', 'пар']);
  const continents = Object.keys(CONTINENT_NAMES)
    .map((id) => ({ label: CONTINENT_NAMES[id][locale], count: countries.filter((c) => c.continent === id).length }))
    .sort((a, b) => b.count - a.count);
  return {
    title: { ru: 'Флаги в игре и их двойники', en: 'The flags in the game and their look-alikes', uk: 'Прапори у грі та їхні двійники' }[locale],
    lead: {
      ru: `Названная страна открывает на скрытом флаге всё, что совпало по цвету и месту. Все флаги игры, а их ${total}, сравнены попарно по этому же правилу: у ${alike} совпадает не меньше 95% картинки, ${twins} из них совпадают полностью.`,
      en: `The country you name reveals everything on the hidden flag that matches in colour and position. All ${total} flags in the game were compared with each other by the same rule: in ${alike} at least 95% of the picture matches, and ${twins} of them match completely.`,
      uk: `Названа країна відкриває на прихованому прапорі все, що збіглося за кольором і місцем. Усі прапори гри, а їх ${total}, порівняно попарно за цим самим правилом: у ${alike} збігається щонайменше 95% картинки, ${twins} з них збігаються повністю.`
    }[locale],
    example: <FlagerExample locale={locale} />,
    cards: [
      {
        title: { ru: 'Похожие флаги: сколько совпадает', en: 'Similar flags: how much matches', uk: 'Схожі прапори: скільки збігається' }[locale],
        items: FLAG_PAIRS.alike.map(({ pair, percent }) => ({
          label: pair.map(name).join(' — '),
          count: percent,
          percent: true,
          flags: pair
        }))
      },
      {
        title: { ru: 'Флаги по континентам', en: 'Flags by continent', uk: 'Прапори за континентами' }[locale],
        items: continents
      }
    ]
  };
}

const SECTIONS: Record<Pooled, (locale: Locale) => Section> = { wikiler, timler, songler, flager };

export const hasPool = (slug: string): slug is Pooled => slug in SECTIONS;

export default function GamePool({ slug, locale }: { slug: Pooled; locale: Locale }) {
  const { title, lead, cards, example } = SECTIONS[slug](locale);

  return (
    <section className="mt-12">
      <h2 className="text-2xl md:text-3xl font-black tracking-tighter text-gray-900">
        <SectionMark />
        {title}
      </h2>
      <p className="mt-3 text-sm text-gray-600 leading-relaxed">{lead}</p>
      {example}
      {/* Columns, not a grid: the cards differ in length and a grid row leaves the short one half empty. */}
      <div className="mt-5 gap-4 sm:columns-2">
        {cards.map((card) => (
          <div key={card.title} className="mb-4 break-inside-avoid bg-surface border border-gray-200 rounded-2xl p-5">
            <h3 className="text-base font-black tracking-tight text-gray-900">{card.title}</h3>
            <dl className="mt-3 space-y-1.5">
              {card.items.map((item) => (
                <div key={item.label} className="flex items-baseline justify-between gap-4 text-sm">
                  <dt className="flex gap-2 text-gray-600">
                    {item.flags && (
                      <span className="shrink-0 flex gap-1 pt-[2.5px]">
                        {item.flags.map((code) => (
                          <Flag key={code} code={code} className="w-5 h-[15px] rounded-[2px] border border-gray-200" />
                        ))}
                      </span>
                    )}
                    {item.label}
                  </dt>
                  <dd className="font-bold text-gray-900 tabular-nums">{num(item.count, locale)}{item.percent && '%'}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
