import { CURRENT_SCHEMA_VERSION, createSeedDatabase } from '../data/seedData';
import type {
  BackupPreview,
  BulkAddResult,
  CooldownDays,
  DatabaseSchema,
  HistoryBatch,
  HistoryBatchItem,
  ImportMode,
  Niche,
  OfferLink,
  StorageDriver,
  Subcategory,
  ThemeMode,
} from '../types';
import { analyzeBulkLinks, createId, normalizeAndValidateUrl } from '../utils/url';

/**
 * ============================================================================
 * StorageService — Camada de Persistência Desacoplada
 * ============================================================================
 *
 * Por padrão, utiliza `LocalStorageAdapter` (armazenamento local imediato no
 * navegador + exportação/importação em JSON).
 *
 * Toda a interface pública (`IStorageAdapter`) é assíncrona (Promises) para que
 * a futura migração para **Cloudflare Workers + D1 (SQLite)** exija apenas:
 *   1. Subir o Worker com o schema SQL abaixo e os endpoints REST listados.
 *   2. Descomentar `CloudflareD1Adapter`.
 *   3. Alterar `ACTIVE_STORAGE_DRIVER` de `'local'` para `'cloudflare-d1'`
 *      e configurar `CLOUDFLARE_API_BASE_URL`.
 *
 * ----------------------------------------------------------------------------
 * SCHEMA SQL DE REFERÊNCIA — CLOUDFLARE D1 (SQLite) (`migrations/0001_init.sql`)
 * ----------------------------------------------------------------------------
 * -- Em wrangler.toml:
 * -- [[d1_databases]]
 * -- binding = "DB"
 * -- database_name = "curadoria_ofertas_db"
 * -- database_id = "<SEU_DATABASE_ID>"
 *
 * CREATE TABLE IF NOT EXISTS niches (
 *   id TEXT PRIMARY KEY,
 *   name TEXT NOT NULL UNIQUE,
 *   created_at TEXT NOT NULL,
 *   updated_at TEXT NOT NULL
 * );
 *
 * CREATE TABLE IF NOT EXISTS subcategories (
 *   id TEXT PRIMARY KEY,
 *   niche_id TEXT NOT NULL REFERENCES niches(id) ON DELETE CASCADE,
 *   name TEXT NOT NULL,
 *   color_index INTEGER NOT NULL DEFAULT 0,
 *   is_active INTEGER NOT NULL DEFAULT 1,
 *   created_at TEXT NOT NULL,
 *   updated_at TEXT NOT NULL,
 *   UNIQUE(niche_id, name)
 * );
 *
 * CREATE TABLE IF NOT EXISTS offer_links (
 *   id TEXT PRIMARY KEY,
 *   niche_id TEXT NOT NULL REFERENCES niches(id) ON DELETE CASCADE,
 *   subcategory_id TEXT NOT NULL REFERENCES subcategories(id) ON DELETE CASCADE,
 *   url TEXT NOT NULL,
 *   canonical_url TEXT NOT NULL,
 *   note TEXT,
 *   is_active INTEGER NOT NULL DEFAULT 1,
 *   last_used_at TEXT,
 *   use_count INTEGER NOT NULL DEFAULT 0,
 *   created_at TEXT NOT NULL,
 *   updated_at TEXT NOT NULL,
 *   UNIQUE(subcategory_id, canonical_url)
 * );
 *
 * CREATE INDEX IF NOT EXISTS idx_links_niche_sub
 *   ON offer_links(niche_id, subcategory_id, is_active, last_used_at);
 *
 * CREATE TABLE IF NOT EXISTS history_batches (
 *   id TEXT PRIMARY KEY,
 *   niche_id TEXT NOT NULL,
 *   niche_name TEXT NOT NULL,
 *   cooldown_days INTEGER NOT NULL,
 *   confirmed_at TEXT NOT NULL,
 *   items_json TEXT NOT NULL -- JSON serializado de HistoryBatchItem[]
 * );
 *
 * CREATE INDEX IF NOT EXISTS idx_history_confirmed
 *   ON history_batches(confirmed_at DESC);
 * ============================================================================
 */

export const STORAGE_KEY = 'curadoria_ofertas_db_v1';
export const THEME_STORAGE_KEY = 'curadoria_ofertas_theme';
const CLOUD_CACHE_KEY = 'curadoria_ofertas_nuvem_copia';
const MERGED_FLAG_KEY = 'curadoria_ofertas_juntado_na_conta';
const BACKUP_KEY = 'curadoria_ofertas_backup_antes_da_nuvem';
export const ACTIVE_STORAGE_DRIVER: StorageDriver = 'cloudflare-d1';
export const CLOUDFLARE_API_BASE_URL = '/api'; // Ex.: 'https://curadoria-api.seu-usuario.workers.dev/api'

const MAX_HISTORY_BATCHES = 60;

export interface IStorageAdapter {
  readonly driver: StorageDriver;
  loadAll(): Promise<DatabaseSchema>;
  saveAll(db: DatabaseSchema): Promise<void>;

  /** Hooks opcionais granulares usados pelo adaptador remoto (Cloudflare Workers + D1) */
  syncCreateNiche?(niche: Niche): Promise<void>;
  syncUpdateNiche?(id: string, patch: Partial<Niche>): Promise<void>;
  syncDeleteNiche?(id: string): Promise<void>;
  syncCreateSubcategory?(subcategory: Subcategory): Promise<void>;
  syncUpdateSubcategory?(id: string, patch: Partial<Subcategory>): Promise<void>;
  syncDeleteSubcategory?(id: string): Promise<void>;
  syncAddLinksBulk?(links: OfferLink[]): Promise<void>;
  syncUpdateLink?(id: string, patch: Partial<OfferLink>): Promise<void>;
  syncDeleteLinks?(ids: string[]): Promise<void>;
  syncMarkLinksUsed?(linkIds: string[], usedAt: string, batch?: HistoryBatch): Promise<void>;
  syncResetLinksUsage?(linkIds: string[]): Promise<void>;
  syncDeleteHistory?(batchId: string): Promise<void>;
  syncImportBackup?(db: DatabaseSchema, mode: ImportMode): Promise<DatabaseSchema>;
}

