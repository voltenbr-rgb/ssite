"use client";

import { useMemo, useState } from "react";
import type { AdminMessage, MessageStatus } from "@/lib/constants";
import { formatDateTime } from "@/lib/client/util";

type Filter = "all" | "pending" | "approved" | "hidden" | "favorite";

const STATUS_LABEL: Record<MessageStatus, { label: string; cls: string }> = {
  approved: { label: "No telão", cls: "bg-sage/15 text-sage" },
  pending: { label: "Pendente", cls: "bg-gold/15 text-gold-dark" },
  hidden: { label: "Oculta", cls: "bg-ink/10 text-muted" },
};

export interface MessagePatch {
  status?: MessageStatus;
  favorite?: boolean;
  /** null = usa o tempo padrão do evento */
  displaySeconds?: number | null;
  /** null = fica até a noiva ocultar; número = sai do telão depois de X minutos */
  expiresInMinutes?: number | null;
}

const TIME_OPTIONS = [5, 10, 15, 20, 30, 60];
const EXPIRY_OPTIONS: [number, string][] = [
  [15, "em 15 minutos"],
  [60, "em 1 hora"],
  [180, "em 3 horas"],
  [360, "em 6 horas"],
  [720, "em 12 horas"],
];

interface Props {
  messages: AdminMessage[];
  defaultSeconds: number;
  onUpdate: (id: number, patch: MessagePatch) => void;
  onDelete: (id: number) => void;
}

