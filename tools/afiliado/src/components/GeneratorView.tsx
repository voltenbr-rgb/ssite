import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck2,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  FolderPlus,
  Info,
  MoreVertical,
  RefreshCw,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import { computeNicheStats } from '../services/drawEngine';
import type {
  CooldownDays,
  GeneratedItem,
  GeneratedList,
  HistoryBatch,
  Niche,
  OfferLink,
  Subcategory,
  SwapMode,
} from '../types';
import { getSubcategoryDotColor } from '../utils/colors';
import { formatDateTimeBR, formatRelativeUsage } from '../utils/date';

interface GeneratorViewProps {
  niches: Niche[];
  subcategories: Subcategory[];
  links: OfferLink[];
  history: HistoryBatch[];
  selectedNicheId: string;
  onSelectNiche: (nicheId: string) => void;
  quantity: number;
  onChangeQuantity: (qty: number) => void;
  cooldownDays: CooldownDays;
  onChangeCooldownDays: (days: CooldownDays) => void;
  generatedList: GeneratedList | null;
  onGenerate: () => void;
  onReshuffle: () => void;
  onCopyLinksOnly: (urls: string[], label?: string) => Promise<boolean>;
  onConfirmList: () => Promise<void>;
  onSwapItem: (item: GeneratedItem, mode: SwapMode) => Promise<void>;
  onRemoveFromDraft: (slotId: string) => void;
  onGoToNiches: (nicheId?: string) => void;
  onGoToHistory: () => void;
  onOpenCreateNiche: () => void;
}

const QUICK_QUANTITIES = [10, 20, 30] as const;
const COOLDOWN_OPTIONS: CooldownDays[] = [10, 20, 30];