/**
 * Adaptador padrão: `localStorage` com validação de estrutura e seed automático
 * na primeira visita.
 */
class LocalStorageAdapter implements IStorageAdapter {
  public readonly driver: StorageDriver = 'local';

  async loadAll(): Promise<DatabaseSchema> {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createSeedDatabase();
        await this.saveAll(seeded);
        return seeded;
      }
      const parsed: unknown = JSON.parse(raw);
      return sanitizeDatabase(parsed);
    } catch (error) {
      console.warn('[StorageService] Falha ao ler localStorage; carregando dados iniciais.', error);
      const seeded = createSeedDatabase();
      return seeded;
    }
  }

  async saveAll(db: DatabaseSchema): Promise<void> {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (error) {
      throw new Error(
        error instanceof DOMException && error.name === 'QuotaExceededError'
          ? 'Espaço do navegador (localStorage) cheio. Exporte um backup JSON e faça uma limpeza.'
          : 'Não foi possível salvar os dados localmente.'
      );
    }
  }
}

/* ============================================================================
 * ADAPTADOR FUTURO: Cloudflare Workers + D1 (SQLite)
 * Descomente esta classe e ative em `createDefaultAdapter()` quando o Worker
 * estiver publicado.
 * ============================================================================
 *
 * class CloudflareD1Adapter implements IStorageAdapter {
 *   public readonly driver: StorageDriver = 'cloudflare-d1';
 *   constructor(
 *     private readonly baseUrl: string = CLOUDFLARE_API_BASE_URL,
 *     private readonly getAuthToken?: () => string | null
 *   ) {}
 *
 *   private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
 *     const headers = new Headers(init.headers);
 *     headers.set('Content-Type', 'application/json');
 *     const token = this.getAuthToken?.();
 *     if (token) headers.set('Authorization', `Bearer ${token}`);
 *
 *     const res = await fetch(`${this.baseUrl}${path}`, { ...init, headers });
 *     if (!res.ok) {
 *       const message = await res.text().catch(() => res.statusText);
 *       throw new Error(`Erro na API D1 (${res.status}): ${message}`);
 *     }
 *     return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
 *   }
 *
 *   // GET /api/bootstrap -> retorna { schema_version, updated_at, niches, subcategories, links, history }
 *   async loadAll(): Promise<DatabaseSchema> {
 *     const data = await this.request<unknown>('/bootstrap', { method: 'GET' });
 *     return sanitizeDatabase(data);
 *   }
 *
 *   // PUT /api/backup/replace -> sincronização completa (usada apenas em reset/import)
 *   async saveAll(db: DatabaseSchema): Promise<void> {
 *     await this.request<void>('/backup/replace', {
 *       method: 'PUT',
 *       body: JSON.stringify(db),
 *     });
 *   }
 *
 *   // POST /api/niches
 *   async syncCreateNiche(niche: Niche): Promise<void> {
 *     await this.request('/niches', { method: 'POST', body: JSON.stringify(niche) });
 *   }
 *
 *   // PATCH /api/niches/:id
 *   async syncUpdateNiche(id: string, patch: Partial<Niche>): Promise<void> {
 *     await this.request(`/niches/${encodeURIComponent(id)}`, {
 *       method: 'PATCH',
 *       body: JSON.stringify(patch),
 *     });
 *   }
 *
 *   // DELETE /api/niches/:id (ON DELETE CASCADE remove subcategorias e links)
 *   async syncDeleteNiche(id: string): Promise<void> {
 *     await this.request(`/niches/${encodeURIComponent(id)}`, { method: 'DELETE' });
 *   }
 *
 *   // POST /api/subcategories
 *   async syncCreateSubcategory(subcategory: Subcategory): Promise<void> {
 *     await this.request('/subcategories', {
 *       method: 'POST',
 *       body: JSON.stringify(subcategory),
 *     });
 *   }
 *
 *   // PATCH /api/subcategories/:id
 *   async syncUpdateSubcategory(id: string, patch: Partial<Subcategory>): Promise<void> {
 *     await this.request(`/subcategories/${encodeURIComponent(id)}`, {
 *       method: 'PATCH',
 *       body: JSON.stringify(patch),
 *     });
 *   }
 *
 *   // DELETE /api/subcategories/:id
 *   async syncDeleteSubcategory(id: string): Promise<void> {
 *     await this.request(`/subcategories/${encodeURIComponent(id)}`, { method: 'DELETE' });
 *   }
 *
 *   // POST /api/links/bulk -> executa db.batch() com INSERT OR IGNORE no D1
 *   async syncAddLinksBulk(links: OfferLink[]): Promise<void> {
 *     await this.request('/links/bulk', { method: 'POST', body: JSON.stringify({ links }) });
 *   }
 *
 *   // PATCH /api/links/:id
 *   async syncUpdateLink(id: string, patch: Partial<OfferLink>): Promise<void> {
 *     await this.request(`/links/${encodeURIComponent(id)}`, {
 *       method: 'PATCH',
 *       body: JSON.stringify(patch),
 *     });
 *   }
 *
 *   // POST /api/links/delete-bulk -> DELETE FROM offer_links WHERE id IN (...)
 *   async syncDeleteLinks(ids: string[]): Promise<void> {
 *     await this.request('/links/delete-bulk', { method: 'POST', body: JSON.stringify({ ids }) });
 *   }
 *
 *   // POST /api/links/mark-used -> UPDATE last_used_at, use_count = use_count + 1 + INSERT history_batches
 *   async syncMarkLinksUsed(linkIds: string[], usedAt: string, batch?: HistoryBatch): Promise<void> {
 *     await this.request('/links/mark-used', {
 *       method: 'POST',
 *       body: JSON.stringify({ link_ids: linkIds, used_at: usedAt, batch }),
 *     });
 *   }
 *
 *   // POST /api/links/reset-usage -> UPDATE offer_links SET last_used_at = NULL WHERE id IN (...)
 *   async syncResetLinksUsage(linkIds: string[]): Promise<void> {
 *     await this.request('/links/reset-usage', {
 *       method: 'POST',
 *       body: JSON.stringify({ link_ids: linkIds }),
 *     });
 *   }
 *
 *   // DELETE /api/history/:id
 *   async syncDeleteHistory(batchId: string): Promise<void> {
 *     await this.request(`/history/${encodeURIComponent(batchId)}`, { method: 'DELETE' });
 *   }
 *
 *   // POST /api/backup/import?mode=replace|merge
 *   async syncImportBackup(db: DatabaseSchema, mode: ImportMode): Promise<DatabaseSchema> {
 *     const res = await this.request<unknown>(`/backup/import?mode=${mode}`, {
 *       method: 'POST',
 *       body: JSON.stringify(db),
 *     });
 *     return sanitizeDatabase(res);
 *   }
 * }
 */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Valida e sanitiza um objeto JSON (vindo do localStorage, de um backup .JSON ou da API D1).
 * Garante integridade referencial básica e descarta registros corrompidos.
 */