export function MessagesTab({ messages, defaultSeconds, onUpdate, onDelete }: Props) {
  const counts = useMemo(
    () => ({
      all: messages.length,
      pending: messages.filter((m) => m.status === "pending").length,
      approved: messages.filter((m) => m.status === "approved").length,
      hidden: messages.filter((m) => m.status === "hidden").length,
      favorite: messages.filter((m) => m.favorite).length,
    }),
    [messages],
  );
  const [filter, setFilter] = useState<Filter>(counts.pending ? "pending" : "all");
  const [query, setQuery] = useState("");
  const [zoom, setZoom] = useState<string | null>(null);

  const visible = messages.filter((m) => {
    if (filter === "favorite" && !m.favorite) return false;
    if (filter !== "all" && filter !== "favorite" && m.status !== filter) return false;
    if (query) {
      const q = query.toLowerCase();
      return m.guestName.toLowerCase().includes(q) || m.body.toLowerCase().includes(q);
    }
    return true;
  });

  const chips: { k: Filter; label: string }[] = [
    { k: "all", label: "Todas" },
    { k: "pending", label: "Pendentes" },
    { k: "approved", label: "No telão" },
    { k: "hidden", label: "Ocultas" },
    { k: "favorite", label: "♥ Favoritas" },
  ];

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {chips.map((c) => (
            <button
              key={c.k}
              onClick={() => setFilter(c.k)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${
                filter === c.k ? "border-ink bg-ink text-ivory" : "border-cream bg-white text-muted hover:border-gold"
              }`}
            >
              {c.label}
              <span className={`ml-1.5 tabular-nums ${filter === c.k ? "text-ivory/60" : "text-muted/60"}`}>{counts[c.k]}</span>
              {c.k === "pending" && counts.pending > 0 && filter !== "pending" && (
                <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-rose align-middle" />
              )}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar nome ou texto…"
          className="w-full rounded-full border border-cream bg-white px-4 py-2 text-sm outline-none focus:border-gold sm:w-60"
        />
      </div>

      {visible.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-cream bg-white/50 px-6 py-14 text-center">
          <p className="text-3xl">🕊️</p>
          <p className="font-display mt-2 text-2xl">Nenhuma mensagem aqui</p>
          <p className="mt-1 text-sm text-muted">
            {messages.length === 0 ? "Compartilhe o QR Code para os convidados começarem a enviar." : "Tente outro filtro."}
          </p>
        </div>
      ) : (
        <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((m) => (
            <li key={m.id} className="animate-fade-in flex flex-col overflow-hidden rounded-3xl border border-cream bg-white shadow-sm">
              {m.photoUrl && (
                <button onClick={() => setZoom(m.photoUrl)} className="block bg-cream">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.photoUrl} alt={`Foto de ${m.guestName}`} loading="lazy" className="h-52 w-full object-cover" />
                </button>
              )}
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{m.guestName}</p>
                    <p className="text-xs text-muted">{formatDateTime(m.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${m.expired ? "bg-rose/15 text-rose" : STATUS_LABEL[m.status].cls}`}>
                      {m.expired ? "Saiu do telão" : STATUS_LABEL[m.status].label}
                    </span>
                    {m.status === "approved" && m.displaySeconds && (
                      <span className="text-[11px] text-muted">⏱ {m.displaySeconds}s</span>
                    )}
                  </div>
                </div>
                <p className="font-display mt-3 flex-1 whitespace-pre-line break-words text-lg leading-snug">{m.body}</p>
                {m.status !== "hidden" && (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Tempo em destaque</span>
                      <select
                        value={m.displaySeconds ?? ""}
                        onChange={(e) => onUpdate(m.id, { displaySeconds: e.target.value ? Number(e.target.value) : null })}
                        className="w-full rounded-xl border border-cream bg-ivory px-2.5 py-2 text-sm outline-none focus:border-gold"
                      >
                        <option value="">Padrão ({defaultSeconds}s)</option>
                        {TIME_OPTIONS.map((t) => (
                          <option key={t} value={t}>{t} segundos</option>
                        ))}
                        {m.displaySeconds && !TIME_OPTIONS.includes(m.displaySeconds) && (
                          <option value={m.displaySeconds}>{m.displaySeconds} segundos</option>
                        )}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Sai do telão</span>
                      <select
                        value={m.expiresAt ? (m.expired ? "expired" : "set") : ""}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v === "expired" || v === "set") return;
                          onUpdate(m.id, { expiresInMinutes: v ? Number(v) : null });
                        }}
                        className="w-full rounded-xl border border-cream bg-ivory px-2.5 py-2 text-sm outline-none focus:border-gold"
                      >
                        <option value="">Nunca (fica)</option>
                        {m.expiresAt && (
                          <option value={m.expired ? "expired" : "set"} disabled>
                            {m.expired ? "Já saiu — escolha para voltar" : `às ${new Date(m.expiresAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`}
                          </option>
                        )}
                        {EXPIRY_OPTIONS.map(([min, label]) => (
                          <option key={min} value={min}>{label}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {m.status !== "approved" ? (
                    <ActionBtn primary onClick={() => onUpdate(m.id, { status: "approved" })}>✓ Aprovar</ActionBtn>
                  ) : m.expired ? (
                    <ActionBtn primary onClick={() => onUpdate(m.id, { expiresInMinutes: null })}>↻ Voltar ao telão</ActionBtn>
                  ) : (
                    <ActionBtn onClick={() => onUpdate(m.id, { status: "hidden" })}>Ocultar do telão</ActionBtn>
                  )}
                  <ActionBtn onClick={() => onUpdate(m.id, { favorite: !m.favorite })} active={m.favorite}>
                    {m.favorite ? "♥ Favorita" : "♡ Favoritar"}
                  </ActionBtn>
                  <ActionBtn
                    danger
                    onClick={() => {
                      if (confirm(`Excluir definitivamente a mensagem de ${m.guestName}${m.photoUrl ? " (e a foto)" : ""}?`)) onDelete(m.id);
                    }}
                  >
                    Excluir
                  </ActionBtn>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {zoom && (
        <button onClick={() => setZoom(null)} className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-night/90 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoom} alt="Foto ampliada" className="max-h-full max-w-full rounded-2xl" />
        </button>
      )}
    </div>
  );
}

function ActionBtn({
  children,
  onClick,
  primary,
  danger,
  active,
}: {
  children: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
  danger?: boolean;
  active?: boolean;
}) {
  const cls = primary
    ? "bg-ink text-ivory hover:bg-gold-dark border-ink"
    : danger
      ? "border-rose/30 text-rose hover:bg-rose hover:text-white"
      : active
        ? "border-gold bg-gold/10 text-gold-dark"
        : "border-cream text-ink hover:border-gold";
  return (
    <button onClick={onClick} className={`rounded-full border px-3.5 py-2 text-sm transition ${cls}`}>
      {children}
    </button>
  );
}
