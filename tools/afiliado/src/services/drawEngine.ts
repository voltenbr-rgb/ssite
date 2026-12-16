import type {
  CooldownDays,
  GeneratedItem,
  GeneratedList,
  Niche,
  NicheStats,
  OfferLink,
  Subcategory,
  SubcategoryStats,
} from '../types';
import { getDayBucketKey, isInCooldown } from '../utils/date';
import { createId } from '../utils/url';

/**
 * ============================================================================
 * Motor de Sorteio Inteligente (Algoritmo Anti-Repetição)
 * ============================================================================
 *
 * Regras implementadas:
 * 1. Priorização por histórico (`last_used_at`):
 *    - Nível 1: Links nunca usados (`last_used_at === null`), embaralhados aleatoriamente.
 *    - Nível 2: Links já usados fora do período de bloqueio (10/20/30 dias), dos mais
 *      antigos para os mais recentes, com desempate aleatório entre links do mesmo dia.
 *    - Nível 3 (Fallback Seguro): Links ainda dentro do ciclo de bloqueio, ordenados
 *      dos mais antigos para os mais recentes (desempate aleatório no mesmo dia).
 *
 * 2. Balanceamento (Round-Robin Ponderado):
 *    - Fase 1 (estoque livre): percorre as subcategorias ativas em rodadas, pegando no
 *      máximo 1 link por subcategoria por rodada. Nas rodadas parciais (sobras ou quando
 *      há mais subcategorias que a quantidade pedida), aplica sorteio ponderado pelo
 *      estoque livre restante (sem repetição de subcategoria na mesma rodada).
 *    - Fase 2 (fallback seguro): acionada apenas quando todo o estoque livre do nicho
 *      se esgota antes de atingir a quantidade solicitada. Prioriza as subcategorias
 *      com menos itens selecionados até então e, em caso de empate, o link mais antigo.
 *
 * 3. Unicidade: nunca repete a mesma URL canônica dentro da mesma lista gerada.
 *
 * 4. Embaralhamento Anti-Padrão: aplica Fisher-Yates e reduz subcategorias idênticas
 *    adjacentes sempre que possível, além de evitar repetir a mesma assinatura de
 *    sequência da lista imediatamente anterior.
 */

/** Embaralhamento uniforme Fisher-Yates (não muta o array original). */
export function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Ordenação aleatória ponderada sem reposição (algoritmo Efraimidis-Spirakis).
 * Itens com peso maior (mais links disponíveis) têm maior chance de ocupar as vagas
 * de "resto" da divisão (ex.: 10 links em 4 subcategorias -> 2+2+2+2 e +2 extras).
 */
function weightedShuffle<T>(items: readonly T[], getWeight: (item: T) => number): T[] {
  return items
    .map((item) => {
      const weight = Math.max(0.1, getWeight(item));
      // Evita Math.random() === 0 para não gerar -Infinity
      const u = Math.max(Number.EPSILON, Math.random());
      const key = Math.pow(u, 1 / weight);
      return { item, key };
    })
    .sort((a, b) => b.key - a.key)
    .map((entry) => entry.item);
}

/**
 * Ordena links já utilizados do mais antigo para o mais recente, embaralhando
 * links que foram usados no mesmo dia para nunca travar em uma ordem fixa.
 */
function sortOldestWithDayShuffle(links: OfferLink[]): OfferLink[] {
  const shuffled = fisherYatesShuffle(links);
  return shuffled.sort((a, b) => {
    const dayA = a.last_used_at ? getDayBucketKey(a.last_used_at) : '0000-00-00';
    const dayB = b.last_used_at ? getDayBucketKey(b.last_used_at) : '0000-00-00';
    if (dayA !== dayB) return dayA.localeCompare(dayB);
    // Menor contagem de uso ganha leve preferência quando usados no mesmo dia
    if (a.use_count !== b.use_count) return a.use_count - b.use_count;
    return 0; // Mantém a ordem aleatória do Fisher-Yates acima
  });
}

/**
 * Separa os links ativos de uma subcategoria nas filas `eligible` e `fallback`.
 */
function buildSubcategoryQueues(
  links: OfferLink[],
  cooldownDays: number,
  now: Date
): { eligible: OfferLink[]; fallback: OfferLink[] } {
  const neverUsed: OfferLink[] = [];
  const expiredCooldown: OfferLink[] = [];
  const inCooldown: OfferLink[] = [];

  for (const link of links) {
    if (!link.is_active) continue;
    if (!link.last_used_at) {
      neverUsed.push(link);
    } else if (isInCooldown(link.last_used_at, cooldownDays, now)) {
      inCooldown.push(link);
    } else {
      expiredCooldown.push(link);
    }
  }

  return {
    eligible: [...fisherYatesShuffle(neverUsed), ...sortOldestWithDayShuffle(expiredCooldown)],
    fallback: sortOldestWithDayShuffle(inCooldown),
  };
}