export function sanitizeDatabase(raw: unknown): DatabaseSchema {
  if (!isRecord(raw)) {
    throw new Error('Arquivo JSON inválido: estrutura raiz deve ser um objeto.');
  }
  if (!Array.isArray(raw.niches) || !Array.isArray(raw.subcategories) || !Array.isArray(raw.links)) {
    throw new Error(
      'Formato de backup incompatível: esperado "niches", "subcategories" e "links".'
    );
  }

  const nowIso = new Date().toISOString();
  const niches: Niche[] = [];
  const nicheIds = new Set<string>();

  for (const item of raw.niches) {
    if (!isRecord(item) || typeof item.id !== 'string' || typeof item.name !== 'string') continue;
    const name = item.name.trim();
    if (!name || nicheIds.has(item.id)) continue;
    nicheIds.add(item.id);
    niches.push({
      id: item.id,
      name,
      created_at: typeof item.created_at === 'string' ? item.created_at : nowIso,
      updated_at: typeof item.updated_at === 'string' ? item.updated_at : nowIso,
    });
  }

  const subcategories: Subcategory[] = [];
  const subMap = new Map<string, Subcategory>();

  for (const item of raw.subcategories) {
    if (
      !isRecord(item) ||
      typeof item.id !== 'string' ||
      typeof item.niche_id !== 'string' ||
      typeof item.name !== 'string'
    ) {
      continue;
    }
    const name = item.name.trim();
    if (!name || !nicheIds.has(item.niche_id) || subMap.has(item.id)) continue;
    const sub: Subcategory = {
      id: item.id,
      niche_id: item.niche_id,
      name,
      color_index: typeof item.color_index === 'number' ? item.color_index : subcategories.length,
      is_active: typeof item.is_active === 'boolean' ? item.is_active : true,
      created_at: typeof item.created_at === 'string' ? item.created_at : nowIso,
      updated_at: typeof item.updated_at === 'string' ? item.updated_at : nowIso,
    };
    subMap.set(sub.id, sub);
    subcategories.push(sub);
  }

  const links: OfferLink[] = [];
  const seenLinkIds = new Set<string>();
  const seenSubCanonical = new Set<string>();

  for (const item of raw.links) {
    if (
      !isRecord(item) ||
      typeof item.id !== 'string' ||
      typeof item.subcategory_id !== 'string' ||
      typeof item.url !== 'string'
    ) {
      continue;
    }
    const parentSub = subMap.get(item.subcategory_id);
    if (!parentSub || seenLinkIds.has(item.id)) continue;

    const normalized = normalizeAndValidateUrl(item.url);
    if (!normalized) continue;

    const dedupeKey = `${parentSub.id}::${normalized.canonicalUrl}`;
    if (seenSubCanonical.has(dedupeKey)) continue;

    seenLinkIds.add(item.id);
    seenSubCanonical.add(dedupeKey);

    const lastUsed =
      typeof item.last_used_at === 'string' && !Number.isNaN(Date.parse(item.last_used_at))
        ? item.last_used_at
        : null;

    links.push({
      id: item.id,
      niche_id: parentSub.niche_id,
      subcategory_id: parentSub.id,
      url: normalized.url,
      canonical_url: normalized.canonicalUrl,
      note: typeof item.note === 'string' && item.note.trim() ? item.note.trim() : undefined,
      is_active: typeof item.is_active === 'boolean' ? item.is_active : true,
      last_used_at: lastUsed,
      use_count:
        typeof item.use_count === 'number' && item.use_count >= 0
          ? Math.floor(item.use_count)
          : lastUsed
            ? 1
            : 0,
      created_at: typeof item.created_at === 'string' ? item.created_at : nowIso,
      updated_at: typeof item.updated_at === 'string' ? item.updated_at : nowIso,
    });
  }

  const history: HistoryBatch[] = [];
  if (Array.isArray(raw.history)) {
    for (const item of raw.history) {
      if (
        !isRecord(item) ||
        typeof item.id !== 'string' ||
        typeof item.niche_name !== 'string' ||
        typeof item.confirmed_at !== 'string' ||
        !Array.isArray(item.items)
      ) {
        continue;
      }
      const cooldown: CooldownDays =
        item.cooldown_days === 20 || item.cooldown_days === 30 ? item.cooldown_days : 10;

      const batchItems: HistoryBatchItem[] = item.items
        .filter(
          (entry): entry is Record<string, unknown> =>
            isRecord(entry) && typeof entry.url === 'string'
        )
        .map((entry) => ({
          link_id: typeof entry.link_id === 'string' ? entry.link_id : '',
          url: String(entry.url),
          subcategory_id: typeof entry.subcategory_id === 'string' ? entry.subcategory_id : '',
          subcategory_name:
            typeof entry.subcategory_name === 'string' ? entry.subcategory_name : 'Geral',
          was_reused: Boolean(entry.was_reused),
        }));

      if (batchItems.length === 0) continue;

      history.push({
        id: item.id,
        niche_id: typeof item.niche_id === 'string' ? item.niche_id : '',
        niche_name: item.niche_name,
        cooldown_days: cooldown,
        confirmed_at: item.confirmed_at,
        items: batchItems,
      });
    }
  }

  history.sort((a, b) => Date.parse(b.confirmed_at) - Date.parse(a.confirmed_at));

  return {
    schema_version: CURRENT_SCHEMA_VERSION,
    exported_at: typeof raw.exported_at === 'string' ? raw.exported_at : undefined,
    updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : nowIso,
    niches,
    subcategories,
    links,
    history: history.slice(0, MAX_HISTORY_BATCHES),
  };
}

