import { SPYFALL_PACKS } from '@/data/spyfall/locations';
import type { Locale } from '@/content/games';
import { pluralEn, pluralRu } from '@/lib/plural';
import { SectionMark } from './accent';

/**
 * Every Spyfall location, by pack, on the game's public page — a server
 * component, so it is HTML and nothing else.
 *
 * Search Console showed Russian Spyfall queries bringing nearly all of the
 * site's impressions, and "spyfall locations" is something people search for
 * on its own. The list is the game's own data, so it never drifts from what a
 * room actually deals.
 *
 * Under it, the twenty roles of each location of the first pack, folded: the
 * page promised roles and showed none. One pack is an honest sample; all 330
 * locations would be thousands of names nobody reads.
 */

const T = {
  ru: {
    title: 'Все локации «Шпиона»',
    lead: (locations: number, packs: number) =>
      `${locations} ${pluralRu(locations, ['локация', 'локации', 'локаций'])} в ${packs} ${pluralRu(packs, ['наборе', 'наборах', 'наборах'])}. Хост выбирает набор при создании комнаты; у каждой локации — двадцать ролей, чтобы у игроков было о чём рассказать.`,
    roles: (pack: string) => `Роли в наборе «${pack}»`,
    rolesLead: 'Нажмите на локацию, чтобы увидеть все двадцать ролей. Не открывайте перед игрой, если хотите сюрприз.'
  },
  en: {
    title: 'Every Spyfall location',
    lead: (locations: number, packs: number) =>
      `${locations} ${pluralEn(locations, 'location', 'locations')} in ${packs} ${pluralEn(packs, 'pack', 'packs')}. The host picks a pack when creating the room; each location comes with twenty roles, so everyone has something to talk about.`,
    roles: (pack: string) => `Roles in the ${pack} pack`,
    rolesLead: 'Press a location to see all twenty roles. Leave them shut before a game if you like a surprise.'
  },
  uk: {
    title: 'Усі локації «Шпигуна»',
    lead: (locations: number, packs: number) =>
      `${locations} ${pluralRu(locations, ['локація', 'локації', 'локацій'])} у ${packs} ${pluralRu(packs, ['наборі', 'наборах', 'наборах'])}. Хост обирає набір під час створення кімнати; у кожної локації — двадцять ролей, щоб гравцям було про що розповісти.`,
    roles: (pack: string) => `Ролі в наборі «${pack}»`,
    rolesLead: 'Натисніть на локацію, щоб побачити всі двадцять ролей. Не відкривайте перед грою, якщо хочете сюрприз.'
  }
};

export default function SpyfallLocations({ locale }: { locale: Locale }) {
  const t = T[locale];
  const total = SPYFALL_PACKS.reduce((n, p) => n + p.locations.length, 0);
  const sample = SPYFALL_PACKS[0];

  return (
    <section className="mt-12">
      <h2 className="text-2xl md:text-3xl font-black tracking-tighter text-gray-900">
        <SectionMark />
        {t.title}
      </h2>
      <p className="mt-3 text-sm text-gray-600 leading-relaxed">{t.lead(total, SPYFALL_PACKS.length)}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {SPYFALL_PACKS.map((pack) => (
          <div key={pack.id} className="bg-surface border border-gray-200 rounded-2xl p-5">
            <h3 className="text-base font-black tracking-tight text-gray-900">
              <span aria-hidden className="mr-1.5">{pack.emoji}</span>
              {pack.name[locale]}
              <span className="ml-2 text-2xs font-bold text-gray-400 tabular-nums">{pack.locations.length}</span>
            </h3>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed">
              {pack.locations.map((l) => l.name[locale]).join(' · ')}
            </p>
          </div>
        ))}
      </div>

      <h3 className="mt-10 text-xl font-black tracking-tight text-gray-900">{t.roles(sample.name[locale])}</h3>
      <p className="mt-2 text-sm text-gray-600 leading-relaxed">{t.rolesLead}</p>
      <div className="mt-4 divide-y divide-gray-200 border-y border-gray-200">
        {sample.locations.map((location) => (
          <details key={location.id} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-bold text-gray-900 hover:text-accent transition-colors [&::-webkit-details-marker]:hidden">
              {location.name[locale]}
              <span aria-hidden className="text-lg leading-none text-accent transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="pb-4 text-sm text-gray-600 leading-relaxed">
              {location.roles.map((role) => role.name[locale]).join(' · ')}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
