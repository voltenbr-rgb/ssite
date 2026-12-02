"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AdminMessage, EventSettings, MessageStatus, ModerationMode } from "@/lib/constants";
import { ApiError, painelFetch } from "@/lib/client/util";
import { BookTab } from "./BookTab";
import { LinksTab } from "./LinksTab";
import { MessagesTab, type MessagePatch } from "./MessagesTab";
import { WallSettingsTab } from "./WallSettingsTab";
import { QrTab } from "./QrTab";

const API = "/api/mural/admin";
const toLogin = () => location.replace("/entrar");

type Tab = "mensagens" | "telao" | "qr" | "links" | "livro";
const TABS: { k: Tab; label: string; icon: string }[] = [
  { k: "mensagens", label: "Mensagens", icon: "💌" },
  { k: "telao", label: "Telão", icon: "📺" },
  { k: "qr", label: "QR Code", icon: "▦" },
  { k: "links", label: "Links", icon: "🔗" },
  { k: "livro", label: "Livro PDF", icon: "📖" },
];

export function Painel() {
  const [auth, setAuth] = useState<"checking" | "out" | "in">("checking");
  const [settings, setSettings] = useState<EventSettings | null>(null);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [tab, setTab] = useState<Tab>("mensagens");
  const [toast, setToast] = useState<{ text: string; kind: "ok" | "err" } | null>(null);
  const [offline, setOffline] = useState(false);
  const [notMural, setNotMural] = useState(false);
  const toastT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const notify = useCallback((text: string, kind: "ok" | "err" = "ok") => {
    setToast({ text, kind });
    clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const handleErr = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) return toLogin();
      notify(err instanceof Error ? err.message : "Algo deu errado.", "err");
    },
    [notify],
  );

  const load = useCallback(
    async (silent = false) => {
      try {
        const res = await painelFetch(API);
        const data = (await res.json()) as { settings: EventSettings; messages: AdminMessage[] };
        setSettings(data.settings);
        setMessages(data.messages);
        setAuth("in");
        setOffline(false);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) toLogin();
        else if (err instanceof ApiError && err.status === 409) {
          setNotMural(true);
          setAuth("out");
        } else if (err instanceof ApiError && err.status === 0) {
          setOffline(true);
          if (!silent) setAuth((a) => (a === "checking" ? "out" : a));
        } else if (!silent) handleErr(err);
      }
    },
    [handleErr],
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (auth !== "in") return;
    const t = setInterval(() => load(true), 8000);
    return () => clearInterval(t);
  }, [auth, load]);

  const saveSettings = useCallback(
    async (patch: Record<string, unknown>, successMessage = "Configurações salvas ✓") => {
      try {
        const res = await painelFetch(API, { method: "PATCH", body: JSON.stringify(patch) });
        const data = (await res.json()) as { settings: EventSettings };
        setSettings(data.settings);
        if (patch.approvePending) await load(true);
        notify(successMessage);
      } catch (err) {
        handleErr(err);
        throw err;
      }
    },
    [load, notify, handleErr],
  );

  const setMode = async (mode: ModerationMode) => {
    if (!settings || settings.moderationMode === mode) return;
    const pending = messages.filter((m) => m.status === "pending").length;
    let approvePending = false;
    if (mode === "auto" && pending > 0) {
      approvePending = confirm(`Há ${pending} mensagem(ns) pendente(s). Deseja aprová-las agora também?`);
    }
    setSettings({ ...settings, moderationMode: mode });
    await saveSettings({ moderationMode: mode, approvePending }).catch(() => load(true));
  };

  const updateMsg = async (id: number, patch: MessagePatch) => {
    const prev = messages;
    // atualização otimista (o prazo de saída é confirmado pela resposta do servidor)
    const { expiresInMinutes: _exp, ...optimistic } = patch;
    setMessages((ms) => ms.map((m) => (m.id === id ? { ...m, ...optimistic } : m)));
    try {
      const res = await painelFetch(`${API}/messages/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
      const data = (await res.json()) as { message: AdminMessage };
      setMessages((ms) => ms.map((m) => (m.id === id ? data.message : m)));
      notify(
        patch.status === "approved"
          ? "Aprovada — já vai para o telão ✨"
          : patch.status === "hidden"
            ? "Ocultada do telão"
            : "expiresInMinutes" in patch
              ? patch.expiresInMinutes
                ? "Combinado — ela sai do telão no horário marcado ⏳"
                : "Mensagem de volta ao telão"
              : "displaySeconds" in patch
                ? "Tempo no telão atualizado ⏱"
                : patch.favorite
                  ? "Adicionada às favoritas ♥"
                  : "Atualizada",
      );
    } catch (err) {
      setMessages(prev);
      handleErr(err);
    }
  };

  const deleteMsg = async (id: number) => {
    const prev = messages;
    setMessages((ms) => ms.filter((m) => m.id !== id));
    try {
      await painelFetch(`${API}/messages/${id}`, { method: "DELETE" });
      notify("Mensagem excluída");
    } catch (err) {
      setMessages(prev);
      handleErr(err);
    }
  };

  if (auth === "checking") {
    return (
      <main className="paper flex min-h-dvh items-center justify-center">
        <p className="font-display animate-pulse text-2xl italic text-muted">Abrindo o painel…</p>
      </main>
    );
  }
  if (auth === "out" || !settings) {
    return (
      <main className="paper flex min-h-dvh items-center justify-center px-6 text-center">
        <div>
          <p className="font-display text-2xl italic text-muted">
            {notMural ? "A página aberta no painel não é um mural." : "Não foi possível abrir o painel do mural."}
          </p>
          <a href="/painel" className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-ivory">Voltar ao painel</a>
        </div>
      </main>
    );
  }

  const pendingCount = messages.filter((m) => m.status === "pending").length;
  const manual = settings.moderationMode === "manual";

  return (
    <main className="paper min-h-dvh pb-28 sm:pb-12">
      <header className="sticky top-0 z-30 border-b border-cream/80 bg-ivory/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.35em] text-gold-dark">Painel da noiva</p>
            <h1 className="font-script truncate text-4xl leading-none">{settings.brideName}</h1>
          </div>
          <div className="flex items-center gap-2">
            {offline && <span className="rounded-full bg-rose/10 px-3 py-1 text-xs text-rose">sem conexão</span>}
            <a
              href={settings.wallUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden rounded-full border border-cream px-4 py-2 text-sm transition hover:border-gold sm:inline-block"
            >
              Abrir telão ↗
            </a>
            <a href="/painel" className="rounded-full border border-cream px-3 py-2 text-sm transition hover:border-gold sm:px-4">
              ← <span className="hidden sm:inline">Painel </span>ssite
            </a>
          </div>
        </div>
        <nav className="mx-auto hidden max-w-7xl gap-1 px-4 sm:flex sm:px-6">
          {TABS.map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k)}
              className={`relative px-4 py-3 text-sm transition ${tab === t.k ? "text-ink" : "text-muted hover:text-ink"}`}
            >
              {t.label}
              {t.k === "mensagens" && pendingCount > 0 && (
                <span className="ml-1.5 rounded-full bg-rose px-1.5 py-0.5 text-[10px] text-white">{pendingCount}</span>
              )}
              {tab === t.k && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gold" />}
            </button>
          ))}
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {/* Moderação */}
        <section className="mb-6 flex flex-col gap-4 rounded-3xl border border-cream bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-2xl">Moderação</h2>
            <p className="text-sm text-muted">
              {manual
                ? "Novas mensagens entram como pendentes até você aprovar."
                : "Novas mensagens vão direto para o telão."}
              {pendingCount > 0 && <b className="text-rose"> · {pendingCount} aguardando aprovação</b>}
            </p>
          </div>
          <div className="grid grid-cols-2 rounded-full border border-cream bg-ivory p-1 text-sm">
            <button
              onClick={() => setMode("auto")}
              className={`rounded-full px-4 py-2.5 transition ${!manual ? "bg-ink text-ivory shadow" : "text-muted hover:text-ink"}`}
            >
              ⚡ Automática
            </button>
            <button
              onClick={() => setMode("manual")}
              className={`rounded-full px-4 py-2.5 transition ${manual ? "bg-ink text-ivory shadow" : "text-muted hover:text-ink"}`}
            >
              ✋ Aprovação manual
            </button>
          </div>
        </section>

        <div key={tab} className="animate-fade-in">
          {tab === "mensagens" && (
            <MessagesTab messages={messages} defaultSeconds={settings.wallSeconds} onUpdate={updateMsg} onDelete={deleteMsg} />
          )}
          {tab === "telao" && <WallSettingsTab config={settings} onSave={saveSettings} />}
          {tab === "qr" && (
            <QrTab
              guestUrl={settings.guestUrl}
              brideName={settings.brideName}
              callText={settings.qrCallText}
              onSaveCallText={(t) => saveSettings({ qrCallText: t })}
            />
          )}
          {tab === "links" && <LinksTab guestUrl={settings.guestUrl} wallUrl={settings.wallUrl} />}
          {tab === "livro" && <BookTab settings={settings} messages={messages} onSave={saveSettings} />}
        </div>
      </div>

      {/* Navegação inferior no celular */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-cream bg-ivory/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
        {TABS.map((t) => (
          <button key={t.k} onClick={() => setTab(t.k)} className={`relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] ${tab === t.k ? "text-ink" : "text-muted"}`}>
            <span className="text-lg leading-none">{t.icon}</span>
            {t.label}
            {t.k === "mensagens" && pendingCount > 0 && (
              <span className="absolute right-[22%] top-1.5 rounded-full bg-rose px-1.5 text-[10px] text-white">{pendingCount}</span>
            )}
            {tab === t.k && <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-gold" />}
          </button>
        ))}
      </nav>


      {toast && (
        <div
          role="status"
          className={`animate-fade-up fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-3 text-sm shadow-xl sm:bottom-8 ${
            toast.kind === "ok" ? "bg-ink text-ivory" : "bg-rose text-white"
          }`}
        >
          {toast.text}
        </div>
      )}
    </main>
  );
}
