"use client";

import { useState } from "react";
import { copyText } from "@/lib/client/util";

function LinkRow({ icon, title, desc, url }: { icon: string; title: string; desc: string; url: string }) {
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const copy = async () => {
    const ok = await copyText(url);
    setCopied(ok ? "ok" : "fail");
    setTimeout(() => setCopied("idle"), 2200);
  };
  return (
    <div className="rounded-3xl border border-cream bg-white p-5">
      <div className="flex items-start gap-3">
        <span className="text-2xl">{icon}</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-2xl">{title}</h3>
          <p className="text-sm text-muted">{desc}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 flex-1 rounded-full border border-cream bg-ivory px-4 py-3 font-mono text-sm text-ink outline-none"
        />
        <div className="flex gap-2">
          <button
            onClick={copy}
            className={`flex-1 rounded-full px-5 py-3 text-sm font-medium transition sm:flex-none ${
              copied === "ok" ? "bg-sage text-white" : copied === "fail" ? "bg-rose text-white" : "bg-ink text-ivory hover:bg-gold-dark"
            }`}
          >
            {copied === "ok" ? "Copiado ✓" : copied === "fail" ? "Copie manualmente" : "Copiar link"}
          </button>
          <a href={url} target="_blank" rel="noreferrer" className="rounded-full border border-cream px-4 py-3 text-sm transition hover:border-gold">
            Abrir ↗
          </a>
        </div>
      </div>
    </div>
  );
}

export function LinksTab({ guestUrl, wallUrl }: { guestUrl: string; wallUrl: string }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <LinkRow icon="💌" title="Link do convidado" desc="É o link do QR Code. Envie no WhatsApp ou imprima nas mesas." url={guestUrl} />
      <LinkRow icon="📺" title="Link do telão" desc="Abra no notebook conectado à TV/projetor e aperte F para tela cheia." url={wallUrl} />
      <div className="rounded-3xl border border-dashed border-gold/40 bg-gold/5 p-5 text-sm text-muted lg:col-span-2">
        <p className="font-medium text-ink">Dicas para o telão</p>
        <ul className="mt-2 list-inside list-disc space-y-1">
          <li><b>F</b> alterna tela cheia · <b>Espaço</b> pausa/retoma · <b>← →</b> navegam entre mensagens.</li>
          <li>O telão pede para a tela <b>ficar sempre acesa</b> enquanto estiver aberto (Chrome, Edge e Safari). Mesmo assim, deixe o notebook <b>ligado na tomada</b> e, por garantia, desligue a suspensão nas configurações de energia.</li>
          <li>O telão se atualiza sozinho a cada poucos segundos — se a internet cair, ele continua exibindo e reconecta sozinho.</li>
        </ul>
      </div>
    </div>
  );
}