/** Conta quantos pares consecutivos possuem a mesma subcategoria. */
function countAdjacentDuplicates(items: GeneratedItem[]): number {
  let count = 0;
  for (let i = 1; i < items.length; i += 1) {
    if (items[i].subcategoryId === items[i - 1].subcategoryId) {
      count += 1;
    }
  }
  return count;
}

/**
 * Embaralha a lista final buscando alternância natural entre subcategorias
 * (mínimo de itens iguais seguidos) e evitando repetir exatamente a sequência anterior.
 */
export function shuffleGeneratedItems(
  items: GeneratedItem[],
  previousSignature?: string
): GeneratedItem[] {
  if (items.length <= 1) return [...items];

  let best = fisherYatesShuffle(items);
  let bestScore = countAdjacentDuplicates(best);
  let bestMatchesPrev =
    previousSignature !== undefined &&
    best.map((i) => i.subcategoryId).join('|') === previousSignature;

  // Testa algumas permutações aleatórias rápidas e escolhe a mais bem alternada
  const attempts = 24;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (bestScore === 0 && !bestMatchesPrev) break;

    const candidate = fisherYatesShuffle(items);
    const score = countAdjacentDuplicates(candidate);
    const matchesPrev =
      previousSignature !== undefined &&
      candidate.map((i) => i.subcategoryId).join('|') === previousSignature;

    const isBetter =
      score < bestScore || (score === bestScore && bestMatchesPrev && !matchesPrev);

    if (isBetter) {
      best = candidate;
      bestScore = score;
      bestMatchesPrev = matchesPrev;
    }
  }

  // Passo guloso adicional caso ainda reste algum par adjacente evitável
  if (bestScore > 0) {
    const refined = [...best];
    for (let i = 1; i < refined.length; i += 1) {
      if (refined[i].subcategoryId !== refined[i - 1].subcategoryId) continue;
      const swapIdx = refined.findIndex((candidate, idx) => {
        if (idx === i || idx === i - 1) return false;
        const leftOk = idx === 0 || refined[idx - 1].subcategoryId !== refined[i].subcategoryId;
        const rightOk =
          idx === refined.length - 1 ||
          refined[idx + 1].subcategoryId !== refined[i].subcategoryId;
        const targetLeftOk = candidate.subcategoryId !== refined[i - 1].subcategoryId;
        const targetRightOk =
          i === refined.length - 1 ||
          candidate.subcategoryId !== refined[i + 1].subcategoryId;
        return leftOk && rightOk && targetLeftOk && targetRightOk;
      });
      if (swapIdx !== -1) {
        [refined[i], refined[swapIdx]] = [refined[swapIdx], refined[i]];
      }
    }
    if (countAdjacentDuplicates(refined) < bestScore) {
      best = refined;
    }
  }

  return best;
}

function toGeneratedItem(
  link: OfferLink,
  subcategory: Subcategory,
  isReused: boolean,
  slotId?: string
): GeneratedItem {
  return {
    slotId: slotId ?? createId('slot'),
    linkId: link.id,
    url: link.url,
    canonicalUrl: link.canonical_url,
    note: link.note,
    subcategoryId: subcategory.id,
    subcategoryName: subcategory.name,
    colorIndex: subcategory.color_index,
    previousLastUsedAt: link.last_used_at,
    isReused,
    isNeverUsed: link.last_used_at === null,
    isConfirmed: false,
  };
}

interface Bucket {
  subcategory: Subcategory;
  eligible: OfferLink[];
  fallback: OfferLink[];
  pickedCount: number;
}

function popNextUnique(queue: OfferLink[], usedCanonicals: Set<string>): OfferLink | null {
  while (queue.length > 0) {
    const candidate = queue.shift()!;
    if (!usedCanonicals.has(candidate.canonical_url)) {
      return candidate;
    }
  }
  return null;
}

function peekNextUnique(queue: OfferLink[], usedCanonicals: Set<string>): OfferLink | null {
  for (const candidate of queue) {
    if (!usedCanonicals.has(candidate.canonical_url)) {
      return candidate;
    }
  }
  return null;
}

export interface GenerateListParams {
  niche: Niche;
  subcategories: Subcategory[];
  links: OfferLink[];
  requestedCount: number;
  cooldownDays: CooldownDays;
  previousSequenceSignature?: string;
  now?: Date;
}

/**
 * Executa o sorteio completo da "Lista do Dia".
 */
