import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  RotateCcw,
  ExternalLink,
  PauseCircle,
  Pencil,
  PlayCircle,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { BulkAddResult, CooldownDays, OfferLink, Subcategory } from '../types';
import { getSubcategoryDotColor } from '../utils/colors';
import { formatDateTimeBR, formatRelativeUsage, isInCooldown } from '../utils/date';
import { analyzeBulkLinks } from '../utils/url';
import { addCopied, copyText, getCopied, resetCopied } from '../utils/copied';

interface SubcategoryCardProps {
  subcategory: Subcategory;
  links: OfferLink[]; // Links desta subcategoria
  allLinks: OfferLink[]; // Para detecção de duplicatas e aviso entre subcategorias
  allSubcategories: Subcategory[];
  cooldownDays: CooldownDays;
  onSaveBulkLinks: (subcategoryId: string, rawText: string) => Promise<BulkAddResult>;
  onToggleActive: (subcategory: Subcategory) => void;
  onRename: (subcategory: Subcategory) => void;
  onDeleteSubcategory: (subcategory: Subcategory) => void;
  onEditLink: (link: OfferLink) => void;
  onDeleteLink: (link: OfferLink) => void;
}

export const SubcategoryCard: React.FC<SubcategoryCardProps> = ({
  subcategory,
  links,
  allLinks,
  allSubcategories,
  cooldownDays,
  onSaveBulkLinks,
  onToggleActive,
  onRename,
  onDeleteSubcategory,
  onEditLink,
  onDeleteLink,
}) => {
  const [rawText, setRawText] = useState('');
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [lastReport, setLastReport] = useState<BulkAddResult | null>(null);
  // Copiar em lote: quantos copiar por vez e quais já foram copiados (só neste aparelho)
  const [copyQty, setCopyQty] = useState(10);
  const [copiedIds, setCopiedIds] = useState<Set<string>>(() => getCopied(subcategory.id));
  const [copyMsg, setCopyMsg] = useState<string | null>(null);

  const counts = useMemo(() => {
    let active = 0;
    let eligible = 0;
    for (const link of links) {
      if (!link.is_active) continue;
      active += 1;
      if (!isInCooldown(link.last_used_at, cooldownDays)) {
        eligible += 1;
      }
    }
    return { active, eligible, total: links.length };
  }, [links, cooldownDays]);

  // Links ativos, na ordem em que foram cadastrados; os já copiados ficam marcados
  const activeLinks = useMemo(() => links.filter((l) => l.is_active), [links]);
  const copiedCount = useMemo(
    () => activeLinks.filter((l) => copiedIds.has(l.id)).length,
    [activeLinks, copiedIds]
  );
  const remaining = activeLinks.length - copiedCount;

  const handleCopyBatch = async () => {
    const qty = Math.max(1, Math.min(500, Math.floor(Number(copyQty) || 1)));
    const next = activeLinks.filter((l) => !copiedIds.has(l.id)).slice(0, qty);
    if (next.length === 0) {
      setCopyMsg('Todos os links já foram copiados. Toque em "Recomeçar" para copiar de novo.');
      return;
    }
    const ok = await copyText(next.map((l) => l.url).join('\n'));
    if (!ok) {
      setCopyMsg('Não consegui copiar. Tente de novo.');
      return;
    }
    setCopiedIds(addCopied(subcategory.id, next.map((l) => l.id)));
    setCopyMsg(
      `${next.length} ${next.length === 1 ? 'link copiado' : 'links copiados'}` +
        (next.length < qty ? ' (eram os últimos)' : '') +
        '. É só colar.'
    );
  };

  const handleResetCopied = () => {
    setCopiedIds(resetCopied(subcategory.id));
    setCopyMsg('Contagem zerada. Os links continuam todos salvos.');
  };

  // Análise em tempo real enquanto o usuário cola links
  const livePreview = useMemo(() => {
    if (!rawText.trim()) return null;
    return analyzeBulkLinks(
      rawText,
      subcategory.id,
      subcategory.niche_id,
      allLinks,
      allSubcategories
    );
  }, [rawText, subcategory.id, subcategory.niche_id, allLinks, allSubcategories]);

  const filteredLinks = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return links;
    return links.filter(
      (l) => l.url.toLowerCase().includes(q) || (l.note && l.note.toLowerCase().includes(q))
    );
  }, [links, filterText]);

  const handleSave = async () => {
    if (!rawText.trim() || saving) return;
    setSaving(true);
    try {
      const result = await onSaveBulkLinks(subcategory.id, rawText);
      const hasWarnings =
        result.duplicatesExisting.length > 0 ||
        result.duplicatesInBatch.length > 0 ||
        result.invalidLines.length > 0;

      if (hasWarnings) {
        setLastReport(result);
      } else {
        setLastReport(null);
      }

      // Se havia linhas inválidas, mantém apenas elas na caixa para correção rápida
      setRawText(result.invalidLines.length > 0 ? result.invalidLines.join('\n') : '');
    } finally {
      setSaving(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleSave();
    }
  };

  const totalDupesInPreview =
    (livePreview?.duplicatesExisting.length ?? 0) + (livePreview?.duplicatesInBatch.length ?? 0);

  return (
    <article
      className="surface-card flex flex-col rounded-2xl transition-opacity"
      style={{ opacity: subcategory.is_active ? 1 : 0.72 }}
    >
      {/* Cabeçalho da caixinha */}
      <div
        className="flex items-start justify-between gap-2 border-b px-4 py-3.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: getSubcategoryDotColor(subcategory.color_index) }}
            />
            <h3
              className="truncate text-sm font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
              title={subcategory.name}
            >
              {subcategory.name}
            </h3>
            {!subcategory.is_active && (
              <span
                className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-muted)',
                }}
              >
                Pausada
              </span>
            )}
          </div>
          <p className="mt-0.5 pl-4.5 text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text-secondary)' }}>{counts.active}</strong>{' '}
            {counts.active === 1 ? 'link ativo' : 'links ativos'} ·{' '}
            <span style={{ color: counts.eligible > 0 ? 'var(--accent-text)' : 'var(--warn-text)' }}>
              {counts.eligible} {counts.eligible === 1 ? 'livre' : 'livres'}
            </span>
            {counts.total > counts.active && ` · ${counts.total - counts.active} pausado(s)`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => onToggleActive(subcategory)}
            className="btn-ghost flex h-8 w-8 items-center justify-center rounded-lg"
            title={
              subcategory.is_active
                ? 'Pausar subcategoria nos sorteios'
                : 'Reativar subcategoria nos sorteios'
            }
            aria-label={
              subcategory.is_active
                ? `Pausar ${subcategory.name}`
                : `Reativar ${subcategory.name}`
            }
          >
            {subcategory.is_active ? (
              <PauseCircle className="h-4 w-4" />
            ) : (
              <PlayCircle className="h-4 w-4" style={{ color: 'var(--accent-text)' }} />
            )}
          </button>
          <button
            type="button"
            onClick={() => onRename(subcategory)}
            className="btn-ghost flex h-8 w-8 items-center justify-center rounded-lg"
            title="Renomear subcategoria"
            aria-label={`Renomear ${subcategory.name}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteSubcategory(subcategory)}
            className="btn-ghost flex h-8 w-8 items-center justify-center rounded-lg hover:text-rose-500"
            title="Excluir subcategoria"
            aria-label={`Excluir ${subcategory.name}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Caixa de cadastro em massa */}
      <div className="flex-1 space-y-2.5 p-4">
        <label htmlFor={`bulk-${subcategory.id}`} className="sr-only">
          Colar links em massa para {subcategory.name} (um por linha)
        </label>
        <textarea
          id={`bulk-${subcategory.id}`}
          rows={3}
          value={rawText}
          onChange={(e) => {
            setRawText(e.target.value);
            if (lastReport) setLastReport(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={`Cole vários links aqui (um por linha)...\nhttps://mercadolivre.com.br/...\nhttps://shopee.com.br/...`}
          className="input-field w-full resize-y rounded-xl p-2.5 font-mono text-xs leading-relaxed"
        />

        {/* Pré-validação em tempo real */}
        {livePreview && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] tabular-nums">
            <span
              className="rounded-md px-2 py-0.5 font-medium"
              style={{
                backgroundColor:
                  livePreview.validNew.length > 0 ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                color:
                  livePreview.validNew.length > 0 ? 'var(--accent-text)' : 'var(--text-muted)',
              }}
            >
              {livePreview.validNew.length}{' '}
              {livePreview.validNew.length === 1 ? 'novo válido' : 'novos válidos'}
            </span>
            {totalDupesInPreview > 0 && (
              <span
                className="rounded-md px-2 py-0.5 font-medium"
                style={{
                  backgroundColor: 'var(--warn-soft)',
                  color: 'var(--warn-text)',
                }}
              >
                {totalDupesInPreview}{' '}
                {totalDupesInPreview === 1
                  ? 'duplicado (será ignorado)'
                  : 'duplicados (serão ignorados)'}
              </span>
            )}
            {livePreview.invalidLines.length > 0 && (
              <span
                className="rounded-md px-2 py-0.5 font-medium"
                style={{
                  backgroundColor: 'var(--danger-soft)',
                  color: 'var(--danger-text)',
                }}
              >
                {livePreview.invalidLines.length}{' '}
                {livePreview.invalidLines.length === 1 ? 'linha inválida' : 'linhas inválidas'}
              </span>
            )}
          </div>
        )}

        {/* Relatório compacto pós-salvamento quando houve duplicatas/inválidos */}
        {lastReport && (
          <div
            role="status"
            className="flex items-start justify-between gap-2 rounded-xl px-3 py-2 text-[11px] leading-relaxed"
            style={{
              backgroundColor:
                lastReport.added.length > 0 ? 'var(--warn-soft)' : 'var(--danger-soft)',
              border: `1px solid ${
                lastReport.added.length > 0 ? 'var(--warn-border)' : 'var(--danger-border)'
              }`,
              color: lastReport.added.length > 0 ? 'var(--warn-text)' : 'var(--danger-text)',
            }}
          >
            <div className="flex items-start gap-2">
              {lastReport.added.length > 0 ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              ) : (
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              )}
              <div className="space-y-0.5">
                <p className="font-medium">
                  {lastReport.added.length > 0
                    ? `${lastReport.added.length} salvo(s). `
                    : 'Nenhum link novo salvo. '}
                  {lastReport.duplicatesExisting.length > 0 &&
                    `${lastReport.duplicatesExisting.length} já existia(m) nesta subcategoria. `}
                  {lastReport.duplicatesInBatch.length > 0 &&
                    `${lastReport.duplicatesInBatch.length} repetido(s) na colagem. `}
                  {lastReport.invalidLines.length > 0 &&
                    `${lastReport.invalidLines.length} linha(s) inválida(s) mantida(s) acima.`}
                </p>
                {lastReport.duplicatesExisting.length > 0 && (
                  <p className="truncate font-mono text-[10px] opacity-85">
                    Ex.: {lastReport.duplicatesExisting[0]}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLastReport(null)}
              className="shrink-0 rounded p-0.5 opacity-75 hover:opacity-100"
              aria-label="Fechar aviso"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="btn-ghost inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium tabular-nums"
          >
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
            {expanded ? 'Ocultar links' : `Ver links (${counts.total})`}
          </button>

          <div className="flex items-center gap-1.5">
            {rawText.length > 0 && (
              <button
                type="button"
                onClick={() => setRawText('')}
                className="btn-ghost h-8 rounded-lg px-2.5 text-xs"
              >
                Limpar
              </button>
            )}
            <button
              type="button"
              disabled={!rawText.trim() || saving}
              onClick={() => void handleSave()}
              className="btn-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs"
              title="Salvar links (Ctrl+Enter)"
            >
              <Plus className="h-3.5 w-3.5" />
              {livePreview && livePreview.validNew.length > 0
                ? `Salvar Links (${livePreview.validNew.length})`
                : 'Salvar Links'}
            </button>
          </div>
        </div>
      </div>

      {/* Copiar em lote */}
      {activeLinks.length > 0 && (
        <div className="space-y-2 border-t px-4 py-3" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
            <span style={{ color: 'var(--text-secondary)' }}>
              Copiados: <strong style={{ color: 'var(--text-primary)' }}>{copiedCount}</strong> de {activeLinks.length}
              {remaining > 0 ? ` · faltam ${remaining}` : ' · todos copiados'}
            </span>
            {copiedCount > 0 && (
              <button
                type="button"
                onClick={handleResetCopied}
                className="btn-ghost inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px]"
                title="Zerar a contagem de copiados (não apaga nenhum link)"
              >
                <RotateCcw className="h-3 w-3" />
                Recomeçar
              </button>
            )}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--bg-elevated)' }}>
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${activeLinks.length ? (copiedCount / activeLinks.length) * 100 : 0}%`, backgroundColor: 'var(--accent)' }}
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor={`qty-${subcategory.id}`} className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Quantos?
            </label>
            <input
              id={`qty-${subcategory.id}`}
              type="number"
              inputMode="numeric"
              min={1}
              max={500}
              value={copyQty}
              onChange={(e) => setCopyQty(Math.max(1, Math.min(500, Number(e.target.value) || 1)))}
              className="input-field h-8 w-16 rounded-lg px-2 text-center text-xs tabular-nums"
            />
            <button
              type="button"
              disabled={remaining === 0}
              onClick={() => void handleCopyBatch()}
              className="btn-primary inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs"
              title="Copia os próximos links ainda não copiados, um por linha"
            >
              <Copy className="h-3.5 w-3.5" />
              {remaining === 0 ? 'Tudo copiado' : `Copiar ${Math.min(copyQty, remaining)} ${Math.min(copyQty, remaining) === 1 ? 'link' : 'links'}`}
            </button>
          </div>
          {copyMsg && (
            <p className="text-[11px]" style={{ color: 'var(--accent-text)' }} role="status">
              {copyMsg}
            </p>
          )}
        </div>
      )}

      {/* Lista expansível de links cadastrados */}
      {expanded && (
        <div
          className="rounded-b-2xl border-t px-4 py-3"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'color-mix(in srgb, var(--bg-elevated) 55%, transparent)',
          }}
        >
          {links.length > 6 && (
            <div className="relative mb-2.5">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filtrar nesta subcategoria..."
                className="input-field h-8 w-full rounded-lg pr-3 pl-8 text-xs"
              />
            </div>
          )}

          {filteredLinks.length === 0 ? (
            <p className="py-3 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              {links.length === 0
                ? 'Nenhum link cadastrado ainda. Cole seus links acima.'
                : 'Nenhum link corresponde ao filtro.'}
            </p>
          ) : (
            <ul className="max-h-64 space-y-1 overflow-y-auto pr-0.5">
              {filteredLinks.map((link) => {
                const blocked = isInCooldown(link.last_used_at, cooldownDays);
                return (
                  <li
                    key={link.id}
                    className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      opacity: link.is_active ? 1 : 0.55,
                    }}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: !link.is_active
                            ? 'var(--text-muted)'
                            : blocked
                              ? '#f59e0b'
                              : 'var(--accent)',
                        }}
                        title={
                          !link.is_active
                            ? 'Pausado'
                            : blocked
                              ? `Em bloqueio (${formatDateTimeBR(link.last_used_at)})`
                              : link.last_used_at
                                ? `Livre (último uso: ${formatDateTimeBR(link.last_used_at)})`
                                : 'Nunca usado'
                        }
                      />
                      <div className="min-w-0 flex-1">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={link.url}
                          className="block truncate font-mono text-[11px] hover:underline"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {link.url}
                        </a>
                        {copiedIds.has(link.id) && (
                          <span className="block text-[10px] font-medium" style={{ color: 'var(--accent-text)' }}>
                            ✓ copiado
                          </span>
                        )}
                        {link.note && (
                          <span
                            className="block truncate text-[10px]"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {link.note}
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className="hidden shrink-0 text-[10px] whitespace-nowrap tabular-nums sm:inline"
                      style={{
                        color: blocked ? 'var(--warn-text)' : 'var(--text-muted)',
                      }}
                    >
                      {!link.is_active
                        ? 'Pausado'
                        : formatRelativeUsage(link.last_used_at, true)}
                    </span>

                    <div className="flex shrink-0 items-center">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost flex h-7 w-7 items-center justify-center rounded-md"
                        title="Abrir link"
                        aria-label="Abrir link em nova aba"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onEditLink(link)}
                        className="btn-ghost flex h-7 w-7 items-center justify-center rounded-md"
                        title="Editar link"
                        aria-label="Editar link"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteLink(link)}
                        className="btn-ghost flex h-7 w-7 items-center justify-center rounded-md hover:text-rose-500"
                        title="Excluir link (esgotado/expirado)"
                        aria-label="Excluir link"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </article>
  );
};
