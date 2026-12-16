import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Database,
  ExternalLink,
  History,
  Link2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type {
  BulkAddResult,
  CooldownDays,
  HistoryBatch,
  Niche,
  OfferLink,
  StorageDriver,
  Subcategory,
} from '../types';
import { getSubcategoryDotColor } from '../utils/colors';
import {
  formatDateTimeBR,
  formatRelativeUsage,
  getRemainingCooldownDays,
  isInCooldown,
} from '../utils/date';

export type ManagerSubTab = 'links' | 'history';
type StatusFilter = 'all' | 'never' | 'eligible' | 'cooldown' | 'paused';
type SortOption = 'newest' | 'used-desc' | 'used-asc' | 'url-asc';

interface ManagerViewProps {
  niches: Niche[];
  subcategories: Subcategory[];
  links: OfferLink[];
  history: HistoryBatch[];
  cooldownDays: CooldownDays;
  storageDriver: StorageDriver;
  initialSubTab: ManagerSubTab;
  onChangeSubTab: (subTab: ManagerSubTab) => void;
  onQuickAddLinks: (
    subcategoryId: string,
    rawText: string,
    note?: string
  ) => Promise<BulkAddResult>;
  onEditLink: (link: OfferLink) => void;
  onDeleteLink: (link: OfferLink) => void;
  onDeleteLinksBulk: (linkIds: string[]) => void;
  onResetLinksUsage: (linkIds: string[]) => Promise<void>;
  onCopyLinksOnly: (urls: string[], label?: string) => Promise<boolean>;
  onDeleteHistoryBatch: (batchId: string) => void;
  onRequestResetSeed: () => void;
  onRequestResetAllUsage: () => void;
}

const PAGE_SIZE = 50;