export function generateDailyList({
  niche,
  subcategories,
  links,
  requestedCount,
  cooldownDays,
  previousSequenceSignature,
  now = new Date(),
}: GenerateListParams): GeneratedList {
  const safeRequested = Math.max(1, Math.min(500, Math.floor(requestedCount || 10)));

  const activeSubs = subcategories.filter((s) => s.niche_id === niche.id && s.is_active);
  const linksBySub = new Map<string, OfferLink[]>();
  const uniqueCanonicals = new Set<string>();

  for (const sub of activeSubs) {
    linksBySub.set(sub.id, []);
  }

  for (const link of links) {
    if (!link.is_active || link.niche_id !== niche.id) continue;
    const list = linksBySub.get(link.subcategory_id);
    if (list) {
      list.push(link);
      uniqueCanonicals.add(link.canonical_url);
    }
  }

  const buckets: Bucket[] = activeSubs
    .map((subcategory) => {
      const queues = buildSubcategoryQueues(
        linksBySub.get(subcategory.id) ?? [],
        cooldownDays,
        now
      );
      return {
        subcategory,
        eligible: queues.eligible,
        fallback: queues.fallback,
        pickedCount: 0,
      };
    })
    .filter((b) => b.eligible.length > 0 || b.fallback.length > 0);

  const totalAvailableInNiche = uniqueCanonicals.size;
  const targetCount = Math.min(safeRequested, totalAvailableInNiche);

  const selected: GeneratedItem[] = [];
  const usedCanonicals = new Set<string>();

  // -------------------------------------------------------------------------
  // FASE 1: Round-Robin Ponderado usando apenas links LIVRES (inéditos / fora do ciclo)
  // -------------------------------------------------------------------------
  while (selected.length < targetCount) {
    const remainingSlots = targetCount - selected.length;
    const availableBuckets = buckets.filter(
      (b) => peekNextUnique(b.eligible, usedCanonicals) !== null
    );
    if (availableBuckets.length === 0) break;

    // Se a rodada é parcial (ex.: sobraram 2 vagas para 4 subcategorias),
    // pondera suavemente pelo estoque livre restante (raiz quadrada evita monopólio).
    const roundOrder =
      availableBuckets.length > remainingSlots
        ? weightedShuffle(availableBuckets, (b) => Math.sqrt(b.eligible.length))
        : fisherYatesShuffle(availableBuckets);

    let pickedInRound = 0;
    for (const bucket of roundOrder) {
      if (selected.length >= targetCount) break;
      const link = popNextUnique(bucket.eligible, usedCanonicals);
      if (!link) continue;

      usedCanonicals.add(link.canonical_url);
      bucket.pickedCount += 1;
      selected.push(toGeneratedItem(link, bucket.subcategory, false));
      pickedInRound += 1;
    }

    if (pickedInRound === 0) break;
  }

  // -------------------------------------------------------------------------
  // FASE 2: Fallback Seguro (reutiliza os links mais antigos mantendo equilíbrio)
  // -------------------------------------------------------------------------
  while (selected.length < targetCount) {
    const fallbackBuckets = buckets
      .map((bucket) => ({
        bucket,
        nextLink: peekNextUnique(bucket.fallback, usedCanonicals),
      }))
      .filter((entry): entry is { bucket: Bucket; nextLink: OfferLink } => entry.nextLink !== null);

    if (fallbackBuckets.length === 0) break;

    // Embaralha antes de ordenar para desempatar aleatoriamente quando contagem e dia coincidem
    const ordered = fisherYatesShuffle(fallbackBuckets).sort((a, b) => {
      // 1º: equilibra subcategorias que receberam menos itens até agora
      if (a.bucket.pickedCount !== b.bucket.pickedCount) {
        return a.bucket.pickedCount - b.bucket.pickedCount;
      }
      // 2º: entre subcategorias empatadas, prefere o link usado há mais tempo
      const dayA = a.nextLink.last_used_at
        ? getDayBucketKey(a.nextLink.last_used_at)
        : '0000-00-00';
      const dayB = b.nextLink.last_used_at
        ? getDayBucketKey(b.nextLink.last_used_at)
        : '0000-00-00';
      if (dayA !== dayB) return dayA.localeCompare(dayB);
      return a.nextLink.use_count - b.nextLink.use_count;
    });

    const chosen = ordered[0].bucket;
    const link = popNextUnique(chosen.fallback, usedCanonicals);
    if (!link) break;

    usedCanonicals.add(link.canonical_url);
    chosen.pickedCount += 1;
    selected.push(toGeneratedItem(link, chosen.subcategory, true));
  }

  // -------------------------------------------------------------------------
  // FASE 3: Embaralhamento final anti-padrão
  // -------------------------------------------------------------------------
  const shuffled = shuffleGeneratedItems(selected, previousSequenceSignature);
  const sequenceSignature = shuffled.map((item) => item.subcategoryId).join('|');

  return {
    id: createId('list'),
    nicheId: niche.id,
    nicheName: niche.name,
    requestedCount: safeRequested,
    cooldownDays,
    generatedAt: now.toISOString(),
    confirmedAt: null,
    items: shuffled,
    skippedLinkIds: [],
    totalAvailableInNiche,
    sequenceSignature,
  };
}

