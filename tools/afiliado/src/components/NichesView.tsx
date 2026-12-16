import React, { useMemo } from 'react';
import {
  FolderPlus,
  Layers,
  Pencil,
  Plus,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { computeNicheStats } from '../services/drawEngine';
import type {
  BulkAddResult,
  CooldownDays,
  Niche,
  OfferLink,
  Subcategory,
} from '../types';
import { SubcategoryCard } from './SubcategoryCard';

interface NichesViewProps {
  niches: Niche[];
  subcategories: Subcategory[];
  links: OfferLink[];
  selectedNicheId: string;
  cooldownDays: CooldownDays;
  onSelectNiche: (nicheId: string) => void;
  onOpenCreateNiche: () => void;
  onOpenRenameNiche: (niche: Niche) => void;
  onDeleteNiche: (niche: Niche) => void;
  onOpenCreateSubcategory: (niche: Niche) => void;
  onOpenRenameSubcategory: (subcategory: Subcategory) => void;
  onToggleSubcategoryActive: (subcategory: Subcategory) => void;
  onDeleteSubcategory: (subcategory: Subcategory) => void;
  onSaveBulkLinks: (subcategoryId: string, rawText: string) => Promise<BulkAddResult>;
  onEditLink: (link: OfferLink) => void;
  onDeleteLink: (link: OfferLink) => void;
  onGoToGenerate: (nicheId: string) => void;
}

export const NichesView: React.FC<NichesViewProps> = ({
  niches,
  subcategories,
  links,
  selectedNicheId,
  cooldownDays,
  onSelectNiche,
  onOpenCreateNiche,
  onOpenRenameNiche,
  onDeleteNiche,
  onOpenCreateSubcategory,
  onOpenRenameSubcategory,
  onToggleSubcategoryActive,
  onDeleteSubcategory,
  onSaveBulkLinks,
  onEditLink,
  onDeleteLink,
  onGoToGenerate,
}) => {
  const statsByNiche = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeNicheStats>>();
    for (const niche of niches) {
      map.set(niche.id, computeNicheStats(niche.id, subcategories, links, cooldownDays));
    }
    return map;
  }, [niches, subcategories, links, cooldownDays]);

  const activeNiche = useMemo(
    () => niches.find((n) => n.id === selectedNicheId) ?? niches[0] ?? null,
    [niches, selectedNicheId]
  );

  const activeStats = activeNiche ? statsByNiche.get(activeNiche.id) ?? null : null;

  const nicheSubcategories = useMemo(
    () => (activeNiche ? subcategories.filter((s) => s.niche_id === activeNiche.id) : []),
    [subcategories, activeNiche]
  );

  const linksBySubcategory = useMemo(() => {
    const map = new Map<string, OfferLink[]>();
    for (const sub of nicheSubcategories) {
      map.set(sub.id, []);
    }
    for (const link of links) {
      const bucket = map.get(link.subcategory_id);
      if (bucket) bucket.push(link);
    }
    return map;
  }, [links, nicheSubcategories]);

  return (
    <div className="space-y-5">
      {/* Título e botão de novo nicho */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
            Nichos &amp; Subcategorias
          </h1>
          <p className="mt-0.5 text-xs sm:text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            Cole vários links de uma vez em cada caixinha. Linhas em branco e duplicatas são
            tratadas automaticamente.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCreateNiche}
          className="btn-secondary inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
        >
          <FolderPlus className="h-3.5 w-3.5" />
          Novo Nicho
        </button>
      </div>

      {/* Abas / Cards principais por Nicho */}
      {niches.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <p className="text-sm font-medium">Nenhum nicho cadastrado ainda.</p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
            Crie seu primeiro nicho para começar a organizar suas subcategorias de ofertas.
          </p>
          <button
            type="button"
            onClick={onOpenCreateNiche}
            className="btn-primary mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs"
          >
            <Plus className="h-4 w-4" />
            Criar primeiro nicho
          </button>
        </div>
      ) : (
        <>
          <div
            role="tablist"
            aria-label="Nichos cadastrados"
            className="flex gap-2.5 overflow-x-auto pb-1"
          >
            {niches.map((niche) => {
              const isSelected = activeNiche?.id === niche.id;
              const st = statsByNiche.get(niche.id);
              return (
                <button
                  key={niche.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectNiche(niche.id)}
                  className="flex min-w-[200px] shrink-0 flex-col items-start rounded-xl px-4 py-3 text-left transition-colors sm:min-w-[220px]"
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--accent)',
                          boxShadow: '0 0 0 1px var(--accent-soft)',
                        }
                      : {
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                        }
                  }
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className="truncate text-sm font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {niche.name}
                    </span>
                    <span
                      className="shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums"
                      style={
                        isSelected
                          ? {
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent-text)',
                            }
                          : {
                              backgroundColor: 'var(--bg-elevated)',
                              color: 'var(--text-secondary)',
                            }
                      }
                    >
                      {st?.totalActiveLinks ?? 0}
                    </span>
                  </div>
                  <span
                    className="mt-1 text-[11px] tabular-nums"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {st?.totalSubcategories ?? 0}{' '}
                    {st?.totalSubcategories === 1 ? 'subcategoria' : 'subcategorias'} ·{' '}
                    {st?.eligibleLinks ?? 0} livres ({cooldownDays}d)
                  </span>
                </button>
              );
            })}
          </div>

          {/* Barra do nicho selecionado */}
          {activeNiche && activeStats && (
            <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5 sm:px-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold tracking-tight">{activeNiche.name}</h2>
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {activeStats.totalActiveLinks} ativos · {activeStats.eligibleLinks} livres ·{' '}
                    {activeStats.inCooldownLinks} em bloqueio
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onOpenRenameNiche(activeNiche)}
                  className="btn-ghost inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs"
                  title="Renomear nicho"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Renomear</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteNiche(activeNiche)}
                  className="btn-ghost inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs hover:text-rose-500"
                  title="Excluir nicho"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Excluir</span>
                </button>
                <button
                  type="button"
                  onClick={() => onGoToGenerate(activeNiche.id)}
                  className="btn-secondary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  Gerar lista
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCreateSubcategory(activeNiche)}
                  className="btn-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Nova Subcategoria
                </button>
              </div>
            </div>
          )}

          {/* Grade de caixinhas de subcategorias */}
          {activeNiche && nicheSubcategories.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center">
              <span
                className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-muted)',
                }}
              >
                <Layers className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium">
                Nenhuma subcategoria em {activeNiche.name}
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                Crie caixinhas como &ldquo;Parafusadeira&rdquo; ou &ldquo;Acessórios&rdquo; para
                equilibrar os sorteios.
              </p>
              <button
                type="button"
                onClick={() => onOpenCreateSubcategory(activeNiche)}
                className="btn-primary mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-xs"
              >
                <Plus className="h-4 w-4" />
                Criar Subcategoria
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
              {nicheSubcategories.map((sub) => (
                <SubcategoryCard
                  key={sub.id}
                  subcategory={sub}
                  links={linksBySubcategory.get(sub.id) ?? []}
                  allLinks={links}
                  allSubcategories={subcategories}
                  cooldownDays={cooldownDays}
                  onSaveBulkLinks={onSaveBulkLinks}
                  onToggleActive={onToggleSubcategoryActive}
                  onRename={onOpenRenameSubcategory}
                  onDeleteSubcategory={onDeleteSubcategory}
                  onEditLink={onEditLink}
                  onDeleteLink={onDeleteLink}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
