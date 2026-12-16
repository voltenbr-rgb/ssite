import React, { useEffect, useState } from 'react';
import { AlertTriangle, FileJson, RotateCcw, X } from 'lucide-react';
import type { BackupPreview, ImportMode, Niche, OfferLink, Subcategory } from '../types';
import { formatDateTimeBR } from '../utils/date';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

const ModalShell: React.FC<ModalShellProps> = ({
  title,
  subtitle,
  onClose,
  children,
  maxWidthClass = 'max-w-md',
}) => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`surface-pop animate-modal-in relative z-10 w-full ${maxWidthClass} rounded-2xl p-5 sm:p-6`}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="modal-title"
              className="text-base font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost -mt-1 -mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            aria-label="Fechar janela"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

/* ---- Modal: Criar / Renomear Nicho -------------------------------------- */
interface NicheModalProps {
  mode: 'create' | 'edit';
  initialName?: string;
  onClose: () => void;
  onSubmit: (name: string, initialSubcategories: string[]) => Promise<void>;
}

export const NicheModal: React.FC<NicheModalProps> = ({
  mode,
  initialName = '',
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState(initialName);
  const [subsText, setSubsText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Digite um nome para o nicho.');
      return;
    }
    setSaving(true);
    try {
      const subs =
        mode === 'create'
          ? subsText
              .split(/[\n,]/)
              .map((s) => s.trim())
              .filter(Boolean)
          : [];
      await onSubmit(name.trim(), subs);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar nicho.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      title={mode === 'create' ? 'Novo Nicho' : 'Renomear Nicho'}
      subtitle={
        mode === 'create'
          ? 'Crie um grupo principal para organizar suas subcategorias e listas diárias.'
          : 'Atualize o nome exibido para este nicho.'
      }
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="niche-name-input"
            className="mb-1.5 block text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            Nome do nicho
          </label>
          <input
            id="niche-name-input"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Casa & Cozinha, Automotivo, Camping..."
            className="input-field h-10 w-full rounded-lg px-3 text-sm"
            maxLength={60}
          />
        </div>

        {mode === 'create' && (
          <div>
            <label
              htmlFor="niche-subs-input"
              className="mb-1.5 block text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Subcategorias iniciais{' '}
              <span style={{ color: 'var(--text-muted)' }}>(opcional, uma por linha ou vírgula)</span>
            </label>
            <textarea
              id="niche-subs-input"
              rows={3}
              value={subsText}
              onChange={(e) => setSubsText(e.target.value)}
              placeholder={'Ex.:\nAirfryer\nPanelas\nOrganizadores'}
              className="input-field w-full resize-y rounded-lg px-3 py-2 text-sm"
            />
          </div>
        )}

        {error && (
          <p
            className="rounded-lg px-3 py-2 text-xs"
            style={{
              backgroundColor: 'var(--danger-soft)',
              border: '1px solid var(--danger-border)',
              color: 'var(--danger-text)',
            }}
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary h-9 rounded-lg px-3.5 text-xs">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary h-9 rounded-lg px-4 text-xs"
          >
            {mode === 'create' ? 'Criar Nicho' : 'Salvar Alterações'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* ---- Modal: Criar / Renomear Subcategoria ------------------------------- */
interface SubcategoryModalProps {
  mode: 'create' | 'edit';
  nicheName: string;
  initialName?: string;
  onClose: () => void;
  onSubmit: (name: string) => Promise<void>;
}

export const SubcategoryModal: React.FC<SubcategoryModalProps> = ({
  mode,
  nicheName,
  initialName = '',
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Digite um nome para a subcategoria.');
      return;
    }
    setSaving(true);
    try {
      await onSubmit(name.trim());
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar subcategoria.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      title={mode === 'create' ? 'Nova Subcategoria' : 'Renomear Subcategoria'}
      subtitle={`Nicho: ${nicheName}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="sub-name-input"
            className="mb-1.5 block text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            Nome da subcategoria
          </label>
          <input
            id="sub-name-input"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Esmerilhadeira, Red Dot, Lanternas..."
            className="input-field h-10 w-full rounded-lg px-3 text-sm"
            maxLength={60}
          />
        </div>

        {error && (
          <p
            className="rounded-lg px-3 py-2 text-xs"
            style={{
              backgroundColor: 'var(--danger-soft)',
              border: '1px solid var(--danger-border)',
              color: 'var(--danger-text)',
            }}
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary h-9 rounded-lg px-3.5 text-xs">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary h-9 rounded-lg px-4 text-xs"
          >
            {mode === 'create' ? 'Criar Subcategoria' : 'Salvar Nome'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* ---- Modal: Editar Link ------------------------------------------------- */
interface EditLinkModalProps {
  link: OfferLink;
  niches: Niche[];
  subcategories: Subcategory[];
  onClose: () => void;
  onSubmit: (patch: {
    url: string;
    note: string;
    subcategory_id: string;
    is_active: boolean;
    resetUsage: boolean;
  }) => Promise<void>;
}

export const EditLinkModal: React.FC<EditLinkModalProps> = ({
  link,
  niches,
  subcategories,
  onClose,
  onSubmit,
}) => {
  const [url, setUrl] = useState(link.url);
  const [note, setNote] = useState(link.note ?? '');
  const [subcategoryId, setSubcategoryId] = useState(link.subcategory_id);
  const [isActive, setIsActive] = useState(link.is_active);
  const [resetUsage, setResetUsage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSubmit({
        url,
        note,
        subcategory_id: subcategoryId,
        is_active: isActive,
        resetUsage,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar link.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      title="Editar Link"
      subtitle="Atualize a URL, mova de subcategoria ou libere o bloqueio de uso."
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="edit-link-url"
            className="mb-1.5 block text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            URL da oferta
          </label>
          <input
            id="edit-link-url"
            type="text"
            autoFocus
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="input-field h-10 w-full rounded-lg px-3 font-mono text-xs"
            placeholder="https://..."
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="edit-link-sub"
              className="mb-1.5 block text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Subcategoria
            </label>
            <select
              id="edit-link-sub"
              value={subcategoryId}
              onChange={(e) => setSubcategoryId(e.target.value)}
              className="input-field h-10 w-full rounded-lg px-2.5 text-xs"
            >
              {niches.map((niche) => {
                const subs = subcategories.filter((s) => s.niche_id === niche.id);
                if (subs.length === 0) return null;
                return (
                  <optgroup key={niche.id} label={niche.name}>
                    {subs.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-link-note"
              className="mb-1.5 block text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Nota curta <span style={{ color: 'var(--text-muted)' }}>(opcional)</span>
            </label>
            <input
              id="edit-link-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ex.: Loja oficial, 220V..."
              className="input-field h-10 w-full rounded-lg px-3 text-xs"
              maxLength={80}
            />
          </div>
        </div>

        <div
          className="flex flex-col gap-2.5 rounded-xl p-3"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <label className="flex cursor-pointer items-center justify-between gap-3 text-xs">
            <span>
              <span className="block font-medium" style={{ color: 'var(--text-primary)' }}>
                Link ativo nos sorteios
              </span>
              <span style={{ color: 'var(--text-muted)' }}>
                Desmarque para pausar temporariamente sem excluir.
              </span>
            </span>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
          </label>

          {link.last_used_at && (
            <div
              className="flex items-center justify-between gap-3 border-t pt-2.5 text-xs"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <span className="block" style={{ color: 'var(--text-secondary)' }}>
                  Último uso: {resetUsage ? 'Será zerado ao salvar' : formatDateTimeBR(link.last_used_at)}
                </span>
                <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Usado {link.use_count} {link.use_count === 1 ? 'vez' : 'vezes'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setResetUsage((prev) => !prev)}
                className="btn-secondary inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px]"
              >
                <RotateCcw className="h-3 w-3" />
                {resetUsage ? 'Manter data' : 'Liberar uso'}
              </button>
            </div>
          )}
        </div>

        {error && (
          <p
            className="rounded-lg px-3 py-2 text-xs"
            style={{
              backgroundColor: 'var(--danger-soft)',
              border: '1px solid var(--danger-border)',
              color: 'var(--danger-text)',
            }}
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary h-9 rounded-lg px-3.5 text-xs">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary h-9 rounded-lg px-4 text-xs"
          >
            Salvar Link
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* ---- Modal: Confirmação Destrutiva -------------------------------------- */
interface ConfirmModalProps {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'danger' | 'primary';
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  title,
  description,
  confirmLabel,
  tone = 'danger',
  onClose,
  onConfirm,
}) => {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell title={title} onClose={onClose} maxWidthClass="max-w-sm">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          {tone === 'danger' && (
            <span
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: 'var(--danger-soft)',
                color: 'var(--danger-text)',
              }}
            >
              <AlertTriangle className="h-4 w-4" />
            </span>
          )}
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {description}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary h-9 rounded-lg px-3.5 text-xs">
            Cancelar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleConfirm}
            className="h-9 rounded-lg px-4 text-xs font-semibold transition-colors disabled:opacity-50"
            style={
              tone === 'danger'
                ? { backgroundColor: 'var(--danger-solid)', color: '#ffffff' }
                : { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
            }
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

/* ---- Modal: Prévia de Importação JSON ----------------------------------- */
interface ImportBackupModalProps {
  preview: BackupPreview;
  onClose: () => void;
  onConfirm: (mode: ImportMode) => Promise<void>;
}

export const ImportBackupModal: React.FC<ImportBackupModalProps> = ({
  preview,
  onClose,
  onConfirm,
}) => {
  const [mode, setMode] = useState<ImportMode>('merge');
  const [busy, setBusy] = useState(false);

  const handleImport = async () => {
    setBusy(true);
    try {
      await onConfirm(mode);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell
      title="Importar Backup (.JSON)"
      subtitle="Confira o resumo do arquivo antes de restaurar os dados."
      onClose={onClose}
    >
      <div className="space-y-4">
        <div
          className="flex items-center gap-3 rounded-xl p-3"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-text)',
            }}
          >
            <FileJson className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
              {preview.fileName}
            </p>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {preview.exportedAt
                ? `Exportado em ${formatDateTimeBR(preview.exportedAt)}`
                : 'Arquivo validado com sucesso'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            { label: 'Nichos', value: preview.nichesCount },
            { label: 'Subcat.', value: preview.subcategoriesCount },
            { label: 'Links', value: preview.linksCount },
            { label: 'Listas', value: preview.historyCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg px-2 py-2.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div
                className="text-base font-semibold tabular-nums"
                style={{ color: 'var(--text-primary)' }}
              >
                {stat.value}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <label
            className="flex cursor-pointer items-start gap-2.5 rounded-xl p-3 text-xs transition-colors"
            style={{
              backgroundColor: mode === 'merge' ? 'var(--accent-soft)' : 'var(--bg-elevated)',
              border: `1px solid ${mode === 'merge' ? 'var(--accent-border)' : 'var(--border-subtle)'}`,
            }}
          >
            <input
              type="radio"
              name="import-mode"
              checked={mode === 'merge'}
              onChange={() => setMode('merge')}
              className="mt-0.5 accent-emerald-500"
            />
            <span>
              <span className="block font-semibold" style={{ color: 'var(--text-primary)' }}>
                Mesclar sem duplicar (recomendado)
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                Mantém seus dados atuais, adiciona links novos e preserva o último uso mais recente.
              </span>
            </span>
          </label>

          <label
            className="flex cursor-pointer items-start gap-2.5 rounded-xl p-3 text-xs transition-colors"
            style={{
              backgroundColor: mode === 'replace' ? 'var(--danger-soft)' : 'var(--bg-elevated)',
              border: `1px solid ${mode === 'replace' ? 'var(--danger-border)' : 'var(--border-subtle)'}`,
            }}
          >
            <input
              type="radio"
              name="import-mode"
              checked={mode === 'replace'}
              onChange={() => setMode('replace')}
              className="mt-0.5 accent-rose-500"
            />
            <span>
              <span className="block font-semibold" style={{ color: 'var(--text-primary)' }}>
                Substituir tudo
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                Apaga o banco atual deste navegador e restaura exatamente este backup.
              </span>
            </span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="btn-secondary h-9 rounded-lg px-3.5 text-xs">
            Cancelar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleImport}
            className="h-9 rounded-lg px-4 text-xs font-semibold disabled:opacity-50"
            style={
              mode === 'replace'
                ? { backgroundColor: 'var(--danger-solid)', color: '#ffffff' }
                : { backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }
            }
          >
            {mode === 'replace' ? 'Substituir Dados' : 'Mesclar Backup'}
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