export interface ReplacementResult {
  item: GeneratedItem;
  recycledFromSkipped: boolean;
}

/**
 * Seleciona um link substituto da MESMA subcategoria para a ação "Trocar Item Individual".
 * Prioriza links ainda não exibidos/pulados neste rascunho e respeita o ciclo de bloqueio,
 * usando fallback para o mais antigo se o estoque inédito da subcategoria tiver acabado.
 */
export function pickReplacementLink(params: {
  currentItem: GeneratedItem;
  currentListItems: GeneratedItem[];
  skippedLinkIds: string[];
  subcategory: Subcategory | undefined;
  allLinks: OfferLink[];
  cooldownDays: CooldownDays;
  now?: Date;
}): ReplacementResult | null {
  const {
    currentItem,
    currentListItems,
    skippedLinkIds,
    subcategory,
    allLinks,
    cooldownDays,
    now = new Date(),
  } = params;

  if (!subcategory) return null;

  const activeIdsInList = new Set(currentListItems.map((i) => i.linkId));
  const activeCanonicalsInList = new Set(currentListItems.map((i) => i.canonicalUrl));
  const skippedSet = new Set(skippedLinkIds);

  const sameSubCandidates = allLinks.filter(
    (link) =>
      link.is_active &&
      link.subcategory_id === currentItem.subcategoryId &&
      link.id !== currentItem.linkId &&
      !activeIdsInList.has(link.id) &&
      !activeCanonicalsInList.has(link.canonical_url)
  );

  if (sameSubCandidates.length === 0) return null;

  const freshCandidates = sameSubCandidates.filter((link) => !skippedSet.has(link.id));
  const recycledFromSkipped = freshCandidates.length === 0;
  const pool = recycledFromSkipped ? sameSubCandidates : freshCandidates;

  const queues = buildSubcategoryQueues(pool, cooldownDays, now);
  const chosen = queues.eligible[0] ?? queues.fallback[0];
  if (!chosen) return null;

  const isReused = queues.eligible.length === 0;
  const replacement = toGeneratedItem(chosen, subcategory, isReused, currentItem.slotId);
  replacement.swappedAt = Date.now();

  return {
    item: replacement,
    recycledFromSkipped,
  };
}

/**
 * Calcula estatísticas em tempo real de um nicho e de suas subcategorias
 * considerando o período de bloqueio selecionado (10, 20 ou 30 dias).
 */
export function computeNicheStats(
  nicheId: string,
  subcategories: Subcategory[],
  links: OfferLink[],
  cooldownDays: number,
  now: Date = new Date()
): NicheStats {
  const nicheSubs = subcategories.filter((s) => s.niche_id === nicheId);
  const statsMap = new Map<string, SubcategoryStats>();

  for (const sub of nicheSubs) {
    statsMap.set(sub.id, {
      subcategoryId: sub.id,
      name: sub.name,
      colorIndex: sub.color_index,
      isActive: sub.is_active,
      totalActive: 0,
      neverUsed: 0,
      eligible: 0,
      inCooldown: 0,
    });
  }

  let totalLinksAll = 0;
  for (const link of links) {
    if (link.niche_id !== nicheId) continue;
    totalLinksAll += 1;
    if (!link.is_active) continue;

    const subStat = statsMap.get(link.subcategory_id);
    if (!subStat) continue;

    subStat.totalActive += 1;
    if (!link.last_used_at) {
      subStat.neverUsed += 1;
      subStat.eligible += 1;
    } else if (isInCooldown(link.last_used_at, cooldownDays, now)) {
      subStat.inCooldown += 1;
    } else {
      subStat.eligible += 1;
    }
  }

  const bySubcategory = Array.from(statsMap.values());
  const activeOnly = bySubcategory.filter((s) => s.isActive);

  return {
    nicheId,
    totalSubcategories: nicheSubs.length,
    activeSubcategories: activeOnly.length,
    activeSubcategoriesWithLinks: activeOnly.filter((s) => s.totalActive > 0).length,
    totalActiveLinks: activeOnly.reduce((acc, s) => acc + s.totalActive, 0),
    totalLinksAll,
    neverUsedLinks: activeOnly.reduce((acc, s) => acc + s.neverUsed, 0),
    eligibleLinks: activeOnly.reduce((acc, s) => acc + s.eligible, 0),
    inCooldownLinks: activeOnly.reduce((acc, s) => acc + s.inCooldown, 0),
    bySubcategory,
  };
}
