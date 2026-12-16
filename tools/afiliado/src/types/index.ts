/**
 * Modelos de dados centrais do "Gerador de Listas de Ofertas & Curadoria de Links".
 *
 * Os nomes de campos de persistência (ex.: `last_used_at`, `created_at`, `is_active`,
 * `niche_id`, `subcategory_id`) seguem convenção snake_case compatível diretamente
 * com tabelas SQLite no Cloudflare D1, evitando camadas extras de mapeamento.
 */

export type ThemeMode = 'dark' | 'light';

export type ActiveTab = 'generator' | 'niches' | 'manager';

export type CooldownDays = 10 | 20 | 30;

export type StorageDriver = 'local' | 'cloudflare-d1';

export type ImportMode = 'replace' | 'merge';

export interface Niche {
  id: string;
  name: string;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
}

export interface Subcategory {
  id: string;
  niche_id: string;
  name: string;
  color_index: number; // Índice na paleta discreta de marcadores (0..7)
  is_active: boolean; // Permite pausar do sorteio sem excluir os links
  created_at: string;
  updated_at: string;
}

export interface OfferLink {
  id: string;
  niche_id: string;
  subcategory_id: string;
  url: string; // URL limpa (preserva parâmetros de afiliado e case do path)
  canonical_url: string; // Chave normalizada para detecção confiável de duplicatas
  note?: string; // Observação curta opcional (ex.: nome do produto / loja)
  is_active: boolean;
  last_used_at: string | null; // ISO 8601 ou null (nunca usado)
  use_count: number;
  created_at: string;
  updated_at: string;
}

export interface HistoryBatchItem {
  link_id: string;
  url: string;
  subcategory_id: string;
  subcategory_name: string;
  was_reused: boolean;
}

export interface HistoryBatch {
  id: string;
  niche_id: string;
  niche_name: string;
  cooldown_days: CooldownDays;
  confirmed_at: string; // ISO 8601
  items: HistoryBatchItem[];
}

export interface DatabaseSchema {
  schema_version: number;
  exported_at?: string;
  updated_at: string;
  niches: Niche[];
  subcategories: Subcategory[];
  links: OfferLink[];
  history: HistoryBatch[];
}

/** Item individual exibido na área de entrega do sorteio */
export interface GeneratedItem {
  slotId: string; // Identificador estável da linha na UI
  linkId: string;
  url: string;
  canonicalUrl: string;
  note?: string;
  subcategoryId: string;
  subcategoryName: string;
  colorIndex: number;
  previousLastUsedAt: string | null;
  isReused: boolean; // true quando entrou pelo Fallback Seguro (dentro do ciclo de bloqueio)
  isNeverUsed: boolean;
  isConfirmed: boolean; // true após clicar em "Confirmar e Marcar como Usados"
  swappedAt?: number; // timestamp para micro-destaque visual ao trocar
}

/** Resultado completo de uma execução de "Gerar Lista do Dia" */
export interface GeneratedList {
  id: string;
  nicheId: string;
  nicheName: string;
  requestedCount: number;
  cooldownDays: CooldownDays;
  generatedAt: string;
  confirmedAt: string | null;
  items: GeneratedItem[];
  skippedLinkIds: string[]; // Links substituídos neste rascunho (evita voltar imediatamente)
  totalAvailableInNiche: number;
  sequenceSignature: string; // Sequência de subcategorias para evitar padrão idêntico
}

/** Estatísticas de estoque por subcategoria */
export interface SubcategoryStats {
  subcategoryId: string;
  name: string;
  colorIndex: number;
  isActive: boolean;
  totalActive: number;
  neverUsed: number;
  eligible: number; // nunca usados + fora do ciclo de bloqueio
  inCooldown: number; // usados dentro do ciclo de bloqueio
}

/** Estatísticas agregadas de um nicho para o ciclo selecionado */
export interface NicheStats {
  nicheId: string;
  totalSubcategories: number;
  activeSubcategories: number;
  activeSubcategoriesWithLinks: number;
  totalActiveLinks: number; // Em subcategorias ativas
  totalLinksAll: number; // Inclui subcategorias pausadas e links inativos
  neverUsedLinks: number;
  eligibleLinks: number;
  inCooldownLinks: number;
  bySubcategory: SubcategoryStats[];
}

/** Pré-análise e resultado do cadastro em massa de links */
export interface BulkParsePreview {
  validNew: Array<{
    url: string;
    canonicalUrl: string;
    existsInOtherSubcategory?: string;
  }>;
  duplicatesExisting: string[]; // Já existiam nesta subcategoria
  duplicatesInBatch: string[]; // Repetidos dentro da própria colagem
  invalidLines: string[]; // Linhas não vazias que não parecem URL válida
  blankLinesIgnored: number;
}

export interface BulkAddResult {
  added: OfferLink[];
  duplicatesExisting: string[];
  duplicatesInBatch: string[];
  invalidLines: string[];
  crossSubcategoryWarnings: Array<{ url: string; subcategoryName: string }>;
}

/** Resumo retornado ao validar um arquivo .JSON antes de importar */
export interface BackupPreview {
  fileName: string;
  data: DatabaseSchema;
  nichesCount: number;
  subcategoriesCount: number;
  linksCount: number;
  historyCount: number;
  exportedAt?: string;
}

export type ToastVariant = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
}

export type SwapMode = 'replace-only' | 'mark-used' | 'delete-old';