export const GeneratorView: React.FC<GeneratorViewProps> = ({
  niches,
  subcategories,
  links,
  history,
  selectedNicheId,
  onSelectNiche,
  quantity,
  onChangeQuantity,
  cooldownDays,
  onChangeCooldownDays,
  generatedList,
  onGenerate,
  onReshuffle,
  onCopyLinksOnly,
  onConfirmList,
  onSwapItem,
  onRemoveFromDraft,
  onGoToNiches,
  onGoToHistory,
  onOpenCreateNiche,
}) => {
  const [copiedMain, setCopiedMain] = useState(false);
  const [copiedBatchId, setCopiedBatchId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [showPlainText, setShowPlainText] = useState(false);
  const [openMenuSlotId, setOpenMenuSlotId] = useState<string | null>(null);
  const [quantityInput, setQuantityInput] = useState(String(quantity));
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setQuantityInput(String(quantity));
  }, [quantity]);

  // Fecha o menu contextual da linha ao clicar fora ou pressionar Esc
  useEffect(() => {
    if (!openMenuSlotId) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuSlotId(null);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenuSlotId(null);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [openMenuSlotId]);

  const selectedNiche = useMemo(
    () => niches.find((n) => n.id === selectedNicheId) ?? niches[0] ?? null,
    [niches, selectedNicheId]
  );

  const statsByNiche = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeNicheStats>>();
    for (const niche of niches) {
      map.set(niche.id, computeNicheStats(niche.id, subcategories, links, cooldownDays));
    }
    return map;
  }, [niches, subcategories, links, cooldownDays]);

  const currentStats = selectedNiche ? statsByNiche.get(selectedNiche.id) ?? null : null;

  const lastBatchForNiche = useMemo(() => {
    if (!selectedNiche) return null;
    return history.find((h) => h.niche_id === selectedNiche.id) ?? null;
  }, [history, selectedNiche]);

  // Distribuição por subcategoria na lista gerada atual
  const distribution = useMemo(() => {
    if (!generatedList) return [];
    const map = new Map<string, { name: string; colorIndex: number; count: number }>();
    for (const item of generatedList.items) {
      const existing = map.get(item.subcategoryId);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(item.subcategoryId, {
          name: item.subcategoryName,
          colorIndex: item.colorIndex,
          count: 1,
        });
      }
    }
    return Array.from(map.entries()).map(([id, data]) => ({ id, ...data }));
  }, [generatedList]);

  const reusedCount = useMemo(
    () => (generatedList ? generatedList.items.filter((i) => i.isReused).length : 0),
    [generatedList]
  );

  const unconfirmedCount = useMemo(
    () => (generatedList ? generatedList.items.filter((i) => !i.isConfirmed).length : 0),
    [generatedList]
  );

  const isFullyConfirmed = Boolean(
    generatedList && generatedList.items.length > 0 && unconfirmedCount === 0
  );

  const plainTextLinks = useMemo(
    () => (generatedList ? generatedList.items.map((i) => i.url).join('\n') : ''),
    [generatedList]
  );

  const handleQuantityTextChange = (raw: string) => {
    setQuantityInput(raw);
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 500) {
      onChangeQuantity(parsed);
    }
  };

  const handleQuantityBlur = () => {
    const parsed = Number.parseInt(quantityInput, 10);
    if (Number.isNaN(parsed) || parsed < 1) {
      onChangeQuantity(10);
      setQuantityInput('10');
    } else if (parsed > 500) {
      onChangeQuantity(500);
      setQuantityInput('500');
    } else {
      setQuantityInput(String(parsed));
    }
  };

  const handleCopyMain = async () => {
    if (!generatedList || generatedList.items.length === 0) return;
    const ok = await onCopyLinksOnly(generatedList.items.map((i) => i.url));
    if (ok) {
      setCopiedMain(true);
      window.setTimeout(() => setCopiedMain(false), 2000);
    }
  };

  const handleConfirm = async () => {
    if (confirming || !generatedList || unconfirmedCount === 0) return;
    setConfirming(true);
    try {
      await onConfirmList();
    } finally {
      setConfirming(false);
    }
  };

  const handleCopyHistoryBatch = async (batch: HistoryBatch) => {
    const ok = await onCopyLinksOnly(
      batch.items.map((i) => i.url),
      `${batch.items.length} links de "${batch.niche_name}" copiados.`
    );
    if (ok) {
      setCopiedBatchId(batch.id);
      window.setTimeout(() => setCopiedBatchId(null), 1800);
    }
  };

  const eligibleRatio =
    currentStats && currentStats.totalActiveLinks > 0
      ? Math.round((currentStats.eligibleLinks / currentStats.totalActiveLinks) * 100)
      : 0;

  const willUseFallback = Boolean(
    currentStats &&
      currentStats.totalActiveLinks > 0 &&
      quantity > currentStats.eligibleLinks &&
      currentStats.inCooldownLinks > 0
  );

  const estimatedPerSub =
    currentStats && currentStats.activeSubcategoriesWithLinks > 0
      ? Math.max(1, Math.round(Math.min(quantity, currentStats.totalActiveLinks) / currentStats.activeSubcategoriesWithLinks))
      : 0;

  if (niches.length === 0) {
    return (
      <section className="surface-card mx-auto my-8 max-w-lg rounded-2xl p-8 text-center">
        <span
          className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent-text)',
          }}
        >
          <FolderPlus className="h-5 w-5" />
        </span>
        <h1 className="text-lg font-semibold tracking-tight">Crie seu primeiro nicho</h1>
        <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Cadastre um nicho e suas subcategorias uma única vez para começar a gerar listas diárias
          equilibradas com um clique.
        </p>
        <button
          type="button"
          onClick={onOpenCreateNiche}
          className="btn-primary mt-5 inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm"
        >
          <FolderPlus className="h-4 w-4" />
          Criar Nicho
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Grade principal: Configuração (esq.) + Área de Entrega (dir.) */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* ==================== PAINEL: GERAR LISTA DO DIA ==================== */}
        <section
          aria-labelledby="generator-heading"
          className="surface-card rounded-2xl p-5 lg:sticky lg:top-20 lg:col-span-4"
        >
          <div className="mb-5">
            <h1
              id="generator-heading"
              className="text-lg font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Gerar Lista do Dia
            </h1>
            <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Sorteio balanceado entre subcategorias, priorizando links inéditos e fora do ciclo.
            </p>
          </div>

          <div className="space-y-4">
            {/* Seletor de Nicho */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor={niches.length > 4 ? 'gen-niche-select' : undefined}
                  className="text-xs font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Nicho
                </label>
                <button
                  type="button"
                  onClick={() => onGoToNiches(selectedNiche?.id)}
                  className="text-[11px] font-medium transition-colors hover:underline"
                  style={{ color: 'var(--accent-text)' }}
                >
                  Editar banco
                </button>
              </div>

              {niches.length <= 4 ? (
                <div className="grid grid-cols-1 gap-1.5" role="radiogroup" aria-label="Escolher nicho">
                  {niches.map((niche) => {
                    const isSelected = selectedNiche?.id === niche.id;
                    const st = statsByNiche.get(niche.id);
                    return (
                      <button
                        key={niche.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => onSelectNiche(niche.id)}
                        className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-colors"
                        style={
                          isSelected
                            ? {
                                backgroundColor: 'var(--accent-soft)',
                                border: '1px solid var(--accent-border)',
                              }
                            : {
                                backgroundColor: 'var(--bg-elevated)',
                                border: '1px solid var(--border-subtle)',
                              }
                        }
                      >
                        <span className="min-w-0">
                          <span
                            className="block truncate text-[13px] font-medium"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {niche.name}
                          </span>
                          <span
                            className="block text-[11px] tabular-nums"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {st?.activeSubcategories ?? 0}{' '}
                            {st?.activeSubcategories === 1 ? 'subcategoria' : 'subcategorias'} ·{' '}
                            {st?.totalActiveLinks ?? 0} links
                          </span>
                        </span>
                        <span
                          className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium tabular-nums"
                          style={
                            isSelected
                              ? {
                                  backgroundColor: 'var(--bg-surface)',
                                  color: 'var(--accent-text)',
                                }
                              : {
                                  color: 'var(--text-secondary)',
                                }
                          }
                        >
                          {st?.eligibleLinks ?? 0} livres
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <select
                  id="gen-niche-select"
                  value={selectedNiche?.id ?? ''}
                  onChange={(e) => onSelectNiche(e.target.value)}
                  className="input-field h-10 w-full rounded-xl px-3 text-sm"
                >
                  {niches.map((niche) => {
                    const st = statsByNiche.get(niche.id);
                    return (
                      <option key={niche.id} value={niche.id}>
                        {niche.name} ({st?.eligibleLinks ?? 0} livres / {st?.totalActiveLinks ?? 0})
                      </option>
                    );
                  })}
                </select>
              )}
            </div>

            {/* Quantidade de Links */}
            <div>
              <label
                htmlFor="gen-quantity-input"
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                Quantidade de links
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="gen-quantity-input"
                  type="number"
                  min={1}
                  max={500}
                  inputMode="numeric"
                  value={quantityInput}
                  onChange={(e) => handleQuantityTextChange(e.target.value)}
                  onBlur={handleQuantityBlur}
                  className="input-field no-spinner h-10 w-20 shrink-0 rounded-xl px-3 text-center text-sm font-semibold tabular-nums"
                />
                <div className="grid flex-1 grid-cols-3 gap-1.5">
                  {QUICK_QUANTITIES.map((preset) => {
                    const active = quantity === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => onChangeQuantity(preset)}
                        className="h-10 rounded-xl text-xs font-semibold tabular-nums transition-colors"
                        style={
                          active
                            ? {
                                backgroundColor: 'var(--accent-soft)',
                                border: '1px solid var(--accent-border)',
                                color: 'var(--accent-text)',
                              }
                            : {
                                backgroundColor: 'var(--bg-elevated)',
                                border: '1px solid var(--border-subtle)',
                                color: 'var(--text-secondary)',
                              }
                        }
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Período de Bloqueio / Ciclo */}
            <div>
              <span
                className="mb-1.5 block text-xs font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                Ciclo sem repetir
              </span>
              <div
                className="grid grid-cols-3 gap-1 rounded-xl p-1"
                role="radiogroup"
                aria-label="Período de bloqueio em dias"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {COOLDOWN_OPTIONS.map((days) => {
                  const active = cooldownDays === days;
                  return (
                    <button
                      key={days}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onChangeCooldownDays(days)}
                      className="h-8 rounded-lg text-xs font-medium tabular-nums transition-colors"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--text-primary)',
                              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.14)',
                            }
                          : {
                              color: 'var(--text-secondary)',
                            }
                      }
                    >
                      {days} dias
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Indicador compacto de saúde do estoque */}
            {currentStats && (
              <div
                className="rounded-xl p-3"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="mb-1.5 flex items-center justify-between text-[11px] tabular-nums">
                  <span style={{ color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--accent-text)' }}>
                      {currentStats.eligibleLinks}
                    </strong>{' '}
                    livres ({currentStats.neverUsedLinks} inéditos)
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {currentStats.inCooldownLinks} em bloqueio
                  </span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--bg-hover)' }}
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${eligibleRatio}%`,
                      backgroundColor: 'var(--accent)',
                    }}
                  />
                </div>
                {currentStats.totalActiveLinks > 0 ? (
                  <p
                    className="mt-2 text-[11px] leading-snug"
                    style={{
                      color: willUseFallback ? 'var(--warn-text)' : 'var(--text-muted)',
                    }}
                  >
                    {willUseFallback
                      ? `Com ${quantity} pedidos, ${Math.min(quantity, currentStats.totalActiveLinks) - currentStats.eligibleLinks} ${Math.min(quantity, currentStats.totalActiveLinks) - currentStats.eligibleLinks === 1 ? 'link será reutilizado' : 'links serão reutilizados'} (mais antigos primeiro).`
                      : `~${estimatedPerSub} ${estimatedPerSub === 1 ? 'link' : 'links'} por subcategoria ativa (${currentStats.activeSubcategoriesWithLinks} com estoque).`}
                  </p>
                ) : (
                  <p className="mt-2 text-[11px]" style={{ color: 'var(--warn-text)' }}>
                    Nenhum link ativo neste nicho ainda.
                  </p>
                )}
              </div>
            )}

            {/* Botão principal: Gerar Lista */}
            <button
              type="button"
              onClick={onGenerate}
              disabled={!currentStats || currentStats.totalActiveLinks === 0}
              className="btn-primary flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm"
            >
              <Shuffle className="h-4 w-4" />
              {generatedList && generatedList.nicheId === selectedNiche?.id
                ? 'Gerar Nova Lista'
                : 'Gerar Lista'}
            </button>

            {lastBatchForNiche && (
              <p
                className="flex items-center justify-center gap-1.5 text-center text-[11px]"
                style={{ color: 'var(--text-muted)' }}
              >
                <Clock className="h-3 w-3 shrink-0" />
                Última confirmada: {formatRelativeUsage(lastBatchForNiche.confirmed_at).toLowerCase()}{' '}
                ({lastBatchForNiche.items.length} links)
              </p>
            )}
          </div>
        </section>

        {/* ==================== ÁREA DE ENTREGA E EXPORTAÇÃO ==================== */}
        <section aria-label="Resultado da lista gerada" className="lg:col-span-8">
          {!generatedList ? (
            <div className="surface-card rounded-2xl p-6 sm:p-8">
              <div className="mx-auto max-w-md text-center">
                <span
                  className="mx-auto mb-3.5 flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--accent-text)',
                  }}
                >
                  <Shuffle className="h-5 w-5" />
                </span>
                <h2 className="text-base font-semibold tracking-tight">
                  Pronto para montar a lista de hoje
                </h2>
                <p
                  className="mt-1 text-xs leading-relaxed sm:text-[13px]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {currentStats && currentStats.totalActiveLinks > 0
                    ? `Clique em "Gerar Lista" para sortear ${Math.min(quantity, currentStats.totalActiveLinks)} links de ${selectedNiche?.name} alternando as subcategorias sem repetir os últimos ${cooldownDays} dias.`
                    : `Adicione links nas subcategorias de ${selectedNiche?.name ?? 'seu nicho'} para liberar o sorteio automático.`}
                </p>

                {currentStats && currentStats.totalActiveLinks === 0 ? (
                  <button
                    type="button"
                    onClick={() => onGoToNiches(selectedNiche?.id)}
                    className="btn-primary mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs"
                  >
                    Cadastrar links agora
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onGenerate}
                    className="btn-secondary mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    Sortear {quantity} links agora
                  </button>
                )}
              </div>

              {/* Visão rápida das subcategorias do nicho selecionado */}
              {currentStats && currentStats.bySubcategory.length > 0 && (
                <div
                  className="mt-7 border-t pt-5"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="mb-3 flex items-center justify-between text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    <span>Subcategorias em {selectedNiche?.name}</span>
                    <span>Livres / Total</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {currentStats.bySubcategory.map((sub) => (
                      <div
                        key={sub.subcategoryId}
                        className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          border: '1px solid var(--border-subtle)',
                          opacity: sub.isActive ? 1 : 0.55,
                        }}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: getSubcategoryDotColor(sub.colorIndex) }}
                          />
                          <span
                            className="truncate font-medium"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {sub.name}
                          </span>
                          {!sub.isActive && (
                            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                              (pausada)
                            </span>
                          )}
                        </span>
                        <span
                          className="shrink-0 font-mono text-[11px] tabular-nums"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <strong
                            style={{
                              color:
                                sub.eligible > 0 ? 'var(--accent-text)' : 'var(--warn-text)',
                            }}
                          >
                            {sub.eligible}
                          </strong>
                          /{sub.totalActive}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="surface-card animate-fade-up rounded-2xl">
              {/* Cabeçalho + barra de ações de exportação */}
              <div
                className="flex flex-col gap-3.5 border-b p-4 sm:p-5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold tracking-tight">
                        {generatedList.nicheName}
                      </h2>
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                        style={
                          isFullyConfirmed
                            ? {
                                backgroundColor: 'var(--accent-soft)',
                                border: '1px solid var(--accent-border)',
                                color: 'var(--accent-text)',
                              }
                            : {
                                backgroundColor: 'var(--bg-elevated)',
                                border: '1px solid var(--border-subtle)',
                                color: 'var(--text-secondary)',
                              }
                        }
                      >
                        {isFullyConfirmed ? (
                          <>
                            <CheckCheck className="h-3 w-3" />
                            Confirmada hoje
                          </>
                        ) : generatedList.confirmedAt ? (
                          `${unconfirmedCount} ${unconfirmedCount === 1 ? 'novo pendente' : 'novos pendentes'}`
                        ) : (
                          'Rascunho · não marcado'
                        )}
                      </span>
                    </div>
                    <p
                      className="mt-0.5 text-xs tabular-nums"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {generatedList.items.length}{' '}
                      {generatedList.items.length === 1 ? 'link' : 'links'} ·{' '}
                      {distribution.length}{' '}
                      {distribution.length === 1 ? 'subcategoria' : 'subcategorias'} · ciclo de{' '}
                      {generatedList.cooldownDays} dias
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onReshuffle}
                    disabled={generatedList.items.length < 2}
                    className="btn-ghost inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs disabled:opacity-40"
                    title="Embaralhar a ordem dos links desta lista"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Reembaralhar</span>
                  </button>
                </div>

                {/* Botões principais de entrega */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={handleCopyMain}
                    disabled={generatedList.items.length === 0}
                    className="btn-secondary flex h-10 shrink-0 sm:flex-1 items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold sm:text-[13px]"
                    style={
                      copiedMain
                        ? {
                            borderColor: 'var(--accent-border)',
                            backgroundColor: 'var(--accent-soft)',
                            color: 'var(--accent-text)',
                          }
                        : undefined
                    }
                  >
                    {copiedMain ? (
                      <>
                        <Check className="h-4 w-4" />
                        Links Copiados!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copiar Apenas os Links
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={confirming || isFullyConfirmed || generatedList.items.length === 0}
                    className="btn-primary flex h-10 shrink-0 sm:flex-1 items-center justify-center gap-2 rounded-xl px-4 text-xs sm:text-[13px]"
                  >
                    <CalendarCheck2 className="h-4 w-4" />
                    {isFullyConfirmed
                      ? 'Marcados como Usados'
                      : generatedList.confirmedAt && unconfirmedCount > 0
                        ? `Confirmar ${unconfirmedCount === 1 ? 'novo item' : `${unconfirmedCount} novos itens`}`
                        : 'Confirmar e Marcar como Usados'}
                  </button>
                </div>

                {/* Aviso suave de Fallback Seguro */}
                {reusedCount > 0 && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--warn-soft)',
                      border: '1px solid var(--warn-border)',
                      color: 'var(--warn-text)',
                    }}
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      <strong>
                        Alguns links foram reutilizados pois o estoque inédito acabou.
                      </strong>{' '}
                      ({reusedCount} de {generatedList.items.length} dentro do ciclo de{' '}
                      {generatedList.cooldownDays} dias — priorizamos os mais antigos.)
                    </span>
                  </div>
                )}

                {/* Aviso se o nicho tem menos links totais que o solicitado */}
                {generatedList.totalAvailableInNiche < generatedList.requestedCount && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 rounded-xl px-3 py-2 text-xs leading-relaxed"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      Este nicho possui {generatedList.totalAvailableInNiche} links únicos ativos
                      (você pediu {generatedList.requestedCount}). Todos os disponíveis foram
                      incluídos sem duplicar.
                    </span>
                  </div>
                )}

                {/* Resumo visual de balanceamento */}
                {distribution.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {distribution.map((entry) => (
                      <span
                        key={entry.id}
                        className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] tabular-nums"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: getSubcategoryDotColor(entry.colorIndex) }}
                        />
                        <span className="max-w-[160px] truncate">{entry.name}</span>
                        <strong style={{ color: 'var(--text-primary)' }}>{entry.count}</strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Lista limpa e resumida */}
              {generatedList.items.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Todos os itens foram removidos desta lista.
                  </p>
                  <button
                    type="button"
                    onClick={onGenerate}
                    className="btn-primary mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    Gerar Nova Lista
                  </button>
                </div>
              ) : (
                <ol className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {generatedList.items.map((item, idx) => {
                    const isMenuOpen = openMenuSlotId === item.slotId;
                    const openUpward =
                      generatedList.items.length >= 4 && idx >= generatedList.items.length - 2;

                    return (
                      <li
                        key={`${item.slotId}_${item.linkId}`}
                        className={`row-hover group relative flex items-center gap-2.5 px-4 py-2.5 sm:gap-3 sm:px-5 ${
                          item.swappedAt ? 'animate-row-flash' : ''
                        }`}
                        style={{
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        {/* Índice */}
                        <span
                          className="w-5 shrink-0 font-mono text-[11px] tabular-nums"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>

                        {/* Conteúdo: Badge + URL */}
                        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-2.5">
                          <span
                            title={item.subcategoryName}
                            className="inline-flex w-fit max-w-full shrink-0 items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium sm:max-w-[175px]"
                            style={{
                              backgroundColor: 'var(--bg-elevated)',
                              border: '1px solid var(--border-subtle)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: getSubcategoryDotColor(item.colorIndex) }}
                            />
                            <span className="truncate">{item.subcategoryName}</span>
                          </span>

                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={item.note ? `${item.url}\nNota: ${item.note}` : item.url}
                              className="min-w-0 truncate font-mono text-xs underline-offset-2 hover:underline"
                              style={{ color: 'var(--text-primary)' }}
                            >
                              {item.url}
                            </a>

                            {item.isReused && (
                              <span
                                className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap tabular-nums"
                                style={{
                                  backgroundColor: 'var(--warn-soft)',
                                  color: 'var(--warn-text)',
                                }}
                                title={`Reutilizado pelo fallback seguro (último uso: ${formatDateTimeBR(item.previousLastUsedAt)})`}
                              >
                                {formatRelativeUsage(item.previousLastUsedAt, true)}
                              </span>
                            )}

                            {!item.isReused && item.isConfirmed && (
                              <span
                                className="hidden shrink-0 text-[10px] font-medium sm:inline"
                                style={{ color: 'var(--accent-text)' }}
                                title="Marcado como usado hoje"
                              >
                                ✓
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Ações individuais da linha */}
                        <div className="flex shrink-0 items-center gap-0.5">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-ghost hidden h-8 w-8 items-center justify-center rounded-lg sm:flex"
                            title="Abrir link em nova aba"
                            aria-label={`Abrir link ${idx + 1} em nova aba`}
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>

                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuSlotId(null);
                              void onSwapItem(item, 'replace-only');
                            }}
                            className="btn-ghost flex h-8 w-8 items-center justify-center rounded-lg"
                            title={`Trocar por outro link de "${item.subcategoryName}"`}
                            aria-label={`Trocar item ${idx + 1} (${item.subcategoryName})`}
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                          </button>

                          <div
                            className="relative"
                            ref={isMenuOpen ? menuContainerRef : undefined}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setOpenMenuSlotId((prev) =>
                                  prev === item.slotId ? null : item.slotId
                                )
                              }
                              aria-haspopup="menu"
                              aria-expanded={isMenuOpen}
                              aria-label={`Mais opções para o item ${idx + 1}`}
                              className="btn-ghost flex h-8 w-8 items-center justify-center rounded-lg"
                            >
                              <MoreVertical className="h-3.5 w-3.5" />
                            </button>

                            {isMenuOpen && (
                              <div
                                role="menu"
                                className={`surface-pop absolute right-0 z-40 w-60 rounded-xl p-1.5 text-xs ${
                                  openUpward ? 'bottom-9' : 'top-9'
                                }`}
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuSlotId(null);
                                    void onSwapItem(item, 'mark-used');
                                  }}
                                  className="btn-ghost flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left"
                                >
                                  <CalendarCheck2 className="h-3.5 w-3.5 shrink-0" />
                                  <span>Trocar e marcar atual como usado</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuSlotId(null);
                                    void onCopyLinksOnly([item.url], 'Link individual copiado.');
                                  }}
                                  className="btn-ghost flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left"
                                >
                                  <Copy className="h-3.5 w-3.5 shrink-0" />
                                  <span>Copiar este link</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuSlotId(null);
                                    onRemoveFromDraft(item.slotId);
                                  }}
                                  className="btn-ghost flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left"
                                >
                                  <X className="h-3.5 w-3.5 shrink-0" />
                                  <span>Remover apenas desta lista</span>
                                </button>
                                <div
                                  className="my-1 border-t"
                                  style={{ borderColor: 'var(--border-subtle)' }}
                                />
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuSlotId(null);
                                    void onSwapItem(item, 'delete-old');
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-rose-500/10"
                                  style={{ color: 'var(--danger-text)' }}
                                >
                                  <Trash2 className="h-3.5 w-3.5 shrink-0" />
                                  <span>Trocar e excluir link esgotado</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              {/* Rodapé: prévia em texto puro (1 link por linha) */}
              {generatedList.items.length > 0 && (
                <div
                  className="border-t px-4 py-3 sm:px-5"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span style={{ color: 'var(--text-muted)' }}>
                      {isFullyConfirmed
                        ? `Bloqueados por ${generatedList.cooldownDays} dias a partir de hoje.`
                        : 'Dica: após copiar e agendar, confirme para atualizar o histórico de uso.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowPlainText((prev) => !prev)}
                      className="inline-flex items-center gap-1 font-medium transition-colors hover:underline"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {showPlainText ? (
                        <>
                          Ocultar texto puro
                          <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          Ver texto puro
                          <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>

                  {showPlainText && (
                    <textarea
                      readOnly
                      rows={Math.min(10, Math.max(3, generatedList.items.length))}
                      value={plainTextLinks}
                      onFocus={(e) => e.currentTarget.select()}
                      aria-label="Links limpos em texto puro, um por linha"
                      className="input-field mt-2.5 w-full resize-y rounded-xl p-3 font-mono text-xs leading-relaxed"
                    />
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* ==================== HISTÓRICO RECENTE COMPACTO ==================== */}
      {history.length > 0 && (
        <section className="surface-card rounded-2xl p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Últimas listas confirmadas
            </h2>
            <button
              type="button"
              onClick={onGoToHistory}
              className="text-xs font-medium hover:underline"
              style={{ color: 'var(--accent-text)' }}
            >
              Ver histórico ({history.length})
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {history.slice(0, 3).map((batch) => {
              const isCopied = copiedBatchId === batch.id;
              return (
                <div
                  key={batch.id}
                  className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div className="min-w-0">
                    <p
                      className="truncate text-xs font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {batch.niche_name}
                    </p>
                    <p
                      className="text-[11px] tabular-nums"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {batch.items.length} links · {formatRelativeUsage(batch.confirmed_at)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyHistoryBatch(batch)}
                    className="btn-secondary inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px]"
                    title="Copiar novamente os links desta lista"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3 w-3" style={{ color: 'var(--accent-text)' }} />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copiar
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