/**
 * Mescla um backup importado ao banco atual sem duplicar nichos, subcategorias,
 * links (por subcategoria + URL canônica) nem registros de histórico.
 */
function mergeDatabases(current: DatabaseSchema, incoming: DatabaseSchema): DatabaseSchema {
  const nowIso = new Date().toISOString();
  const niches = [...current.niches];
  const nicheIdMap = new Map<string, string>();
  const nicheByLowerName = new Map(niches.map((n) => [n.name.toLowerCase(), n]));

  for (const incNiche of incoming.niches) {
    const existingById = niches.find((n) => n.id === incNiche.id);
    const existingByName = nicheByLowerName.get(incNiche.name.toLowerCase());
    const match = existingById ?? existingByName;
    if (match) {
      nicheIdMap.set(incNiche.id, match.id);
    } else {
      niches.push(incNiche);
      nicheIdMap.set(incNiche.id, incNiche.id);
      nicheByLowerName.set(incNiche.name.toLowerCase(), incNiche);
    }
  }

  const subcategories = [...current.subcategories];
  const subIdMap = new Map<string, string>();

  for (const incSub of incoming.subcategories) {
    const targetNicheId = nicheIdMap.get(incSub.niche_id);
    if (!targetNicheId) continue;

    const match = subcategories.find(
      (s) =>
        s.niche_id === targetNicheId &&
        (s.id === incSub.id || s.name.toLowerCase() === incSub.name.toLowerCase())
    );
    if (match) {
      subIdMap.set(incSub.id, match.id);
    } else {
      const nextId = subcategories.some((s) => s.id === incSub.id) ? createId('sub') : incSub.id;
      subcategories.push({ ...incSub, id: nextId, niche_id: targetNicheId });
      subIdMap.set(incSub.id, nextId);
    }
  }

  const links = [...current.links];
  const linkIndexByKey = new Map<string, number>();
  const linkIds = new Set<string>();
  links.forEach((l, idx) => {
    linkIndexByKey.set(`${l.subcategory_id}::${l.canonical_url}`, idx);
    linkIds.add(l.id);
  });

  for (const incLink of incoming.links) {
    const targetSubId = subIdMap.get(incLink.subcategory_id);
    const targetSub = subcategories.find((s) => s.id === targetSubId);
    if (!targetSub) continue;

    const key = `${targetSub.id}::${incLink.canonical_url}`;
    const existingIdx = linkIndexByKey.get(key);
    if (existingIdx !== undefined) {
      // Mantém a data de último uso mais recente entre os dois dispositivos
      const existing = links[existingIdx];
      const incTs = incLink.last_used_at ? Date.parse(incLink.last_used_at) : 0;
      const curTs = existing.last_used_at ? Date.parse(existing.last_used_at) : 0;
      if (incTs > curTs) {
        links[existingIdx] = {
          ...existing,
          last_used_at: incLink.last_used_at,
          use_count: Math.max(existing.use_count, incLink.use_count),
          updated_at: nowIso,
        };
      }
      continue;
    }

    const nextId = linkIds.has(incLink.id) ? createId('lnk') : incLink.id;
    linkIds.add(nextId);
    linkIndexByKey.set(key, links.length);
    links.push({
      ...incLink,
      id: nextId,
      niche_id: targetSub.niche_id,
      subcategory_id: targetSub.id,
    });
  }

  const historyMap = new Map<string, HistoryBatch>();
  for (const batch of [...current.history, ...incoming.history]) {
    if (!historyMap.has(batch.id)) {
      historyMap.set(batch.id, batch);
    }
  }
  const history = Array.from(historyMap.values())
    .sort((a, b) => Date.parse(b.confirmed_at) - Date.parse(a.confirmed_at))
    .slice(0, MAX_HISTORY_BATCHES);

  return {
    schema_version: CURRENT_SCHEMA_VERSION,
    updated_at: nowIso,
    niches,
    subcategories,
    links,
    history,
  };
}