export const ManagerView: React.FC<ManagerViewProps> = ({
  niches,
  subcategories,
  links,
  history,
  cooldownDays,
  storageDriver,
  initialSubTab,
  onChangeSubTab,
  onQuickAddLinks,
  onEditLink,
  onDeleteLink,
  onDeleteLinksBulk,
  onResetLinksUsage,
  onCopyLinksOnly,
  onDeleteHistoryBatch,
  onRequestResetSeed,
  onRequestResetAllUsage,
}) => {
  // Estado da adição rápida (1 ou 2 links avulsos)
  const [quickNicheId, setQuickNicheId] = useState(niches[0]?.id ?? '');
  const [quickSubId, setQuickSubId] = useState('');
  const [quickUrls, setQuickUrls] = useState('');
  const [quickNote, setQuickNote] = useState('');
  const [quickSaving, setQuickSaving] = useState(false);

  // Filtros da busca global
  const [search, setSearch] = useState('');
  const [filterNicheId, setFilterNicheId] = useState('all');
  const [filterSubId, setFilterSubId] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  // Histórico
  const [expandedBatchId, setExpandedBatchId] = useState<string | null>(null);
  const [copiedBatchId, setCopiedBatchId] = useState<string | null>(null);

  const nicheMap = useMemo(() => new Map(niches.map((n) => [n.id, n])), [niches]);
  const subMap = useMemo(() => new Map(subcategories.map((s) => [s.id, s])), [subcategories]);

  const quickSubs = useMemo(
    () => subcategories.filter((s) => s.niche_id === quickNicheId),
    [subcategories, quickNicheId]
  );

  // Mantém seleção válida no formulário de adição rápida
  useEffect(() => {
    if (niches.length === 0) {
      setQuickNicheId('');
      setQuickSubId('');
      return;
    }
    if (!niches.some((n) => n.id === quickNicheId)) {
      setQuickNicheId(niches[0].id);
    }
  }, [niches, quickNicheId]);

  useEffect(() => {
    if (!quickSubs.some((s) => s.id === quickSubId)) {
      setQuickSubId(quickSubs[0]?.id ?? '');
    }
  }, [quickSubs, quickSubId]);

  // Limpa IDs selecionados que não existam mais
  useEffect(() => {
    setSelectedIds((prev) => {
      if (prev.size === 0) return prev;
      const valid = new Set(links.map((l) => l.id));
      const next = new Set<string>();
      prev.forEach((id) => {
        if (valid.has(id)) next.add(id);
      });
      return next.size === prev.size ? prev : next;
    });
  }, [links]);

  const availableFilterSubs = useMemo(
    () =>
      filterNicheId === 'all'
        ? subcategories
        : subcategories.filter((s) => s.niche_id === filterNicheId),
    [subcategories, filterNicheId]
  );

  useEffect(() => {
    if (filterSubId !== 'all' && !availableFilterSubs.some((s) => s.id === filterSubId)) {
      setFilterSubId('all');
    }
  }, [availableFilterSubs, filterSubId]);

  const filteredLinks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = new Date();

    const list = links.filter((link) => {
      if (filterNicheId !== 'all' && link.niche_id !== filterNicheId) return false;
      if (filterSubId !== 'all' && link.subcategory_id !== filterSubId) return false;

      if (statusFilter === 'paused' && link.is_active) return false;
      if (statusFilter === 'never' && (!link.is_active || link.last_used_at !== null)) return false;
      if (
        statusFilter === 'eligible' &&
        (!link.is_active || isInCooldown(link.last_used_at, cooldownDays, now))
      ) {
        return false;
      }
      if (
        statusFilter === 'cooldown' &&
        (!link.is_active || !isInCooldown(link.last_used_at, cooldownDays, now))
      ) {
        return false;
      }

      if (q) {
        const subName = subMap.get(link.subcategory_id)?.name.toLowerCase() ?? '';
        const nicheName = nicheMap.get(link.niche_id)?.name.toLowerCase() ?? '';
        const matches =
          link.url.toLowerCase().includes(q) ||
          link.canonical_url.toLowerCase().includes(q) ||
          (link.note?.toLowerCase().includes(q) ?? false) ||
          subName.includes(q) ||
          nicheName.includes(q);
        if (!matches) return false;
      }

      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'url-asc') return a.url.localeCompare(b.url);
      if (sortBy === 'used-desc') {
        const ta = a.last_used_at ? Date.parse(a.last_used_at) : 0;
        const tb = b.last_used_at ? Date.parse(b.last_used_at) : 0;
        return tb - ta;
      }
      if (sortBy === 'used-asc') {
        const ta = a.last_used_at ? Date.parse(a.last_used_at) : -1;
        const tb = b.last_used_at ? Date.parse(b.last_used_at) : -1;
        return ta - tb;
      }
      // newest
      return Date.parse(b.created_at) - Date.parse(a.created_at);
    });
  }, [
    links,
    search,
    filterNicheId,
    filterSubId,
    statusFilter,
    sortBy,
    cooldownDays,
    subMap,
    nicheMap,
  ]);

  const visibleLinks = useMemo(
    () => filteredLinks.slice(0, visibleLimit),
    [filteredLinks, visibleLimit]
  );

  const allVisibleSelected =
    visibleLinks.length > 0 && visibleLinks.every((l) => selectedIds.has(l.id));

  const toggleSelectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) {
        visibleLinks.forEach((l) => next.delete(l.id));
      } else {
        visibleLinks.forEach((l) => next.add(l.id));
      }
      return next;
    });
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSubId || !quickUrls.trim() || quickSaving) return;
    setQuickSaving(true);
    try {
      const res = await onQuickAddLinks(quickSubId, quickUrls, quickNote);
      if (res.invalidLines.length > 0) {
        setQuickUrls(res.invalidLines.join('\n'));
      } else {
        setQuickUrls('');
        setQuickNote('');
      }
    } finally {
      setQuickSaving(false);
    }
  };

  const handleCopyBatch = async (batch: HistoryBatch) => {
    const ok = await onCopyLinksOnly(
      batch.items.map((i) => i.url),
      `${batch.items.length} links copiados do histórico.`
    );
    if (ok) {
      setCopiedBatchId(batch.id);
      window.setTimeout(() => setCopiedBatchId(null), 1800);
    }
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    filterNicheId !== 'all' ||
    filterSubId !== 'all' ||
    statusFilter !== 'all';

  return (
    <div className="space-y-5">
      {/* Cabeçalho + sub-abas */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
            Gerenciador &amp; Limpeza
          </h1>
          <p className="mt-0.5 text-xs sm:text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            Encontre e remova links esgotados, adicione ofertas avulsas ou consulte listas enviadas.
          </p>
        </div>

        <div
          className="inline-flex rounded-xl p-1"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => onChangeSubTab('links')}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium tabular-nums transition-colors"
            style={
              initialSubTab === 'links'
                ? {
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.14)',
                  }
                : { color: 'var(--text-secondary)' }
            }
          >
            <Link2 className="h-3.5 w-3.5" />
            Todos os links ({links.length})
          </button>
          <button
            type="button"
            onClick={() => onChangeSubTab('history')}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium tabular-nums transition-colors"
            style={
              initialSubTab === 'history'
                ? {
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.14)',
                  }
                : { color: 'var(--text-secondary)' }
            }
          >
            <History className="h-3.5 w-3.5" />
            Histórico ({history.length})
          </button>
        </div>
      </div>

      {initialSubTab === 'links' ? (
        <>
          {/* Adição rápida de 1 ou 2 links avulsos */}
          {subcategories.length > 0 && (
            <form onSubmit={handleQuickAdd} className="surface-card rounded-2xl p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Adicionar link avulso rapidamente
                </h2>
                <span className="hidden text-[11px] sm:inline" style={{ color: 'var(--text-muted)' }}>
                  Aceita 1 ou mais links (um por linha)
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
                <select
                  aria-label="Nicho para adição rápida"
                  value={quickNicheId}
                  onChange={(e) => setQuickNicheId(e.target.value)}
                  className="input-field h-10 rounded-xl px-2.5 text-xs md:col-span-2"
                >
                  {niches.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Subcategoria para adição rápida"
                  value={quickSubId}
                  onChange={(e) => setQuickSubId(e.target.value)}
                  disabled={quickSubs.length === 0}
                  className="input-field h-10 rounded-xl px-2.5 text-xs md:col-span-3"
                >
                  {quickSubs.length === 0 ? (
                    <option value="">Sem subcategorias</option>
                  ) : (
                    quickSubs.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))
                  )}
                </select>

                <textarea
                  rows={1}
                  aria-label="URL ou URLs para adicionar"
                  value={quickUrls}
                  onChange={(e) => setQuickUrls(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !quickUrls.includes('\n')) {
                      e.preventDefault();
                      void handleQuickAdd(e);
                    }
                  }}
                  placeholder="https://... (Shift+Enter para 2º link)"
                  className="input-field min-h-10 resize-y rounded-xl px-3 py-2.5 font-mono text-xs md:col-span-4"
                />

                <input
                  type="text"
                  aria-label="Nota opcional"
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  placeholder="Nota (opcional)"
                  maxLength={80}
                  className="input-field h-10 rounded-xl px-3 text-xs md:col-span-2"
                />

                <button
                  type="submit"
                  disabled={!quickSubId || !quickUrls.trim() || quickSaving}
                  className="btn-primary inline-flex h-10 items-center justify-center gap-1 rounded-xl px-3 text-xs md:col-span-1"
                  title="Adicionar link"
                  aria-label="Adicionar link"
                >
                  <Plus className="h-4 w-4" />
                  <span className="md:hidden">Adicionar</span>
                </button>
              </div>
            </form>
          )}

          {/* Busca, filtros e tabela */}
          <div className="surface-card overflow-hidden rounded-2xl">
            <div
              className="space-y-3 border-b p-4"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-12">
                <div className="relative lg:col-span-5">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)' }}
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setVisibleLimit(PAGE_SIZE);
                    }}
                    placeholder="Buscar por URL, loja, código ou nota..."
                    aria-label="Buscar links"
                    className="input-field h-9.5 w-full rounded-xl pr-8 pl-9 text-xs"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      className="btn-ghost absolute top-1/2 right-1.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md"
                      aria-label="Limpar busca"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:col-span-7">
                  <select
                    aria-label="Filtrar por nicho"
                    value={filterNicheId}
                    onChange={(e) => {
                      setFilterNicheId(e.target.value);
                      setVisibleLimit(PAGE_SIZE);
                    }}
                    className="input-field h-9.5 rounded-xl px-2.5 text-xs"
                  >
                    <option value="all">Todos os nichos</option>
                    {niches.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.name}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filtrar por subcategoria"
                    value={filterSubId}
                    onChange={(e) => {
                      setFilterSubId(e.target.value);
                      setVisibleLimit(PAGE_SIZE);
                    }}
                    className="input-field h-9.5 rounded-xl px-2.5 text-xs"
                  >
                    <option value="all">Todas subcat.</option>
                    {availableFilterSubs.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filtrar por status"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value as StatusFilter);
                      setVisibleLimit(PAGE_SIZE);
                    }}
                    className="input-field h-9.5 rounded-xl px-2.5 text-xs"
                  >
                    <option value="all">Todos status</option>
                    <option value="never">Inéditos</option>
                    <option value="eligible">Livres ({cooldownDays}d)</option>
                    <option value="cooldown">Em bloqueio</option>
                    <option value="paused">Pausados</option>
                  </select>

                  <select
                    aria-label="Ordenar links"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="input-field h-9.5 rounded-xl px-2.5 text-xs"
                  >
                    <option value="newest">Mais recentes</option>
                    <option value="used-desc">Usados por último</option>
                    <option value="used-asc">Mais antigos / inéditos</option>
                    <option value="url-asc">URL (A–Z)</option>
                  </select>
                </div>
              </div>

              {/* Barra de contagem / ações em lote */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                {selectedIds.size > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold tabular-nums" style={{ color: 'var(--accent-text)' }}>
                      {selectedIds.size}{' '}
                      {selectedIds.size === 1 ? 'selecionado' : 'selecionados'}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await onResetLinksUsage(Array.from(selectedIds));
                        setSelectedIds(new Set());
                      }}
                      className="btn-secondary inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[11px]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Liberar bloqueio
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteLinksBulk(Array.from(selectedIds));
                      }}
                      className="inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: 'var(--danger-soft)',
                        border: '1px solid var(--danger-border)',
                        color: 'var(--danger-text)',
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                      Excluir selecionados
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIds(new Set())}
                      className="btn-ghost h-7 rounded-lg px-2 text-[11px]"
                    >
                      Limpar
                    </button>
                  </div>
                ) : (
                  <span className="text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    Exibindo {visibleLinks.length} de {filteredLinks.length}{' '}
                    {filteredLinks.length === 1 ? 'link' : 'links'}
                  </span>
                )}

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setFilterNicheId('all');
                      setFilterSubId('all');
                      setStatusFilter('all');
                    }}
                    className="text-[11px] font-medium hover:underline"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    Limpar filtros
                  </button>
                )}
              </div>
            </div>

            {filteredLinks.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm font-medium">Nenhum link encontrado</p>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {hasActiveFilters
                    ? 'Tente ajustar o termo de busca ou remover os filtros aplicados.'
                    : 'Use a barra acima ou a aba Nichos & Links para cadastrar ofertas.'}
                </p>
              </div>
            ) : (
              <>
                {/* Cabeçalho da tabela (desktop) */}
                <div
                  className="hidden grid-cols-12 items-center gap-3 border-b px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider md:grid"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <div className="col-span-5 flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAllVisible}
                      aria-label="Selecionar todos os links visíveis"
                      className="h-3.5 w-3.5 accent-emerald-500"
                    />
                    <span>Link</span>
                  </div>
                  <div className="col-span-3">Nicho / Subcategoria</div>
                  <div className="col-span-2">Status ({cooldownDays}d)</div>
                  <div className="col-span-2 text-right">Ações</div>
                </div>

                <ul className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {visibleLinks.map((link) => {
                    const sub = subMap.get(link.subcategory_id);
                    const niche = nicheMap.get(link.niche_id);
                    const blocked = link.is_active && isInCooldown(link.last_used_at, cooldownDays);
                    const remaining = blocked
                      ? getRemainingCooldownDays(link.last_used_at, cooldownDays)
                      : 0;
                    const isChecked = selectedIds.has(link.id);

                    return (
                      <li
                        key={link.id}
                        className="row-hover grid grid-cols-1 items-center gap-2 px-4 py-2.5 text-xs md:grid-cols-12 md:gap-3"
                        style={{
                          backgroundColor: isChecked ? 'var(--accent-soft)' : undefined,
                          borderColor: 'var(--border-subtle)',
                          opacity: link.is_active ? 1 : 0.6,
                        }}
                      >
                        <div className="flex min-w-0 items-center gap-2.5 md:col-span-5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectOne(link.id)}
                            aria-label={`Selecionar ${link.url}`}
                            className="h-3.5 w-3.5 shrink-0 accent-emerald-500"
                          />
                          <div className="min-w-0 flex-1">
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={link.url}
                              className="block truncate font-mono text-[11.5px] hover:underline"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {link.url}
                            </a>
                            {link.note && (
                              <span
                                className="block truncate text-[11px]"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                {link.note}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex min-w-0 items-center gap-1.5 pl-6 md:col-span-3 md:pl-0">
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: getSubcategoryDotColor(sub?.color_index ?? 0),
                            }}
                          />
                          <span className="truncate text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            {sub?.name ?? '—'}
                            <span style={{ color: 'var(--text-muted)' }}>
                              {' '}
                              · {niche?.name ?? '—'}
                            </span>
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pl-6 md:col-span-2 md:pl-0">
                          <span
                            className="inline-flex items-center rounded-md px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap tabular-nums"
                            title={
                              link.last_used_at
                                ? `Último uso: ${formatDateTimeBR(link.last_used_at)} (${link.use_count}x)`
                                : 'Nunca utilizado'
                            }
                            style={
                              !link.is_active
                                ? {
                                    backgroundColor: 'var(--bg-elevated)',
                                    color: 'var(--text-muted)',
                                  }
                                : blocked
                                  ? {
                                      backgroundColor: 'var(--warn-soft)',
                                      color: 'var(--warn-text)',
                                    }
                                  : {
                                      backgroundColor: 'var(--accent-soft)',
                                      color: 'var(--accent-text)',
                                    }
                            }
                          >
                            {!link.is_active
                              ? 'Pausado'
                              : blocked
                                ? `Bloqueado · ${remaining}d`
                                : link.last_used_at
                                  ? `Livre · ${formatRelativeUsage(link.last_used_at, true)}`
                                  : 'Inédito'}
                          </span>

                          {/* Ações no mobile */}
                          <div className="flex items-center gap-0.5 md:hidden">
                            {link.last_used_at && (
                              <button
                                type="button"
                                onClick={() => void onResetLinksUsage([link.id])}
                                className="btn-ghost flex h-7 w-7 items-center justify-center rounded-md"
                                title="Liberar bloqueio"
                                aria-label="Liberar bloqueio"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onEditLink(link)}
                              className="btn-ghost flex h-7 w-7 items-center justify-center rounded-md"
                              title="Editar"
                              aria-label="Editar link"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteLink(link)}
                              className="btn-ghost flex h-7 w-7 items-center justify-center rounded-md hover:text-rose-500"
                              title="Excluir"
                              aria-label="Excluir link"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Ações no desktop */}
                        <div className="hidden items-center justify-end gap-0.5 md:col-span-2 md:flex">
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-ghost flex h-7 w-7 items-center justify-center rounded-md"
                            title="Abrir link"
                            aria-label="Abrir link em nova aba"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          {link.last_used_at && (
                            <button
                              type="button"
                              onClick={() => void onResetLinksUsage([link.id])}
                              className="btn-ghost flex h-7 w-7 items-center justify-center rounded-md"
                              title="Zerar último uso (liberar para sorteio)"
                              aria-label="Liberar bloqueio deste link"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onEditLink(link)}
                            className="btn-ghost flex h-7 w-7 items-center justify-center rounded-md"
                            title="Editar link"
                            aria-label="Editar link"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteLink(link)}
                            className="btn-ghost flex h-7 w-7 items-center justify-center rounded-md hover:text-rose-500"
                            title="Excluir link"
                            aria-label="Excluir link"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {visibleLimit < filteredLinks.length && (
                  <div
                    className="border-t p-3 text-center"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <button
                      type="button"
                      onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                      className="btn-secondary h-8 rounded-lg px-4 text-xs"
                    >
                      Carregar mais ({filteredLinks.length - visibleLimit} restantes)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      ) : (
        /* Sub-aba: Histórico de Listas Confirmadas */
        <div className="space-y-2.5">
          {history.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center">
              <p className="text-sm font-medium">Nenhuma lista confirmada ainda</p>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                Ao clicar em &ldquo;Confirmar e Marcar como Usados&rdquo;, cada lista enviada fica
                registrada aqui para consulta e cópia rápida.
              </p>
            </div>
          ) : (
            history.map((batch) => {
              const isOpen = expandedBatchId === batch.id;
              const isCopied = copiedBatchId === batch.id;
              return (
                <div key={batch.id} className="surface-card overflow-hidden rounded-2xl">
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => setExpandedBatchId(isOpen ? null : batch.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{batch.niche_name}</p>
                        <p className="text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                          {formatDateTimeBR(batch.confirmed_at)} · {batch.items.length} links · ciclo{' '}
                          {batch.cooldown_days} dias
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleCopyBatch(batch)}
                        className="btn-secondary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" style={{ color: 'var(--accent-text)' }} />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copiar links
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteHistoryBatch(batch.id)}
                        className="btn-ghost flex h-8 w-8 items-center justify-center rounded-lg hover:text-rose-500"
                        title="Remover do histórico"
                        aria-label="Remover registro do histórico"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <ol
                      className="divide-y border-t px-4 py-1"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'color-mix(in srgb, var(--bg-elevated) 55%, transparent)',
                      }}
                    >
                      {batch.items.map((item, idx) => (
                        <li
                          key={`${batch.id}_${idx}`}
                          className="flex items-center gap-2.5 py-2 text-xs"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <span
                            className="w-5 shrink-0 font-mono text-[11px] tabular-nums"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span
                            className="shrink-0 rounded px-1.5 py-0.5 text-[10.5px] font-medium"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              border: '1px solid var(--border-subtle)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {item.subcategory_name}
                          </span>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-w-0 flex-1 truncate font-mono text-[11px] hover:underline"
                          >
                            {item.url}
                          </a>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Rodapé discreto de persistência e manutenção */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
          <Database className="h-3.5 w-3.5 shrink-0" />
          <span>
            Armazenamento:{' '}
            <strong style={{ color: 'var(--text-secondary)' }}>
              {storageDriver === 'local' ? 'localStorage (neste navegador)' : 'Cloudflare D1'}
            </strong>{' '}
            · camada <code className="font-mono text-[11px]">StorageService</code> pronta para
            Workers + D1.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRequestResetAllUsage}
            disabled={!links.some((l) => l.last_used_at !== null)}
            className="btn-ghost h-7 rounded-lg px-2.5 text-[11px] disabled:opacity-40"
          >
            Liberar todos os bloqueios
          </button>
          <button
            type="button"
            onClick={onRequestResetSeed}
            className="btn-ghost h-7 rounded-lg px-2.5 text-[11px]"
          >
            Recomeçar do zero
          </button>
        </div>
      </div>
    </div>
  );
};
