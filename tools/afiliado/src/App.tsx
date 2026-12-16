import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GeneratorView } from './components/GeneratorView';
import { Header } from './components/Header';
import { type ManagerSubTab, ManagerView } from './components/ManagerView';
import {
  ConfirmModal,
  EditLinkModal,
  ImportBackupModal,
  NicheModal,
  SubcategoryModal,
} from './components/Modals';
import { NichesView } from './components/NichesView';
import { ToastContainer } from './components/ToastContainer';
import {
  generateDailyList,
  pickReplacementLink,
  shuffleGeneratedItems,
} from './services/drawEngine';
import { AuthRequiredError, storageService } from './services/storageService';
import { LoginView } from './components/LoginView';
import type {
  ActiveTab,
  BackupPreview,
  BulkAddResult,
  CooldownDays,
  DatabaseSchema,
  GeneratedItem,
  GeneratedList,
  ImportMode,
  Niche,
  OfferLink,
  Subcategory,
  SwapMode,
  ThemeMode,
  ToastMessage,
} from './types';
import { copyTextToClipboard, createId } from './utils/url';

interface ConfirmDialogState {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'danger' | 'primary';
  onConfirm: () => Promise<void> | void;
}

export function App() {
  const [db, setDb] = useState<DatabaseSchema | null>(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [loadKey, setLoadKey] = useState(0);
  const [theme, setTheme] = useState<ThemeMode>(() => storageService.getTheme());
  const [activeTab, setActiveTab] = useState<ActiveTab>('generator');
  const [managerSubTab, setManagerSubTab] = useState<ManagerSubTab>('links');

  // Parâmetros do gerador e nicho selecionado
  const [selectedNicheId, setSelectedNicheId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(10);
  const [cooldownDays, setCooldownDays] = useState<CooldownDays>(10);
  const [generatedList, setGeneratedList] = useState<GeneratedList | null>(null);
  const lastSignatureByNicheRef = useRef<Map<string, string>>(new Map());

  // Ref sempre atualizada do banco para callbacks assíncronos (ex.: botão "Desfazer" no toast)
  const dbRef = useRef<DatabaseSchema | null>(null);
  useEffect(() => {
    dbRef.current = db;
  }, [db]);

  // Modais
  const [nicheModal, setNicheModal] = useState<
    { mode: 'create' } | { mode: 'edit'; niche: Niche } | null
  >(null);
  const [subModal, setSubModal] = useState<
    | { mode: 'create'; niche: Niche }
    | { mode: 'edit'; subcategory: Subcategory; nicheName: string }
    | null
  >(null);
  const [editingLink, setEditingLink] = useState<OfferLink | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [importPreview, setImportPreview] = useState<BackupPreview | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = createId('toast');
      const duration = toast.durationMs ?? (toast.actionLabel ? 5500 : 3600);
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      const timer = window.setTimeout(() => dismissToast(id), duration);
      toastTimersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  // Sincroniza classe `.dark` no <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    storageService.setTheme(theme);
  }, [theme]);

  // Carrega dados iniciais via StorageService
  useEffect(() => {
    let mounted = true;
    storageService
      .load()
      .then((loaded) => {
        if (!mounted) return;
        setDb(loaded);
        if (loaded.niches.length > 0) {
          setSelectedNicheId(loaded.niches[0].id);
        }
      })
      .catch((err) => {
        if (!mounted) return;
        if (err instanceof AuthRequiredError) {
          setNeedLogin(true);
          return;
        }
        pushToast({
          variant: 'error',
          title: 'Erro ao carregar dados',
          description: err instanceof Error ? err.message : 'Tente recarregar a página.',
        });
      });
    return () => {
      mounted = false;
    };
  }, [pushToast, loadKey]);

  // Outro aparelho salvou dados mais novos: atualiza a tela
  useEffect(
    () =>
      storageService.onRemoteChange((fresh) => {
        setDb(fresh);
        pushToast({ variant: 'info', title: 'Atualizado com o que foi salvo no outro aparelho' });
      }),
    [pushToast]
  );

  // Mantém o nicho selecionado válido quando nichos são adicionados/removidos
  useEffect(() => {
    if (!db) return;
    if (db.niches.length === 0) {
      if (selectedNicheId !== '') setSelectedNicheId('');
      return;
    }
    if (!db.niches.some((n) => n.id === selectedNicheId)) {
      setSelectedNicheId(db.niches[0].id);
    }
  }, [db, selectedNicheId]);

  // Sincroniza a lista gerada (rascunho) caso links/subcategorias sejam editados ou removidos
  const syncDraftWithDb = useCallback((nextDb: DatabaseSchema) => {
    setGeneratedList((prev) => {
      if (!prev) return null;
      const niche = nextDb.niches.find((n) => n.id === prev.nicheId);
      if (!niche) return null;

      const linkMap = new Map(nextDb.links.map((l) => [l.id, l]));
      const subMap = new Map(nextDb.subcategories.map((s) => [s.id, s]));

      const syncedItems: GeneratedItem[] = [];
      for (const item of prev.items) {
        const liveLink = linkMap.get(item.linkId);
        if (!liveLink || !liveLink.is_active) continue;
        const liveSub = subMap.get(liveLink.subcategory_id);
        if (!liveSub) continue;
        syncedItems.push({
          ...item,
          url: liveLink.url,
          canonicalUrl: liveLink.canonical_url,
          note: liveLink.note,
          subcategoryId: liveSub.id,
          subcategoryName: liveSub.name,
          colorIndex: liveSub.color_index,
        });
      }

      return {
        ...prev,
        nicheName: niche.name,
        items: syncedItems,
      };
    });
  }, []);

  const totalActiveLinks = useMemo(() => {
    if (!db) return 0;
    const activeSubIds = new Set(
      db.subcategories.filter((s) => s.is_active).map((s) => s.id)
    );
    return db.links.filter((l) => l.is_active && activeSubIds.has(l.subcategory_id)).length;
  }, [db]);

  const hasUnconfirmedDraft = Boolean(
    generatedList && generatedList.items.some((item) => !item.isConfirmed)
  );

  // ---- Ações de Tema & Backup ---------------------------------------------
  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleExportJson = () => {
    if (!db) return;
    const { json, fileName } = storageService.exportToJson(db);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    pushToast({
      variant: 'success',
      title: 'Backup exportado',
      description: `${fileName} (${db.links.length} links salvos).`,
    });
  };

  const handleImportFileSelected = async (file: File) => {
    try {
      const text = await file.text();
      const preview = storageService.parseBackupFile(text, file.name);
      setImportPreview(preview);
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Falha ao ler backup',
        description: err instanceof Error ? err.message : 'Arquivo JSON inválido.',
      });
    }
  };

  const handleConfirmImport = async (mode: ImportMode) => {
    if (!db || !importPreview) return;
    try {
      const next = await storageService.importBackup(db, importPreview.data, mode);
      setDb(next);
      if (mode === 'replace') {
        setGeneratedList(null);
        setSelectedNicheId(next.niches[0]?.id ?? '');
      } else {
        syncDraftWithDb(next);
      }
      pushToast({
        variant: 'success',
        title: mode === 'replace' ? 'Backup restaurado' : 'Backup mesclado com sucesso',
        description: `${next.niches.length} nichos e ${next.links.length} links disponíveis.`,
      });
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Erro ao importar backup',
        description: err instanceof Error ? err.message : 'Tente novamente.',
      });
    }
  };

  // ---- Ações de Cópia -----------------------------------------------------
  const handleCopyLinksOnly = async (urls: string[], customDescription?: string) => {
    const text = urls.join('\n');
    const ok = await copyTextToClipboard(text);
    if (ok) {
      pushToast({
        variant: 'success',
        title: 'Copiado para a área de transferência',
        description:
          customDescription ??
          `${urls.length} ${urls.length === 1 ? 'link limpo pronto' : 'links limpos prontos'} para colar.`,
      });
    } else {
      pushToast({
        variant: 'error',
        title: 'Não foi possível copiar automaticamente',
        description: 'Use "Ver texto puro" abaixo da lista para copiar com Ctrl+C.',
      });
    }
    return ok;
  };

  // ---- Motor de Sorteio ---------------------------------------------------
  const handleGenerateList = () => {
    if (!db) return;
    const niche = db.niches.find((n) => n.id === selectedNicheId) ?? db.niches[0];
    if (!niche) return;

    const prevSig = lastSignatureByNicheRef.current.get(niche.id);
    const list = generateDailyList({
      niche,
      subcategories: db.subcategories,
      links: db.links,
      requestedCount: quantity,
      cooldownDays,
      previousSequenceSignature: prevSig,
    });

    if (list.items.length === 0) {
      pushToast({
        variant: 'warning',
        title: 'Nenhum link ativo disponível',
        description: `Cadastre ou reative links em "${niche.name}" para gerar uma lista.`,
      });
      return;
    }

    lastSignatureByNicheRef.current.set(niche.id, list.sequenceSignature);
    setGeneratedList(list);

    const reused = list.items.filter((i) => i.isReused).length;
    if (reused > 0) {
      pushToast({
        variant: 'warning',
        title: 'Lista gerada com reutilização',
        description: `Alguns links foram reutilizados pois o estoque inédito acabou (${reused} de ${list.items.length}).`,
      });
    } else {
      pushToast({
        variant: 'success',
        title: 'Lista do dia gerada',
        description: `${list.items.length} links balanceados de "${niche.name}".`,
      });
    }
  };

  const handleReshuffle = () => {
    setGeneratedList((prev) => {
      if (!prev || prev.items.length < 2) return prev;
      const nextItems = shuffleGeneratedItems(prev.items, prev.sequenceSignature);
      const nextSig = nextItems.map((i) => i.subcategoryId).join('|');
      lastSignatureByNicheRef.current.set(prev.nicheId, nextSig);
      return { ...prev, items: nextItems, sequenceSignature: nextSig };
    });
    pushToast({
      variant: 'info',
      title: 'Ordem embaralhada',
      durationMs: 2200,
    });
  };

  const handleConfirmList = async () => {
    if (!db || !generatedList) return;
    const pendingItems = generatedList.items.filter((item) => !item.isConfirmed);
    if (pendingItems.length === 0) return;

    try {
      const isInitialConfirm = generatedList.confirmedAt === null;
      const { db: nextDb, usedAt } = await storageService.markLinksAsUsed(
        db,
        pendingItems.map((i) => i.linkId),
        isInitialConfirm
          ? {
              nicheId: generatedList.nicheId,
              nicheName: generatedList.nicheName,
              cooldownDays: generatedList.cooldownDays,
              items: generatedList.items.map((item) => ({
                link_id: item.linkId,
                url: item.url,
                subcategory_id: item.subcategoryId,
                subcategory_name: item.subcategoryName,
                was_reused: item.isReused,
              })),
            }
          : undefined
      );

      setDb(nextDb);
      setGeneratedList((prev) =>
        prev
          ? {
              ...prev,
              confirmedAt: prev.confirmedAt ?? usedAt,
              items: prev.items.map((item) => ({ ...item, isConfirmed: true })),
            }
          : null
      );

      pushToast({
        variant: 'success',
        title: 'Links marcados como usados',
        description: `${pendingItems.length} ${pendingItems.length === 1 ? 'link bloqueado' : 'links bloqueados'} por ${generatedList.cooldownDays} dias.`,
      });
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Erro ao confirmar lista',
        description: err instanceof Error ? err.message : 'Tente novamente.',
      });
    }
  };

  const handleSwapItem = async (item: GeneratedItem, mode: SwapMode) => {
    if (!db || !generatedList) return;

    const subcategory = db.subcategories.find((s) => s.id === item.subcategoryId);
    const oldLink = db.links.find((l) => l.id === item.linkId);

    const replacement = pickReplacementLink({
      currentItem: item,
      currentListItems: generatedList.items,
      skippedLinkIds: generatedList.skippedLinkIds,
      subcategory,
      allLinks: db.links,
      cooldownDays: generatedList.cooldownDays,
    });

    // Se o usuário só pediu para trocar e não existe outro link na subcategoria
    if (!replacement && mode === 'replace-only') {
      pushToast({
        variant: 'warning',
        title: 'Sem substituto disponível',
        description: `Não há outro link ativo em "${item.subcategoryName}" fora desta lista.`,
      });
      return;
    }

    let workingDb = db;
    try {
      if (mode === 'mark-used') {
        const res = await storageService.markLinksAsUsed(workingDb, [item.linkId]);
        workingDb = res.db;
        setDb(workingDb);
      } else if (mode === 'delete-old') {
        workingDb = await storageService.deleteLinks(workingDb, [item.linkId]);
        setDb(workingDb);
      }
    } catch (err) {
      pushToast({
        variant: 'error',
        title: 'Erro ao atualizar link anterior',
        description: err instanceof Error ? err.message : 'Tente novamente.',
      });
      return;
    }

    if (replacement) {
      setGeneratedList((prev) => {
        if (!prev) return null;
        const nextSkipped = replacement.recycledFromSkipped
          ? [item.linkId]
          : Array.from(new Set([...prev.skippedLinkIds, item.linkId]));
        return {
          ...prev,
          skippedLinkIds: nextSkipped,
          items: prev.items.map((row) =>
            row.slotId === item.slotId ? replacement.item : row
          ),
        };
      });

      const detailParts: string[] = [];
      if (mode === 'mark-used') detailParts.push('Anterior marcado como usado.');
      if (mode === 'delete-old') detailParts.push('Link anterior excluído do banco.');
      if (replacement.item.isReused) {
        detailParts.push('Substituto reutilizado (mais antigo em bloqueio).');
      } else if (replacement.recycledFromSkipped) {
        detailParts.push('Ciclo de opções desta subcategoria reiniciado.');
      }

      pushToast({
        variant: replacement.item.isReused ? 'warning' : 'success',
        title: 'Link substituído',
        description:
          detailParts.join(' ') || `Novo item escolhido de "${item.subcategoryName}".`,
        actionLabel: mode === 'delete-old' && oldLink ? 'Desfazer exclusão' : undefined,
        onAction:
          mode === 'delete-old' && oldLink
            ? () => {
                const latest = dbRef.current;
                if (!latest) return;
                void storageService.restoreLinks(latest, [oldLink]).then((restored) => {
                  setDb(restored);
                  pushToast({ variant: 'info', title: 'Link restaurado no banco' });
                });
              }
            : undefined,
      });
    } else {
      // Não havia substituto, mas o usuário pediu para marcar como usado ou excluir o antigo
      setGeneratedList((prev) =>
        prev ? { ...prev, items: prev.items.filter((r) => r.slotId !== item.slotId) } : null
      );
      pushToast({
        variant: 'warning',
        title: mode === 'delete-old' ? 'Link excluído' : 'Link marcado como usado',
        description: `Removido da lista pois não havia outro link disponível em "${item.subcategoryName}".`,
      });
    }
  };

  const handleRemoveFromDraft = (slotId: string) => {
    setGeneratedList((prev) =>
      prev ? { ...prev, items: prev.items.filter((i) => i.slotId !== slotId) } : null
    );
    pushToast({
      variant: 'info',
      title: 'Item removido da lista de hoje',
      description: 'O link continua salvo normalmente no seu banco.',
      durationMs: 2600,
    });
  };

  // ---- CRUD: Nichos & Subcategorias ---------------------------------------
  const handleCreateNiche = async (name: string, initialSubs: string[]) => {
    if (!db) return;
    const { db: next, niche } = await storageService.createNiche(db, name, initialSubs);
    setDb(next);
    setSelectedNicheId(niche.id);
    pushToast({
      variant: 'success',
      title: 'Nicho criado',
      description: `"${niche.name}" já está pronto para receber links.`,
    });
  };

  const handleRenameNiche = async (nicheId: string, name: string) => {
    if (!db) return;
    const next = await storageService.renameNiche(db, nicheId, name);
    setDb(next);
    syncDraftWithDb(next);
    pushToast({ variant: 'success', title: 'Nicho renomeado' });
  };

  const handleRequestDeleteNiche = (niche: Niche) => {
    if (!db) return;
    const count = db.links.filter((l) => l.niche_id === niche.id).length;
    setConfirmDialog({
      title: `Excluir "${niche.name}"?`,
      description: `Todas as subcategorias e ${count} ${count === 1 ? 'link cadastrado' : 'links cadastrados'} neste nicho serão removidos permanentemente. Faça um backup JSON antes se quiser guardar uma cópia.`,
      confirmLabel: 'Excluir Nicho',
      tone: 'danger',
      onConfirm: async () => {
        const current = dbRef.current;
        if (!current) return;
        const next = await storageService.deleteNiche(current, niche.id);
        setDb(next);
        syncDraftWithDb(next);
        pushToast({ variant: 'info', title: `Nicho "${niche.name}" excluído` });
      },
    });
  };

  const handleCreateSubcategory = async (nicheId: string, name: string) => {
    if (!db) return;
    const { db: next, subcategory } = await storageService.createSubcategory(db, nicheId, name);
    setDb(next);
    pushToast({
      variant: 'success',
      title: 'Subcategoria criada',
      description: `Caixinha "${subcategory.name}" adicionada.`,
    });
  };

  const handleRenameSubcategory = async (subcategoryId: string, name: string) => {
    if (!db) return;
    const next = await storageService.updateSubcategory(db, subcategoryId, { name });
    setDb(next);
    syncDraftWithDb(next);
    pushToast({ variant: 'success', title: 'Subcategoria renomeada' });
  };

  const handleToggleSubcategoryActive = async (subcategory: Subcategory) => {
    if (!db) return;
    const nextActive = !subcategory.is_active;
    const next = await storageService.updateSubcategory(db, subcategory.id, {
      is_active: nextActive,
    });
    setDb(next);
    pushToast({
      variant: 'info',
      title: nextActive ? 'Subcategoria reativada' : 'Subcategoria pausada',
      description: nextActive
        ? `"${subcategory.name}" voltará a entrar nos sorteios.`
        : `"${subcategory.name}" ficará fora dos próximos sorteios.`,
    });
  };

  const handleRequestDeleteSubcategory = (subcategory: Subcategory) => {
    if (!db) return;
    const count = db.links.filter((l) => l.subcategory_id === subcategory.id).length;
    setConfirmDialog({
      title: `Excluir "${subcategory.name}"?`,
      description:
        count > 0
          ? `Esta ação apagará a subcategoria e seus ${count} ${count === 1 ? 'link salvo' : 'links salvos'}.`
          : 'Esta subcategoria está vazia e será removida do nicho.',
      confirmLabel: 'Excluir Subcategoria',
      tone: 'danger',
      onConfirm: async () => {
        const current = dbRef.current;
        if (!current) return;
        const next = await storageService.deleteSubcategory(current, subcategory.id);
        setDb(next);
        syncDraftWithDb(next);
        pushToast({ variant: 'info', title: `Subcategoria "${subcategory.name}" excluída` });
      },
    });
  };

  // ---- CRUD: Links --------------------------------------------------------
  const handleSaveBulkLinks = async (
    subcategoryId: string,
    rawText: string,
    note?: string
  ): Promise<BulkAddResult> => {
    const current = dbRef.current;
    if (!current) {
      return {
        added: [],
        duplicatesExisting: [],
        duplicatesInBatch: [],
        invalidLines: [],
        crossSubcategoryWarnings: [],
      };
    }

    const { db: next, result } = await storageService.addLinksBulk(
      current,
      subcategoryId,
      rawText,
      note
    );
    setDb(next);

    const dupes = result.duplicatesExisting.length + result.duplicatesInBatch.length;
    const invalid = result.invalidLines.length;

    if (result.added.length > 0) {
      const notes: string[] = [];
      if (dupes > 0) notes.push(`${dupes} duplicado(s) ignorado(s)`);
      if (invalid > 0) notes.push(`${invalid} linha(s) inválida(s)`);
      if (result.crossSubcategoryWarnings.length > 0) {
        notes.push(
          `${result.crossSubcategoryWarnings.length} também existe(m) em outra subcategoria`
        );
      }
      pushToast({
        variant: dupes > 0 || invalid > 0 ? 'warning' : 'success',
        title: 'Links salvos com sucesso',
        description:
          `${result.added.length} ${result.added.length === 1 ? 'link adicionado' : 'links adicionados'}.` +
          (notes.length > 0 ? ` (${notes.join(' · ')})` : ''),
      });
    } else if (dupes > 0) {
      pushToast({
        variant: 'warning',
        title: 'Link(s) já cadastrado(s)',
        description: `${dupes} ${dupes === 1 ? 'link duplicado foi ignorado' : 'links duplicados foram ignorados'} nesta subcategoria.`,
      });
    } else if (invalid > 0) {
      pushToast({
        variant: 'error',
        title: 'Nenhum link válido encontrado',
        description: 'Verifique se as linhas contêm URLs válidas (ex.: https://loja.com.br/...).',
      });
    }

    return result;
  };

  const handleUpdateLink = async (
    linkId: string,
    patch: {
      url: string;
      note: string;
      subcategory_id: string;
      is_active: boolean;
      resetUsage: boolean;
    }
  ) => {
    if (!db) return;
    const next = await storageService.updateLink(db, linkId, patch);
    setDb(next);
    syncDraftWithDb(next);
    pushToast({ variant: 'success', title: 'Link atualizado' });
  };

  const handleDeleteSingleLink = async (link: OfferLink) => {
    const current = dbRef.current;
    if (!current) return;
    const next = await storageService.deleteLinks(current, [link.id]);
    setDb(next);
    syncDraftWithDb(next);
    pushToast({
      variant: 'info',
      title: 'Link excluído',
      description: 'Removido do banco de ofertas.',
      actionLabel: 'Desfazer',
      onAction: () => {
        const latest = dbRef.current;
        if (!latest) return;
        void storageService.restoreLinks(latest, [link]).then((restored) => {
          setDb(restored);
          pushToast({ variant: 'success', title: 'Link restaurado' });
        });
      },
    });
  };

  const handleRequestDeleteLinksBulk = (linkIds: string[]) => {
    if (linkIds.length === 0) return;
    setConfirmDialog({
      title: `Excluir ${linkIds.length} ${linkIds.length === 1 ? 'link' : 'links'}?`,
      description:
        'Os links selecionados serão removidos do banco e não participarão mais dos sorteios.',
      confirmLabel: `Excluir (${linkIds.length})`,
      tone: 'danger',
      onConfirm: async () => {
        const current = dbRef.current;
        if (!current) return;
        const removed = current.links.filter((l) => linkIds.includes(l.id));
        const next = await storageService.deleteLinks(current, linkIds);
        setDb(next);
        syncDraftWithDb(next);
        pushToast({
          variant: 'info',
          title: `${removed.length} ${removed.length === 1 ? 'link excluído' : 'links excluídos'}`,
          actionLabel: 'Desfazer',
          onAction: () => {
            const latest = dbRef.current;
            if (!latest) return;
            void storageService.restoreLinks(latest, removed).then((restored) => {
              setDb(restored);
              pushToast({ variant: 'success', title: 'Links restaurados' });
            });
          },
        });
      },
    });
  };

  const handleResetLinksUsage = async (linkIds: string[]) => {
    const current = dbRef.current;
    if (!current || linkIds.length === 0) return;
    const next = await storageService.resetLinksUsage(current, linkIds);
    setDb(next);
    pushToast({
      variant: 'success',
      title: 'Bloqueio liberado',
      description: `${linkIds.length} ${linkIds.length === 1 ? 'link voltou' : 'links voltaram'} ao estoque inédito.`,
    });
  };

  const handleDeleteHistoryBatch = async (batchId: string) => {
    const current = dbRef.current;
    if (!current) return;
    const next = await storageService.deleteHistoryBatch(current, batchId);
    setDb(next);
    pushToast({ variant: 'info', title: 'Registro removido do histórico' });
  };

  const handleRequestResetAllUsage = () => {
    if (!db) return;
    const usedIds = db.links.filter((l) => l.last_used_at !== null).map((l) => l.id);
    if (usedIds.length === 0) return;
    setConfirmDialog({
      title: 'Liberar todos os bloqueios?',
      description: `A data de último uso (last_used_at) de ${usedIds.length} links será limpa. Nenhum link será apagado.`,
      confirmLabel: 'Liberar Tudo',
      tone: 'primary',
      onConfirm: () => handleResetLinksUsage(usedIds),
    });
  };

  const handleRequestResetSeed = () => {
    setConfirmDialog({
      title: 'Recomeçar do zero?',
      description:
        'Isso apaga todos os seus links e o histórico e volta aos dois nichos iniciais ("Airsoft & Tático" e "Ferramentas & Construção"), vazios. Exporte um backup JSON antes se quiser guardar uma cópia.',
      confirmLabel: 'Recomeçar',
      tone: 'danger',
      onConfirm: async () => {
        const seeded = await storageService.resetToSeed();
        setDb(seeded);
        setGeneratedList(null);
        setSelectedNicheId(seeded.niches[0]?.id ?? '');
        pushToast({
          variant: 'success',
          title: 'Tudo recomeçado do zero',
        });
      },
    });
  };

  if (needLogin) {
    return (
      <LoginView
        onDone={() => {
          setNeedLogin(false);
          setLoadKey((k) => k + 1);
        }}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        totalActiveLinks={totalActiveLinks}
        hasUnconfirmedDraft={hasUnconfirmedDraft}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onExportJson={handleExportJson}
        onImportFileSelected={(file) => void handleImportFileSelected(file)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-7">
        {!db ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="surface-card h-96 animate-pulse rounded-2xl lg:col-span-4" />
            <div className="surface-card h-96 animate-pulse rounded-2xl lg:col-span-8" />
          </div>
        ) : activeTab === 'generator' ? (
          <GeneratorView
            niches={db.niches}
            subcategories={db.subcategories}
            links={db.links}
            history={db.history}
            selectedNicheId={selectedNicheId}
            onSelectNiche={setSelectedNicheId}
            quantity={quantity}
            onChangeQuantity={setQuantity}
            cooldownDays={cooldownDays}
            onChangeCooldownDays={setCooldownDays}
            generatedList={generatedList}
            onGenerate={handleGenerateList}
            onReshuffle={handleReshuffle}
            onCopyLinksOnly={handleCopyLinksOnly}
            onConfirmList={handleConfirmList}
            onSwapItem={handleSwapItem}
            onRemoveFromDraft={handleRemoveFromDraft}
            onGoToNiches={(nicheId) => {
              if (nicheId) setSelectedNicheId(nicheId);
              setActiveTab('niches');
            }}
            onGoToHistory={() => {
              setManagerSubTab('history');
              setActiveTab('manager');
            }}
            onOpenCreateNiche={() => setNicheModal({ mode: 'create' })}
          />
        ) : activeTab === 'niches' ? (
          <NichesView
            niches={db.niches}
            subcategories={db.subcategories}
            links={db.links}
            selectedNicheId={selectedNicheId}
            cooldownDays={cooldownDays}
            onSelectNiche={setSelectedNicheId}
            onOpenCreateNiche={() => setNicheModal({ mode: 'create' })}
            onOpenRenameNiche={(niche) => setNicheModal({ mode: 'edit', niche })}
            onDeleteNiche={handleRequestDeleteNiche}
            onOpenCreateSubcategory={(niche) => setSubModal({ mode: 'create', niche })}
            onOpenRenameSubcategory={(subcategory) => {
              const parent = db.niches.find((n) => n.id === subcategory.niche_id);
              setSubModal({
                mode: 'edit',
                subcategory,
                nicheName: parent?.name ?? '',
              });
            }}
            onToggleSubcategoryActive={(sub) => void handleToggleSubcategoryActive(sub)}
            onDeleteSubcategory={handleRequestDeleteSubcategory}
            onSaveBulkLinks={(subId, raw) => handleSaveBulkLinks(subId, raw)}
            onEditLink={(link) => setEditingLink(link)}
            onDeleteLink={(link) => void handleDeleteSingleLink(link)}
            onGoToGenerate={(nicheId) => {
              setSelectedNicheId(nicheId);
              setActiveTab('generator');
            }}
          />
        ) : (
          <ManagerView
            niches={db.niches}
            subcategories={db.subcategories}
            links={db.links}
            history={db.history}
            cooldownDays={cooldownDays}
            storageDriver={storageService.driver}
            initialSubTab={managerSubTab}
            onChangeSubTab={setManagerSubTab}
            onQuickAddLinks={handleSaveBulkLinks}
            onEditLink={(link) => setEditingLink(link)}
            onDeleteLink={(link) => void handleDeleteSingleLink(link)}
            onDeleteLinksBulk={handleRequestDeleteLinksBulk}
            onResetLinksUsage={handleResetLinksUsage}
            onCopyLinksOnly={handleCopyLinksOnly}
            onDeleteHistoryBatch={(id) => void handleDeleteHistoryBatch(id)}
            onRequestResetSeed={handleRequestResetSeed}
            onRequestResetAllUsage={handleRequestResetAllUsage}
          />
        )}
      </main>

      <footer
        className="border-t py-4 text-center text-[11px]"
        style={{
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
          <span>Gerador de Listas de Ofertas &amp; Curadoria de Links</span>
          <span>Dados salvos na sua conta do ssite · iguais no computador e no celular</span>
        </div>
      </footer>

      {/* Modais */}
      {nicheModal && (
        <NicheModal
          mode={nicheModal.mode}
          initialName={nicheModal.mode === 'edit' ? nicheModal.niche.name : ''}
          onClose={() => setNicheModal(null)}
          onSubmit={(name, subs) =>
            nicheModal.mode === 'create'
              ? handleCreateNiche(name, subs)
              : handleRenameNiche(nicheModal.niche.id, name)
          }
        />
      )}

      {subModal && (
        <SubcategoryModal
          mode={subModal.mode}
          nicheName={subModal.mode === 'create' ? subModal.niche.name : subModal.nicheName}
          initialName={subModal.mode === 'edit' ? subModal.subcategory.name : ''}
          onClose={() => setSubModal(null)}
          onSubmit={(name) =>
            subModal.mode === 'create'
              ? handleCreateSubcategory(subModal.niche.id, name)
              : handleRenameSubcategory(subModal.subcategory.id, name)
          }
        />
      )}

      {editingLink && db && (
        <EditLinkModal
          link={editingLink}
          niches={db.niches}
          subcategories={db.subcategories}
          onClose={() => setEditingLink(null)}
          onSubmit={(patch) => handleUpdateLink(editingLink.id, patch)}
        />
      )}

      {confirmDialog && (
        <ConfirmModal
          title={confirmDialog.title}
          description={confirmDialog.description}
          confirmLabel={confirmDialog.confirmLabel}
          tone={confirmDialog.tone}
          onClose={() => setConfirmDialog(null)}
          onConfirm={confirmDialog.onConfirm}
        />
      )}

      {importPreview && (
        <ImportBackupModal
          preview={importPreview}
          onClose={() => setImportPreview(null)}
          onConfirm={handleConfirmImport}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