/* ============================================================================
 * Adaptador do ssite: guarda tudo no banco do ssite (tabela afiliado_data),
 * para os dados aparecerem iguais no computador e no celular.
 * - O login é o mesmo do painel (telefone/usuário + senha), pedido uma vez por aparelho.
 * - Cada gravação manda a versão em que se baseou; se outro aparelho salvou antes,
 *   o servidor recusa (409) e a tela recarrega com os dados mais novos.
 * - Mantém uma cópia no navegador (só como reserva; a verdade fica no servidor).
 * ========================================================================== */
export class AuthRequiredError extends Error {
  constructor() {
    super('Entre com o seu login para ver seus links.');
    this.name = 'AuthRequiredError';
  }
}
export class ConflictError extends Error {
  constructor() {
    super('Outro aparelho salvou mudanças antes. A tela foi atualizada — refaça a última ação.');
    this.name = 'ConflictError';
  }
}

type RemoteListener = (db: DatabaseSchema) => void;

class SsiteCloudAdapter implements IStorageAdapter {
  public readonly driver: StorageDriver = 'cloudflare-d1';
  private version = 0;
  private chain: Promise<void> = Promise.resolve();
  private listeners = new Set<RemoteListener>();
  private readonly url: string;

  constructor() {
    const ss = (window as unknown as { __SS?: { slug?: string } }).__SS;
    this.url = `/api/afiliado/${encodeURIComponent(ss?.slug || 'afiliado')}/data`;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') void this.refresh();
    });
    window.addEventListener('online', () => void this.refresh());
  }

  onRemoteChange(fn: RemoteListener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private async fetchRemote(): Promise<{ version: number; data: string | null }> {
    let res: Response;
    try {
      res = await fetch(this.url, { credentials: 'same-origin', cache: 'no-store' });
    } catch {
      throw new Error('Sem internet. Conecte-se para ver e salvar seus links.');
    }
    if (res.status === 401 || res.status === 403) throw new AuthRequiredError();
    if (!res.ok) throw new Error(`Não foi possível carregar (erro ${res.status}).`);
    return res.json();
  }

  // A cópia de reserva da nuvem fica numa chave PRÓPRIA: os dados antigos deste navegador
  // (STORAGE_KEY) nunca são apagados nem sobrescritos.
  private keepLocalCopy(text: string) {
    try { window.localStorage.setItem(CLOUD_CACHE_KEY, text); } catch { /* sem espaço: tudo bem, é só reserva */ }
  }

  /** Dados que este navegador tinha antes da nuvem (só se ainda não foram juntados à conta). */
  private pendingLocal(): DatabaseSchema | null {
    try {
      if (window.localStorage.getItem(MERGED_FLAG_KEY)) return null;
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const db = sanitizeDatabase(JSON.parse(raw));
      if (!db.links.length && !db.history.length) return null; // só o exemplo inicial, nada a juntar
      // cópia de segurança permanente, por garantia
      if (!window.localStorage.getItem(BACKUP_KEY)) window.localStorage.setItem(BACKUP_KEY, raw);
      return db;
    } catch {
      return null;
    }
  }
  private markMerged() {
    try { window.localStorage.setItem(MERGED_FLAG_KEY, new Date().toISOString()); } catch { /* ignora */ }
  }

  async loadAll(): Promise<DatabaseSchema> {
    const remote = await this.fetchRemote();
    const local = this.pendingLocal();
    this.version = remote.version;
    if (remote.data) {
      const cloud = sanitizeDatabase(JSON.parse(remote.data));
      if (!local) {
        this.keepLocalCopy(remote.data);
        return cloud;
      }
      // Este aparelho tinha links guardados antes: JUNTA com os da conta (não apaga nada)
      const merged = mergeDatabases(cloud, local);
      await this.saveAll(merged);
      this.markMerged();
      return merged;
    }
    // Conta ainda vazia: leva para o servidor o que este navegador tinha (ou o exemplo inicial)
    const start = local ?? createSeedDatabase();
    await this.saveAll(start);
    if (local) this.markMerged();
    return start;
  }

  async refresh(): Promise<void> {
    try {
      await this.chain;
      const remote = await this.fetchRemote();
      if (remote.data && remote.version > this.version) {
        this.version = remote.version;
        this.keepLocalCopy(remote.data);
        const db = sanitizeDatabase(JSON.parse(remote.data));
        this.listeners.forEach((fn) => fn(db));
      }
    } catch {
      /* sem internet ou sessão: tenta de novo na próxima vez */
    }
  }

  saveAll(db: DatabaseSchema): Promise<void> {
    const text = JSON.stringify(db);
    const run = async () => {
      let res: Response;
      try {
        res = await fetch(this.url, {
          method: 'PUT',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-Base-Version': String(this.version) },
          body: text,
        });
      } catch {
        throw new Error('Sem internet: a mudança não foi salva. Tente de novo.');
      }
      if (res.status === 401 || res.status === 403) throw new AuthRequiredError();
      if (res.status === 409) {
        void this.refresh();
        throw new ConflictError();
      }
      const out = (await res.json().catch(() => ({}))) as { version?: number; erro?: string };
      if (!res.ok) throw new Error(out.erro || `Não foi possível salvar (erro ${res.status}).`);
      this.version = out.version ?? this.version + 1;
      this.keepLocalCopy(text);
    };
    const p = this.chain.then(run, run);
    this.chain = p.catch(() => undefined);
    return p;
  }
}

function createDefaultAdapter(): IStorageAdapter {
  return ACTIVE_STORAGE_DRIVER === 'cloudflare-d1' ? new SsiteCloudAdapter() : new LocalStorageAdapter();
}

