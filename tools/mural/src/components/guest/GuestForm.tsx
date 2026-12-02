"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_MESSAGE, MAX_NAME } from "@/lib/constants";
import { compressImage, type CompressedImage } from "@/lib/client/image";

const EMOJIS = ["❤️", "💍", "🥂", "🎉", "🥰", "✨", "💐", "😍", "🙏", "🤍", "💃", "🕺"];

type Phase =
  | { kind: "idle" }
  | { kind: "sending"; progress: number }
  | { kind: "done"; status: "approved" | "pending" }
  | { kind: "error"; message: string };

export function GuestForm({ slug, brideName }: { slug: string; brideName: string }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [photo, setPhoto] = useState<CompressedImage | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const textRef = useRef<HTMLTextAreaElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("mural_guest_name");
    if (saved) setName(saved);
  }, []);

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.previewUrl);
  }, [photo]);

  const insertEmoji = (e: string) => {
    const el = textRef.current;
    if (!el) return setMessage((m) => (m + e).slice(0, MAX_MESSAGE));
    const start = el.selectionStart ?? message.length;
    const end = el.selectionEnd ?? message.length;
    const next = (message.slice(0, start) + e + message.slice(end)).slice(0, MAX_MESSAGE);
    setMessage(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + e.length, start + e.length);
    });
  };

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError(null);
    setPhotoBusy(true);
    try {
      const c = await compressImage(file);
      setPhoto(c);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "Não foi possível usar essa foto.");
    } finally {
      setPhotoBusy(false);
      if (cameraRef.current) cameraRef.current.value = "";
      if (galleryRef.current) galleryRef.current.value = "";
    }
  };

  const canSend = name.trim().length > 0 && message.trim().length > 0 && !photoBusy && phase.kind !== "sending";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    localStorage.setItem("mural_guest_name", name.trim());
    const fd = new FormData();
    fd.append("name", name.trim());
    fd.append("message", message.trim());
    if (photo) {
      fd.append("photo", photo.blob, "foto.jpg");
      fd.append("photoWidth", String(photo.width));
      fd.append("photoHeight", String(photo.height));
    }
    setPhase({ kind: "sending", progress: 0 });

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/mural/${slug}/messages`);
    xhr.timeout = 60000;
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) setPhase({ kind: "sending", progress: ev.loaded / ev.total });
    };
    xhr.onload = () => {
      let data: { status?: "approved" | "pending"; error?: string } = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        /* ignore */
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        setPhase({ kind: "done", status: data.status === "pending" ? "pending" : "approved" });
        setMessage("");
        setPhoto(null);
      } else {
        setPhase({ kind: "error", message: data.error || "Não foi possível enviar. Tente novamente." });
      }
    };
    const netErr = () =>
      setPhase({ kind: "error", message: "Conexão instável 📶 Sua mensagem não foi perdida — toque em enviar novamente." });
    xhr.onerror = netErr;
    xhr.ontimeout = netErr;
    xhr.send(fd);
  };

  if (phase.kind === "done") {
    const pending = phase.status === "pending";
    return (
      <div className="animate-fade-up rounded-3xl border border-blush bg-white/80 p-8 text-center shadow-[0_20px_60px_-30px_rgba(42,36,32,0.35)] backdrop-blur">
        <div className="animate-pop mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-gold to-rose text-4xl text-white shadow-lg">
          {pending ? "💌" : "✓"}
        </div>
        <h2 className="font-display text-3xl font-medium">{pending ? "Mensagem recebida!" : "Publicada no telão!"}</h2>
        <p className="mx-auto mt-3 max-w-xs text-muted">
          {pending
            ? `Obrigado pelo carinho! Sua mensagem aguarda a aprovação da ${brideName} e logo aparecerá no telão.`
            : "Obrigado pelo carinho! Olhe para o telão — sua mensagem vai aparecer em instantes. ✨"}
        </p>
        <button
          onClick={() => setPhase({ kind: "idle" })}
          className="mt-7 w-full rounded-full border border-gold px-6 py-3.5 font-medium text-gold-dark transition hover:bg-gold hover:text-white"
        >
          Enviar outra mensagem
        </button>
      </div>
    );
  }

  const sending = phase.kind === "sending";
  const remaining = MAX_MESSAGE - message.length;

  return (
    <form
      onSubmit={submit}
      className="animate-fade-up space-y-5 rounded-3xl border border-blush bg-white/80 p-5 shadow-[0_20px_60px_-30px_rgba(42,36,32,0.35)] backdrop-blur sm:p-7"
    >
      <div>
        <label htmlFor="name" className="mb-1.5 block text-xs font-medium uppercase tracking-[0.18em] text-muted">
          Seu nome
        </label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, MAX_NAME))}
          placeholder="Ex.: Tia Helena"
          autoComplete="name"
          required
          className="w-full rounded-2xl border border-cream bg-ivory px-4 py-3.5 text-lg outline-none transition placeholder:text-muted/50 focus:border-gold focus:ring-4 focus:ring-gold/15"
        />
      </div>

      <div>
        <label htmlFor="msg" className="mb-1.5 block text-xs font-medium uppercase tracking-[0.18em] text-muted">
          Sua mensagem
        </label>
        <textarea
          id="msg"
          ref={textRef}
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, MAX_MESSAGE))}
          placeholder={`Deixe um recado especial para a ${brideName} e o casal…`}
          rows={5}
          required
          className="font-display w-full resize-none rounded-2xl border border-cream bg-ivory px-4 py-3.5 text-xl leading-snug outline-none transition placeholder:text-muted/50 focus:border-gold focus:ring-4 focus:ring-gold/15"
        />
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
            {EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => insertEmoji(e)}
                className="shrink-0 rounded-full px-1.5 py-1 text-xl transition hover:scale-125 active:scale-95"
                aria-label={`Inserir ${e}`}
              >
                {e}
              </button>
            ))}
          </div>
          <span className={`shrink-0 text-xs tabular-nums ${remaining < 40 ? "text-rose" : "text-muted/70"}`}>{remaining}</span>
        </div>
      </div>

      <div>
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-[0.18em] text-muted">
          Foto <span className="normal-case tracking-normal text-muted/60">(opcional)</span>
        </span>
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />
        <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />

        {photo ? (
          <div className="relative overflow-hidden rounded-2xl border border-cream">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.previewUrl} alt="Pré-visualização" className="max-h-72 w-full object-cover" />
            <button
              type="button"
              onClick={() => setPhoto(null)}
              className="absolute right-3 top-3 rounded-full bg-ink/70 px-3 py-1.5 text-sm text-white backdrop-blur hover:bg-ink"
            >
              Remover
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={photoBusy}
              onClick={() => cameraRef.current?.click()}
              className="flex flex-col items-center gap-1 rounded-2xl border border-dashed border-gold/50 bg-ivory py-4 text-sm text-gold-dark transition hover:bg-cream disabled:opacity-50"
            >
              <span className="text-2xl">📷</span> Tirar foto
            </button>
            <button
              type="button"
              disabled={photoBusy}
              onClick={() => galleryRef.current?.click()}
              className="flex flex-col items-center gap-1 rounded-2xl border border-dashed border-gold/50 bg-ivory py-4 text-sm text-gold-dark transition hover:bg-cream disabled:opacity-50"
            >
              <span className="text-2xl">🖼️</span> Galeria
            </button>
          </div>
        )}
        {photoBusy && <p className="mt-2 text-sm text-muted">Preparando sua foto…</p>}
        {photoError && <p className="mt-2 rounded-xl bg-rose/10 px-3 py-2 text-sm text-rose">{photoError}</p>}
      </div>

      {phase.kind === "error" && (
        <div role="alert" className="animate-fade-in rounded-2xl border border-rose/30 bg-rose/10 px-4 py-3 text-sm text-ink">
          {phase.message}
        </div>
      )}

      <button
        type="submit"
        disabled={!canSend}
        className="relative w-full overflow-hidden rounded-full bg-ink px-6 py-4 text-base font-medium tracking-wide text-ivory shadow-lg transition enabled:hover:bg-gold-dark enabled:active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {sending && (
          <span
            className="absolute inset-y-0 left-0 bg-gold/40 transition-[width] duration-300"
            style={{ width: `${Math.round(phase.progress * 100)}%` }}
          />
        )}
        <span className="relative">{sending ? "Enviando com carinho…" : "Enviar mensagem 💌"}</span>
      </button>
    </form>
  );
}
