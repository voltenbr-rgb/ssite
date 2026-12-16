import type {
  DatabaseSchema,
  HistoryBatch,
  Niche,
  OfferLink,
  Subcategory,
} from '../types';
import { daysAgoIso } from '../utils/date';
import { normalizeAndValidateUrl } from '../utils/url';

export const CURRENT_SCHEMA_VERSION = 1;

interface SeedLinkSpec {
  id: string;
  url: string;
  usedDaysAgo: number | null;
  useCount?: number;
  note?: string;
}

interface SeedSubcategorySpec {
  id: string;
  name: string;
  colorIndex: number;
  links: SeedLinkSpec[];
}

interface SeedNicheSpec {
  id: string;
  name: string;
  subcategories: SeedSubcategorySpec[];
}

const SEED_BLUEPRINT: SeedNicheSpec[] = [
  {
    id: 'niche_airsoft',
    name: 'Airsoft & Tático',
    subcategories: [
      {
        id: 'sub_airsoft_main',
        name: 'Airsoft',
        colorIndex: 0,
        links: [],
      },
      {
        id: 'sub_airsoft_toy',
        name: 'Armas de Brinquedo',
        colorIndex: 1,
        links: [],
      },
      {
        id: 'sub_airsoft_gel',
        name: 'Armas de Gel',
        colorIndex: 2,
        links: [],
      },
      {
        id: 'sub_airsoft_cap',
        name: 'Espoleta',
        colorIndex: 3,
        links: [],
      },
      {
        id: 'sub_airsoft_acc',
        name: 'Acessórios / Boné / Chaveiro',
        colorIndex: 4,
        links: [],
      },
    ],
  },
  {
    id: 'niche_tools',
    name: 'Ferramentas & Construção',
    subcategories: [
      {
        id: 'sub_tools_drill',
        name: 'Parafusadeira',
        colorIndex: 0,
        links: [],
      },
      {
        id: 'sub_tools_hammer',
        name: 'Martelete',
        colorIndex: 2,
        links: [],
      },
      {
        id: 'sub_tools_hammer_bat',
        name: 'Martelete a Bateria',
        colorIndex: 1,
        links: [],
      },
      {
        id: 'sub_tools_build',
        name: 'Construção',
        colorIndex: 5,
        links: [],
      },
    ],
  },
];

/**
 * Monta o banco inicial: só os nichos e subcategorias de exemplo, sem links
 * (os links de exemplo do original eram inventados e foram retirados).
 */
export function createSeedDatabase(now: Date = new Date()): DatabaseSchema {
  const createdBase = daysAgoIso(35, now);
  const niches: Niche[] = [];
  const subcategories: Subcategory[] = [];
  const links: OfferLink[] = [];

  const airsoftRecentItems: HistoryBatch['items'] = [];
  const toolsRecentItems: HistoryBatch['items'] = [];

  for (const nicheSpec of SEED_BLUEPRINT) {
    niches.push({
      id: nicheSpec.id,
      name: nicheSpec.name,
      created_at: createdBase,
      updated_at: createdBase,
    });

    for (const subSpec of nicheSpec.subcategories) {
      subcategories.push({
        id: subSpec.id,
        niche_id: nicheSpec.id,
        name: subSpec.name,
        color_index: subSpec.colorIndex,
        is_active: true,
        created_at: createdBase,
        updated_at: createdBase,
      });

      for (const linkSpec of subSpec.links) {
        const normalized = normalizeAndValidateUrl(linkSpec.url);
        if (!normalized) continue;

        const lastUsedAt =
          linkSpec.usedDaysAgo !== null ? daysAgoIso(linkSpec.usedDaysAgo, now) : null;

        links.push({
          id: linkSpec.id,
          niche_id: nicheSpec.id,
          subcategory_id: subSpec.id,
          url: normalized.url,
          canonical_url: normalized.canonicalUrl,
          note: linkSpec.note,
          is_active: true,
          last_used_at: lastUsedAt,
          use_count: linkSpec.useCount ?? (lastUsedAt ? 1 : 0),
          created_at: createdBase,
          updated_at: lastUsedAt ?? createdBase,
        });

        if (nicheSpec.id === 'niche_airsoft' && linkSpec.usedDaysAgo === 3) {
          airsoftRecentItems.push({
            link_id: linkSpec.id,
            url: normalized.url,
            subcategory_id: subSpec.id,
            subcategory_name: subSpec.name,
            was_reused: false,
          });
        }

        if (nicheSpec.id === 'niche_tools' && linkSpec.usedDaysAgo === 4) {
          toolsRecentItems.push({
            link_id: linkSpec.id,
            url: normalized.url,
            subcategory_id: subSpec.id,
            subcategory_name: subSpec.name,
            was_reused: false,
          });
        }
      }
    }
  }

  // Começa sem histórico (o original trazia um histórico de exemplo).
  const history: HistoryBatch[] = [];

  return {
    schema_version: CURRENT_SCHEMA_VERSION,
    updated_at: now.toISOString(),
    niches,
    subcategories,
    links,
    history,
  };
}