/**
 * Fachada principal de serviço de dados utilizada pela aplicação.
 * Mantém o estado imutável e persiste via `IStorageAdapter`.
 */
export class StorageService {
  private readonly adapter: IStorageAdapter;

  constructor(adapter: IStorageAdapter = createDefaultAdapter()) {
    this.adapter = adapter;
  }

  get driver(): StorageDriver {
    return this.adapter.driver;
  }

  // O adaptador do ssite grava o conjunto inteiro (com controle de versão), então as
  // operações granulares (remoteOp) não são usadas.
  private async persist(next: DatabaseSchema, _remoteOp?: () => Promise<void>): Promise<DatabaseSchema> {
    void _remoteOp;
    await this.adapter.saveAll(next);
    return next;
  }

  /** Avisa quando outro aparelho salvou dados mais novos. */
  onRemoteChange(fn: (db: DatabaseSchema) => void): () => void {
    const a = this.adapter as unknown as { onRemoteChange?: (f: (db: DatabaseSchema) => void) => () => void };
    return a.onRemoteChange ? a.onRemoteChange(fn) : () => undefined;
  }

  async load(): Promise<DatabaseSchema> {
    return this.adapter.loadAll();
  }

  async resetToSeed(): Promise<DatabaseSchema> {
    const seeded = createSeedDatabase();
    await this.adapter.saveAll(seeded);
    return seeded;
  }

  // ---- Tema (preferência visual local) ------------------------------------
  getTheme(): ThemeMode {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  }

