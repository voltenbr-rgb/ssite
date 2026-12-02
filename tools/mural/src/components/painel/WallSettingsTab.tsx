"use client";

import { useEffect, useState } from "react";
import {
  SCROLL_SPEEDS,
  WALL_EFFECTS,
  type WallConfig,
  type WallEffect,
  type WallMode,
  boot,
} from "@/lib/constants";

const SAMPLES = [
  { name: "Tia Helena", body: "Que dia lindo! Felicidades ao casal ❤️🥂" },
  { name: "Pedro e Marina", body: "Você está deslumbrante! Muita luz e amor para vocês." },
  { name: "Vovó Lurdes", body: "Que Deus abençoe essa união com muita paz e alegria." },
  { name: "Amigos da faculdade", body: "Obrigado por nos deixar fazer parte desse dia inesquecível!" },
];

interface Props {
  config: WallConfig;
  onSave: (patch: Record<string, unknown>, successMessage?: string) => Promise<void>;
}

export function WallSettingsTab({ config, onSave }: Props) {
  const [form, setForm] = useState<WallConfig>(config);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");

  useEffect(() => setForm(config), [config]);

  const dirty = JSON.stringify(form) !== JSON.stringify(config);
  const set = <K extends keyof WallConfig>(k: K, v: WallConfig[K]) => setForm((f) => ({ ...f, [k]: v }));
  const mode = form.wallMode;

  const save = async () => {
    setState("saving");
    try {
      await onSave({ ...form }, "Efeitos do telão salvos ✓");
      setState("saved");
      setTimeout(() => setState("idle"), 2000);
    } catch {
      setState("idle");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="space-y-6 rounded-3xl border border-cream bg-white p-5 sm:p-6">
        <div>
          <h2 className="font-display text-3xl">Como as mensagens aparecem</h2>
          <p className="mt-1 text-sm text-muted">Escolha o estilo do telão. Você pode trocar a qualquer momento — a mudança aparece na TV em poucos segundos.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <ModeCard
            active={mode === "destaque"}
            onClick={() => set("wallMode", "destaque" as WallMode)}
            icon="✨"
            title="Destaque"
            desc="Uma mensagem por vez, ocupando a tela, com efeito de entrada."
          />
          <ModeCard
            active={mode === "rolagem"}
            onClick={() => set("wallMode", "rolagem" as WallMode)}
            icon="⬆️"
            title="Subindo aos poucos"
            desc="As mensagens sobem sem parar, como créditos de filme. As novas entram por baixo."
          />
        </div>

        {mode === "destaque" ? (
          <>
            <div>
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-muted">Efeito de entrada</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {WALL_EFFECTS.map((e) => (
                  <button
                    key={e.k}
                    onClick={() => set("wallEffect", e.k as WallEffect)}
                    className={`rounded-2xl border px-3 py-3 text-left transition ${
                      form.wallEffect === e.k ? "border-ink bg-ink text-ivory" : "border-cream hover:border-gold"
                    }`}
                  >
                    <span className="block text-sm font-medium">{e.label}</span>
                    <span className={`mt-0.5 block text-[11px] leading-tight ${form.wallEffect === e.k ? "text-ivory/70" : "text-muted"}`}>{e.desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.18em] text-muted">Tempo padrão de cada mensagem</span>
                <span className="font-display text-2xl">{form.wallSeconds}s</span>
              </div>
              <input
                type="range"
                min={5}
                max={40}
                step={1}
                value={form.wallSeconds}
                onChange={(e) => set("wallSeconds", Number(e.target.value))}
                className="w-full accent-[#b08d57]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-muted">
                <span>5s</span>
                <span>mais tempo para ler</span>
                <span>40s</span>
              </div>
              <p className="mt-2 text-xs text-muted">
                Textos longos e fotos ficam um pouco mais. Para um tempo diferente em uma mensagem específica, ajuste na aba Mensagens.
              </p>
            </div>
          </>
        ) : (
          <>
            <div>
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-muted">Velocidade</span>
              <div className="grid grid-cols-3 gap-2">
                {SCROLL_SPEEDS.map((s) => (
                  <button
                    key={s.v}
                    onClick={() => set("scrollSpeed", s.v)}
                    className={`rounded-2xl border py-3 text-sm transition ${form.scrollSpeed === s.v ? "border-ink bg-ink text-ivory" : "border-cream hover:border-gold"}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-muted">Colunas</span>
              <div className="grid grid-cols-2 gap-2">
                {[1, 2].map((c) => (
                  <button
                    key={c}
                    onClick={() => set("scrollColumns", c as 1 | 2)}
                    className={`rounded-2xl border py-3 text-sm transition ${form.scrollColumns === c ? "border-ink bg-ink text-ivory" : "border-cream hover:border-gold"}`}
                  >
                    {c === 1 ? "Uma coluna" : "Duas colunas"}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="flex items-center justify-between rounded-2xl bg-ivory px-4 py-3">
          <div>
            <p className="text-sm font-medium">Mostrar fotos no telão</p>
            <p className="text-xs text-muted">Desligue se preferir só os recados escritos.</p>
          </div>
          <button
            onClick={() => set("showPhotos", !form.showPhotos)}
            aria-pressed={form.showPhotos}
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${form.showPhotos ? "bg-gold" : "bg-ink/20"}`}
          >
            <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${form.showPhotos ? "left-[22px]" : "left-0.5"}`} />
          </button>
        </div>

        <button
          onClick={save}
          disabled={!dirty || state === "saving"}
          className="w-full rounded-full bg-ink py-3.5 font-medium text-ivory transition hover:bg-gold-dark disabled:opacity-40"
        >
          {state === "saving" ? "Salvando…" : state === "saved" ? "Salvo ✓" : dirty ? "Salvar efeitos" : "Tudo salvo"}
        </button>
      </div>

      <div className="lg:sticky lg:top-28 lg:self-start">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-muted">Prévia do telão</p>
        <Preview config={form} />
        <p className="mt-2 text-xs text-muted">
          A prévia é uma simulação. No telão real as mensagens têm o tempo e a velocidade escolhidos.
        </p>
      </div>
    </div>
  );
}

function ModeCard({ active, onClick, icon, title, desc }: { active: boolean; onClick: () => void; icon: string; title: string; desc: string }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-3xl border p-4 text-left transition ${active ? "border-gold bg-gold/10 shadow-sm" : "border-cream hover:border-gold"}`}
    >
      <span className="text-2xl">{icon}</span>
      <span className="font-display mt-1 block text-2xl">{title}</span>
      <span className="mt-1 block text-xs leading-relaxed text-muted">{desc}</span>
    </button>
  );
}

/** Simulação em miniatura do telão com os efeitos escolhidos. */
function Preview({ config }: { config: WallConfig }) {
  const [i, setI] = useState(0);
  const scrolling = config.wallMode === "rolagem";

  useEffect(() => {
    if (scrolling) return;
    const t = setInterval(() => setI((x) => (x + 1) % SAMPLES.length), 2400);
    return () => clearInterval(t);
  }, [scrolling, config.wallEffect]);

  const s = SAMPLES[i];
  const cardH = 56;
  const gap = 8;
  const contentH = SAMPLES.length * (cardH + gap);
  const cols = config.scrollColumns === 2 ? [SAMPLES.filter((_, k) => k % 2 === 0), SAMPLES.filter((_, k) => k % 2 === 1)] : [SAMPLES];

  return (
    <div className="wall-bg relative h-[300px] w-full overflow-hidden rounded-3xl border border-ink/10 shadow-xl sm:h-[340px]">
      <div className="absolute left-4 top-3">
        <p className="text-[8px] uppercase tracking-[0.35em] text-gold">Mural do Casamento</p>
        <p className="font-script text-2xl leading-none text-ivory">{boot().brideName}</p>
      </div>

      {scrolling ? (
        <div
          key={`${config.scrollSpeed}-${config.scrollColumns}`}
          className="scroll-loop absolute inset-x-0 top-0"
          style={{ animationDuration: `${contentH / config.scrollSpeed}s` }}
        >
          {[0, 1].map((copy) => (
            <div key={copy} className={`grid gap-2 px-4 py-2 ${config.scrollColumns === 2 ? "grid-cols-2" : "mx-auto max-w-[300px] grid-cols-1"}`} style={{ minHeight: 300 }}>
              {cols.map((items, ci) => (
                <div key={ci} className="flex flex-col justify-end gap-2">
                  {items.map((m) => (
                    <div key={m.name} className="flex h-[56px] flex-col justify-center overflow-hidden rounded-xl bg-ivory px-3 text-ink">
                      <p className="font-display truncate text-sm italic">“{m.body}”</p>
                      <p className="text-[9px] text-muted">{m.name}</p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div key={`${i}-${config.wallEffect}`} className={`absolute inset-0 flex items-center justify-center px-6 pt-8 fx-${config.wallEffect}`}>
          <div className="w-full max-w-[340px] rounded-2xl bg-ivory px-5 py-4 text-center text-ink shadow-2xl">
            <p className="font-display text-lg italic leading-snug">“{s.body}”</p>
            <div className="gold-rule mx-auto my-2 w-12" />
            <p className="text-xs font-medium">{s.name}</p>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-night to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-night to-transparent" />
    </div>
  );
}
