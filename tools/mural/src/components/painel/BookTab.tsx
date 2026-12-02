"use client";

import { useEffect, useState } from "react";
import type { AdminMessage, EventSettings } from "@/lib/constants";
import { formatDate } from "@/lib/client/util";
import { buildMessageBook } from "@/lib/pdf-book";

interface Props {
  settings: EventSettings;
  messages: AdminMessage[];
  onSave: (patch: Record<string, unknown>) => Promise<void>;
}

const DAY = 24 * 60 * 60 * 1000;

export function BookTab({ settings, messages, onSave }: Props) {
  const [busy, setBusy] = useState<string | false>(false);
  const [bride, setBride] = useState(settings.brideName);
  const [title, setTitle] = useState(settings.title);
  const [intro, setIntro] = useState(settings.intro);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState(settings.eventDate.slice(0, 10));
  const [days, setDays] = useState(settings.exportDays);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");

  useEffect(() => {
    setDate(settings.eventDate.slice(0, 10));
    setDays(settings.exportDays);
    setBride(settings.brideName);
    setTitle(settings.title);
    setIntro(settings.intro);
  }, [settings.eventDate, settings.exportDays, settings.brideName, settings.title, settings.intro]);

  const approved = messages.filter((m) => m.status === "approved");
  const withPhoto = approved.filter((m) => m.photoUrl).length;
  const daysLeft = Math.ceil((new Date(settings.exportExpiresAt).getTime() - Date.now()) / DAY);

  const download = async () => {
    setBusy("Montando seu livrinho… ✨");
    setError(null);
    try {
      const bytes = await buildMessageBook(settings, approved, (d, t) => t && setBusy(`Juntando as fotos… ${d} de ${t}`));
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `livro-de-mensagens-${settings.slug}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao gerar o PDF.");
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setSaveState("saving");
    try {
      // meio-dia evita problemas de fuso ao salvar só a data
      await onSave({ eventDate: `${date}T12:00:00-03:00`, exportDays: days, brideName: bride, title, intro });
      setSaveState("saved");
      setTimeout(() => setSaveState("idle"), 2000);
    } catch {
      setSaveState("idle");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="relative overflow-hidden rounded-3xl border border-cream bg-white p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-blush/50 blur-3xl" />
        <p className="text-[11px] uppercase tracking-[0.35em] text-gold-dark">Recordação pós-festa</p>
        <h2 className="font-display mt-1 text-4xl">Livro de Mensagens</h2>
        <p className="mt-2 max-w-md text-muted">
          Um livrinho em PDF (formato A5) com capa, todas as mensagens aprovadas e fotos — diagramado para não cortar nenhum card entre páginas.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          <Stat n={approved.length} label="mensagens" />
          <Stat n={withPhoto} label="com foto" />
          <Stat n={approved.filter((m) => m.favorite).length} label="favoritas" />
        </div>

        <div
          className={`mt-6 rounded-2xl px-4 py-3 text-sm ${
            settings.exportAvailable ? (daysLeft <= 7 ? "bg-rose/10 text-ink" : "bg-sage/10 text-ink") : "bg-ink/5 text-muted"
          }`}
        >
          {settings.exportAvailable ? (
            <>
              ⏳ Disponível até <b>{formatDate(settings.exportExpiresAt)}</b> ({daysLeft} {daysLeft === 1 ? "dia restante" : "dias restantes"}). Baixe e guarde uma cópia! <b>Depois dessa data, os recados e as fotos são apagados do sistema.</b>
            </>
          ) : (
            <>🔒 O prazo terminou em {formatDate(settings.exportExpiresAt)}. Os recados e as fotos estão sendo apagados do sistema.</>
          )}
        </div>

        {error && <p className="animate-fade-in mt-4 rounded-2xl bg-rose/10 px-4 py-3 text-sm text-rose">{error}</p>}

        <button
          onClick={download}
          disabled={busy || !settings.exportAvailable}
          className="mt-6 w-full rounded-full bg-ink px-6 py-4 font-medium text-ivory shadow-lg transition hover:bg-gold-dark disabled:opacity-40"
        >
          {busy || "📖 Baixar Livro de Mensagens (PDF)"}
        </button>
        <p className="mt-3 text-center text-xs text-muted">Apenas mensagens aprovadas entram no livro. Emojis são omitidos no PDF para manter a tipografia elegante.</p>
      </div>

      <div className="space-y-5 rounded-3xl border border-cream bg-white p-6">
        <h3 className="font-display text-2xl">Dados do evento</h3>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.18em] text-muted">Nome que aparece no mural</label>
          <input
            value={bride}
            maxLength={40}
            onChange={(e) => setBride(e.target.value)}
            className="w-full rounded-2xl border border-cream bg-ivory px-4 py-3 outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.18em] text-muted">Título (capa do livro)</label>
          <input
            value={title}
            maxLength={100}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-2xl border border-cream bg-ivory px-4 py-3 outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.18em] text-muted">Texto da página do convidado</label>
          <textarea
            value={intro}
            maxLength={200}
            rows={2}
            onChange={(e) => setIntro(e.target.value)}
            className="w-full resize-none rounded-2xl border border-cream bg-ivory px-4 py-3 outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.18em] text-muted">Data do casamento</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-2xl border border-cream bg-ivory px-4 py-3 outline-none focus:border-gold"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.18em] text-muted">Disponível por</label>
          <div className="grid grid-cols-4 gap-2">
            {[15, 30, 45, 60].map((d) => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`rounded-2xl border py-2.5 text-sm transition ${days === d ? "border-ink bg-ink text-ivory" : "border-cream hover:border-gold"}`}
              >
                {d} dias
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            {date && !Number.isNaN(new Date(`${date}T12:00:00`).getTime())
              ? `Expira em ${formatDate(new Date(new Date(`${date}T12:00:00`).getTime() + days * DAY).toISOString())}. `
              : "Informe a data do casamento. "}
            Depois dessa data, os recados e as fotos são apagados automaticamente (no máximo 2 meses após o casamento).
          </p>
        </div>
        <button
          onClick={save}
          disabled={saveState === "saving"}
          className="w-full rounded-full border border-ink py-3 text-sm font-medium transition hover:bg-ink hover:text-ivory disabled:opacity-40"
        >
          {saveState === "saving" ? "Salvando…" : saveState === "saved" ? "Salvo ✓" : "Salvar dados"}
        </button>
      </div>
    </div>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div className="rounded-2xl bg-ivory py-4">
      <p className="font-display text-3xl">{n}</p>
      <p className="text-xs uppercase tracking-wider text-muted">{label}</p>
    </div>
  );
}