  setTheme(theme: ThemeMode): void {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignora erro de storage em modo restrito
    }
  }

  // ---- Nichos -------------------------------------------------------------
  async createNiche(
    db: DatabaseSchema,
    name: string,
    initialSubcategories: string[] = []
  ): Promise<{ db: DatabaseSchema; niche: Niche }> {
    const cleanName = name.trim();
    if (!cleanName) throw new Error('Informe um nome para o nicho.');

    const exists = db.niches.some((n) => n.name.toLowerCase() === cleanName.toLowerCase());
    if (exists) throw new Error(`Já existe um nicho chamado "${cleanName}".`);

    const nowIso = new Date().toISOString();
    const niche: Niche = {
      id: createId('niche'),
      name: cleanName,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const seenSubs = new Set<string>();
    const newSubs: Subcategory[] = [];
    for (const rawSub of initialSubcategories) {
      const subName = rawSub.trim();
      if (!subName || seenSubs.has(subName.toLowerCase())) continue;
      seenSubs.add(subName.toLowerCase());
      newSubs.push({
        id: createId('sub'),
        niche_id: niche.id,
        name: subName,
        color_index: newSubs.length,
        is_active: true,
        created_at: nowIso,
        updated_at: nowIso,
      });
    }

    const next: DatabaseSchema = {
      ...db,
      updated_at: nowIso,
      niches: [...db.niches, niche],
      subcategories: [...db.subcategories, ...newSubs],
    };

    await this.persist(next, async () => {
      await this.adapter.syncCreateNiche?.(niche);
      for (const sub of newSubs) {
        await this.adapter.syncCreateSubcategory?.(sub);
      }
    });

    return { db: next, niche };
  }

  async renameNiche(db: DatabaseSchema, nicheId: string, name: string): Promise<DatabaseSchema> {
    const cleanName = name.trim();
    if (!cleanName) throw new Error('Informe um nome para o nicho.');

    const duplicate = db.niches.some(
      (n) => n.id !== nicheId && n.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) throw new Error(`Já existe outro nicho chamado "${cleanName}".`);

    const nowIso = new Date().toISOString();
    const next: DatabaseSchema = {
      ...db,
      updated_at: nowIso,
      niches: db.niches.map((n) =>
        n.id === nicheId ? { ...n, name: cleanName, updated_at: nowIso } : n
      ),
    };

    return this.persist(next, () =>
      this.adapter.syncUpdateNiche?.(nicheId, { name: cleanName, updated_at: nowIso }) ??
      Promise.resolve()
    );
  }

  async deleteNiche(db: DatabaseSchema, nicheId: string): Promise<DatabaseSchema> {
    const nowIso = new Date().toISOString();
    const next: DatabaseSchema = {
      ...db,
      updated_at: nowIso,
      niches: db.niches.filter((n) => n.id !== nicheId),
      subcategories: db.subcategories.filter((s) => s.niche_id !== nicheId),
      links: db.links.filter((l) => l.niche_id !== nicheId),
    };

    return this.persist(
      next,
      () => this.adapter.syncDeleteNiche?.(nicheId) ?? Promise.resolve()
    );
  }

  // ---- Subcategorias ------------------------------------------------------
  async createSubcategory(
    db: DatabaseSchema,
    nicheId: string,
    name: string
  ): Promise<{ db: DatabaseSchema; subcategory: Subcategory }> {
    const cleanName = name.trim();
    if (!cleanName) throw new Error('Informe um nome para a subcategoria.');

    const existingInNiche = db.subcategories.filter((s) => s.niche_id === nicheId);
    if (existingInNiche.some((s) => s.name.toLowerCase() === cleanName.toLowerCase())) {
      throw new Error(`A subcategoria "${cleanName}" já existe neste nicho.`);
    }

    const nowIso = new Date().toISOString();
    const subcategory: Subcategory = {
      id: createId('sub'),
      niche_id: nicheId,
      name: cleanName,
      color_index: existingInNiche.length,
      is_active: true,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const next: DatabaseSchema = {
      ...db,
      updated_at: nowIso,
      subcategories: [...db.subcategories, subcategory],
    };

    await this.persist(
      next,
      () => this.adapter.syncCreateSubcategory?.(subcategory) ?? Promise.resolve()
    );

    return { db: next, subcategory };
  }

  async updateSubcategory(
    db: DatabaseSchema,
    subcategoryId: string,
    patch: { name?: string; is_active?: boolean }
  ): Promise<DatabaseSchema> {
    const current = db.subcategories.find((s) => s.id === subcategoryId);
    if (!current) return db;

    const nextName = patch.name !== undefined ? patch.name.trim() : current.name;
    if (!nextName) throw new Error('Informe um nome para a subcategoria.');

    if (
      patch.name !== undefined &&
      db.subcategories.some(
        (s) =>
          s.id !== subcategoryId &&
          s.niche_id === current.niche_id &&
          s.name.toLowerCase() === nextName.toLowerCase()
      )
    ) {
      throw new Error(`Já existe uma subcategoria chamada "${nextName}" neste nicho.`);
    }

    const nowIso = new Date().toISOString();
    const updatedFields = {
      name: nextName,
      is_active: patch.is_active !== undefined ? patch.is_active : current.is_active,
      updated_at: nowIso,
    };

    const next: DatabaseSchema = {
      ...db,
      updated_at: nowIso,
      subcategories: db.subcategories.map((s) =>
        s.id === subcategoryId ? { ...s, ...updatedFields } : s
      ),
    };

    return this.persist(
      next,
      () => this.adapter.syncUpdateSubcategory?.(subcategoryId, updatedFields) ?? Promise.resolve()
    );
  }

  async deleteSubcategory(db: DatabaseSchema, subcategoryId: string): Promise<DatabaseSchema> {
    const nowIso = new Date().toISOString();
    const next: DatabaseSchema = {
      ...db,
      updated_at: nowIso,
      subcategories: db.subcategories.filter((s) => s.id !== subcategoryId),
      links: db.links.filter((l) => l.subcategory_id !== subcategoryId),
    };

    return this.persist(
      next,
      () => this.adapter.syncDeleteSubcategory?.(subcategoryId) ?? Promise.resolve()
    );
  }

  // ---- Links --------------------------------------------------------------
  async addLinksBulk(
    db: DatabaseSchema,
    subcategoryId: string,
    rawText: string,
    optionalNote?: string
  ): Promise<{ db: DatabaseSchema; result: BulkAddResult }> {
    const sub = db.subcategories.find((s) => s.id === subcategoryId);
    if (!sub) throw new Error('Subcategoria não encontrada.');

    const preview = analyzeBulkLinks(rawText, sub.id, sub.niche_id, db.links, db.subcategories);
    const nowIso = new Date().toISOString();
    const cleanNote = optionalNote?.trim() || undefined;

    const added: OfferLink[] = preview.validNew.map((entry) => ({
      id: createId('lnk'),
      niche_id: sub.niche_id,
      subcategory_id: sub.id,
      url: entry.url,
      canonical_url: entry.canonicalUrl,
      note: cleanNote,
      is_active: true,
      last_used_at: null,
      use_count: 0,
      created_at: nowIso,
      updated_at: nowIso,
    }));

    const result: BulkAddResult = {
      added,
      duplicatesExisting: preview.duplicatesExisting,
      duplicatesInBatch: preview.duplicatesInBatch,
      invalidLines: preview.invalidLines,
      crossSubcategoryWarnings: preview.validNew
        .filter((item) => Boolean(item.existsInOtherSubcategory))
        .map((item) => ({
          url: item.url,
          subcategoryName: item.existsInOtherSubcategory!,
        })),
    };

    if (added.length === 0) {
      return { db, result };
    }

    const next: DatabaseSchema = {
      ...db,
      updated_at: nowIso,
      links: [...added, ...db.links],
    };

    await this.persist(next, () => this.adapter.syncAddLinksBulk?.(added) ?? Promise.resolve());
    return { db: next, result };
  }

  async restoreLinks(db: DatabaseSchema, linksToRestore: OfferLink[]): Promise<DatabaseSchema> {
    if (linksToRestore.length === 0) return db;
    const validSubs = new Set(db.subcategories.map((s) => s.id));
    const existingKeys = new Set(db.links.map((l) => `${l.subcategory_id}::${l.canonical_url}`));
    const existingIds = new Set(db.links.map((l) => l.id));

    const toInsert = linksToRestore.filter(
      (l) =>
        validSubs.has(l.subcategory_id) &&
        !existingIds.has(l.id) &&
        !existingKeys.has(`${l.subcategory_id}::${l.canonical_url}`)
    );
    if (toInsert.length === 0) return db;

    const nowIso = new Date().toISOString();
    const next: DatabaseSchema = {
      ...db,
      updated_at: nowIso,
      links: [...toInsert, ...db.links],
    };

    return this.persist(next, () => this.adapter.syncAddLinksBulk?.(toInsert) ?? Promise.resolve());
  }

  async updateLink(
    db: DatabaseSchema,
    linkId: string,
    patch: {
      url?: string;
      note?: string;
      subcategory_id?: string;
      is_active?: boolean;
      resetUsage?: boolean;
    }
  ): Promise<DatabaseSchema> {
    const current = db.links.find((l) => l.id === linkId);
    if (!current) throw new Error('Link não encontrado.');

    const targetSubId = patch.subcategory_id ?? current.subcategory_id;
    const targetSub = db.subcategories.find((s) => s.id === targetSubId);
    if (!targetSub) throw new Error('Subcategoria de destino inválida.');

    let nextUrl = current.url;
    let nextCanonical = current.canonical_url;

    if (patch.url !== undefined) {
      const normalized = normalizeAndValidateUrl(patch.url);
      if (!normalized) {
        throw new Error('Informe uma URL válida (ex.: https://loja.com.br/produto).');
      }
      nextUrl = normalized.url;
      nextCanonical = normalized.canonicalUrl;
    }

    const isDuplicate = db.links.some(
      (l) =>
        l.id !== linkId &&
        l.subcategory_id === targetSub.id &&
        l.canonical_url === nextCanonical
    );
    if (isDuplicate) {
      throw new Error(`Este link já está cadastrado em "${targetSub.name}".`);
    }

    const nowIso = new Date().toISOString();
    const updated: OfferLink = {
      ...current,
      niche_id: targetSub.niche_id,
      subcategory_id: targetSub.id,
      url: nextUrl,
      canonical_url: nextCanonical,
      note: patch.note !== undefined ? patch.note.trim() || undefined : current.note,
      is_active: patch.is_active !== undefined ? patch.is_active : current.is_active,
      last_used_at: patch.resetUsage ? null : current.last_used_at,
      updated_at: nowIso,
    };

    const next: DatabaseSchema = {
      ...db,
      updated_at: nowIso,
      links: db.links.map((l) => (l.id === linkId ? updated : l)),
    };

    return this.persist(
      next,
      () => this.adapter.syncUpdateLink?.(linkId, updated) ?? Promise.resolve()
    );
  }

  async deleteLinks(db: DatabaseSchema, linkIds: string[]): Promise<DatabaseSchema> {
    if (linkIds.length === 0) return db;
    const idSet = new Set(linkIds);
    const nowIso = new Date().toISOString();
    const next: DatabaseSchema = {
      ...db,
      updated_at: nowIso,
      links: db.links.filter((l) => !idSet.has(l.id)),
    };

    return this.persist(
      next,
      () => this.adapter.syncDeleteLinks?.(linkIds) ?? Promise.resolve()
    );
  }

  async markLinksAsUsed(
    db: DatabaseSchema,
    linkIds: string[],
    historyMeta?: {
      nicheId: string;
      nicheName: string;
      cooldownDays: CooldownDays;
      items: HistoryBatchItem[];
    }
  ): Promise<{ db: DatabaseSchema; usedAt: string }> {
    const idSet = new Set(linkIds);
    const usedAt = new Date().toISOString();

    const batch: HistoryBatch | undefined =
      historyMeta && historyMeta.items.length > 0
        ? {
            id: createId('hist'),
            niche_id: historyMeta.nicheId,
            niche_name: historyMeta.nicheName,
            cooldown_days: historyMeta.cooldownDays,
            confirmed_at: usedAt,
            items: historyMeta.items,
          }
        : undefined;

    const next: DatabaseSchema = {
      ...db,
      updated_at: usedAt,
      links: db.links.map((link) =>
        idSet.has(link.id)
          ? {
              ...link,
              last_used_at: usedAt,
              use_count: link.use_count + 1,
              updated_at: usedAt,
            }
          : link
      ),
      history: batch ? [batch, ...db.history].slice(0, MAX_HISTORY_BATCHES) : db.history,
    };

    await this.persist(
      next,
      () => this.adapter.syncMarkLinksUsed?.(linkIds, usedAt, batch) ?? Promise.resolve()
    );

    return { db: next, usedAt };
  }

  async resetLinksUsage(db: DatabaseSchema, linkIds: string[]): Promise<DatabaseSchema> {
    if (linkIds.length === 0) return db;
    const idSet = new Set(linkIds);
    const nowIso = new Date().toISOString();
    const next: DatabaseSchema = {
      ...db,
      updated_at: nowIso,
      links: db.links.map((l) =>
        idSet.has(l.id) ? { ...l, last_used_at: null, updated_at: nowIso } : l
      ),
    };

    return this.persist(
      next,
      () => this.adapter.syncResetLinksUsage?.(linkIds) ?? Promise.resolve()
    );
  }

  async deleteHistoryBatch(db: DatabaseSchema, batchId: string): Promise<DatabaseSchema> {
    const nowIso = new Date().toISOString();
    const next: DatabaseSchema = {
      ...db,
      updated_at: nowIso,
      history: db.history.filter((h) => h.id !== batchId),
    };

    return this.persist(
      next,
      () => this.adapter.syncDeleteHistory?.(batchId) ?? Promise.resolve()
    );
  }

  // ---- Backup JSON (Exportar / Importar) ----------------------------------
  exportToJson(db: DatabaseSchema): { json: string; fileName: string } {
    const now = new Date();
    const payload: DatabaseSchema = {
      ...db,
      schema_version: CURRENT_SCHEMA_VERSION,
      exported_at: now.toISOString(),
    };
    const dateStamp = now.toISOString().slice(0, 10);
    return {
      json: JSON.stringify(payload, null, 2),
      fileName: `backup-curadoria-ofertas-${dateStamp}.json`,
    };
  }

  parseBackupFile(rawText: string, fileName: string): BackupPreview {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error('O arquivo selecionado não contém um JSON válido.');
    }
    const data = sanitizeDatabase(parsed);
    return {
      fileName,
      data,
      nichesCount: data.niches.length,
      subcategoriesCount: data.subcategories.length,
      linksCount: data.links.length,
      historyCount: data.history.length,
      exportedAt: data.exported_at,
    };
  }

  async importBackup(
    current: DatabaseSchema,
    incoming: DatabaseSchema,
    mode: ImportMode
  ): Promise<DatabaseSchema> {
    const next =
      mode === 'replace'
        ? { ...incoming, updated_at: new Date().toISOString() }
        : mergeDatabases(current, incoming);

    if (this.adapter.driver === 'cloudflare-d1' && this.adapter.syncImportBackup) {
      return this.adapter.syncImportBackup(incoming, mode);
    }

    await this.adapter.saveAll(next);
    return next;
  }
}

export const storageService = new StorageService();
