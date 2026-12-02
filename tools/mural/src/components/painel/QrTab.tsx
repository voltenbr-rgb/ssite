"use client";

import QRCode from "@/lib/qrcode";
import { useEffect, useRef, useState } from "react";

const THEMES = {
  classico: { name: "Clássico", bg: "#fbf7f1", ink: "#2a2420", accent: "#b08d57", qr: "#2a2420" },
  noite: { name: "Noite", bg: "#15110f", ink: "#fbf7f1", accent: "#c9a46b", qr: "#15110f" },
  salvia: { name: "Sálvia", bg: "#eef0ea", ink: "#2f3a2b", accent: "#7d8b74", qr: "#2f3a2b" },
  rose: { name: "Rosé", bg: "#f8ece7", ink: "#3b2926", accent: "#c98e86", qr: "#3b2926" },
} as const;
type ThemeKey = keyof typeof THEMES;
type Format = "plaquinha" | "qr";

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  const chars = [...text];
  const total = chars.reduce((s, c) => s + ctx.measureText(c).width, 0) + spacing * (chars.length - 1);
  let cx = x - total / 2;
  ctx.textAlign = "left";
  for (const c of chars) {
    ctx.fillText(c, cx, y);
    cx += ctx.measureText(c).width + spacing;
  }
  ctx.textAlign = "center";
}

interface Props {
  guestUrl: string;
  brideName: string;
  callText: string;
  onSaveCallText: (t: string) => Promise<void>;
}

export function QrTab({ guestUrl, brideName, callText, onSaveCallText }: Props) {
  const [text, setText] = useState(callText);
  const [theme, setTheme] = useState<ThemeKey>("classico");
  const [format, setFormat] = useState<Format>("plaquinha");
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [renderError, setRenderError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => setText(callText), [callText]);

  useEffect(() => {
    if (!guestUrl) return;
    let cancelled = false;
    const t = THEMES[theme];
    (async () => {
      try {
        await Promise.all([
          document.fonts.load('400 120px "Great Vibes"'),
          document.fonts.load('italic 500 80px "Cormorant Garamond"'),
          document.fonts.load('500 40px "Jost"'),
        ]).catch(() => {});

        const qrCanvas = document.createElement("canvas");
        await QRCode.toCanvas(qrCanvas, guestUrl, {
          width: 1100,
          margin: 2,
          errorCorrectionLevel: "H",
          color: { dark: t.qr, light: "#ffffff" },
        });

        const c = canvasRef.current ?? document.createElement("canvas");
        canvasRef.current = c;
        const ctx = c.getContext("2d")!;

        if (format === "qr") {
          c.width = 1400;
          c.height = 1400;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(qrCanvas, 150, 150, 1100, 1100);
        } else {
          const W = 1800;
          const H = 2550; // proporção ~A-series
          c.width = W;
          c.height = H;
          ctx.fillStyle = t.bg;
          ctx.fillRect(0, 0, W, H);
          ctx.strokeStyle = t.accent;
          ctx.lineWidth = 6;
          ctx.strokeRect(60, 60, W - 120, H - 120);
          ctx.lineWidth = 2;
          ctx.strokeRect(84, 84, W - 168, H - 168);

          ctx.textAlign = "center";
          ctx.textBaseline = "alphabetic";
          ctx.fillStyle = t.accent;
          ctx.font = '500 44px "Jost", sans-serif';
          spaced(ctx, "MURAL DO CASAMENTO", W / 2, 260, 16);

          ctx.fillStyle = t.ink;
          ctx.font = '400 300px "Great Vibes", cursive';
          ctx.fillText(brideName, W / 2, 540);

          const grad = ctx.createLinearGradient(W / 2 - 300, 0, W / 2 + 300, 0);
          grad.addColorStop(0, "transparent");
          grad.addColorStop(0.5, t.accent);
          grad.addColorStop(1, "transparent");
          ctx.fillStyle = grad;
          ctx.fillRect(W / 2 - 300, 610, 600, 4);

          ctx.fillStyle = t.ink;
          ctx.font = 'italic 500 92px "Cormorant Garamond", serif';
          const lines = wrapLines(ctx, text || callText, W - 360).slice(0, 3);
          lines.forEach((ln, i) => ctx.fillText(ln, W / 2, 760 + i * 104));

          const qrSize = 1000;
          const qy = 760 + lines.length * 104 + 40;
          const qx = (W - qrSize) / 2;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.roundRect(qx - 40, qy - 40, qrSize + 80, qrSize + 80, 48);
          ctx.fill();
          ctx.drawImage(qrCanvas, qx, qy, qrSize, qrSize);

          ctx.fillStyle = t.ink;
          ctx.font = '400 48px "Jost", sans-serif';
          ctx.fillText("Aponte a câmera do celular 📷", W / 2, qy + qrSize + 140);
          ctx.fillStyle = t.accent;
          ctx.font = '400 36px "Jost", sans-serif';
          ctx.fillText(guestUrl.replace(/^https?:\/\//, ""), W / 2, qy + qrSize + 210);
        }
        if (!cancelled) {
          setPreview(c.toDataURL("image/png"));
          setRenderError(null);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) setRenderError("Não foi possível gerar o QR Code neste navegador.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [guestUrl, brideName, text, callText, theme, format]);

  const download = () => {
    if (!preview) return;
    const a = document.createElement("a");
    a.href = preview;
    a.download = format === "qr" ? `qrcode-${brideName.toLowerCase()}.png` : `plaquinha-qrcode-${brideName.toLowerCase()}.png`;
    a.click();
  };

  const print = () => {
    if (!preview) return;
    const w = window.open("", "_blank");
    if (!w) return alert("Permita pop-ups para imprimir.");
    w.document.write(
      `<html><head><title>QR Code — ${brideName}</title><style>@page{margin:10mm}body{margin:0;display:flex;align-items:center;justify-content:center;height:100vh}img{max-width:100%;max-height:100%}</style></head><body><img src="${preview}" onload="setTimeout(()=>{window.print()},200)"/></body></html>`,
    );
    w.document.close();
  };

  const save = async () => {
    setSaving("saving");
    try {
      await onSaveCallText(text);
      setSaving("saved");
      setTimeout(() => setSaving("idle"), 2000);
    } catch {
      setSaving("error");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-6 rounded-3xl border border-cream bg-white p-5 sm:p-6">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.18em] text-muted">Texto de chamada</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 140))}
            rows={3}
            className="font-display w-full resize-none rounded-2xl border border-cream bg-ivory px-4 py-3 text-xl outline-none focus:border-gold"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-muted">Também aparece no telão, ao lado do QR.</span>
            <button
              onClick={save}
              disabled={saving === "saving" || text === callText}
              className="rounded-full bg-ink px-4 py-2 text-sm text-ivory transition hover:bg-gold-dark disabled:opacity-40"
            >
              {saving === "saving" ? "Salvando…" : saving === "saved" ? "Salvo ✓" : saving === "error" ? "Tentar de novo" : "Salvar texto"}
            </button>
          </div>
        </div>

        <div>
          <span className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-muted">Formato</span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["plaquinha", "Plaquinha para mesa"],
                ["qr", "Somente QR Code"],
              ] as [Format, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setFormat(k)}
                className={`rounded-2xl border px-3 py-3 text-sm transition ${format === k ? "border-ink bg-ink text-ivory" : "border-cream hover:border-gold"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {format === "plaquinha" && (
          <div>
            <span className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-muted">Paleta</span>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(THEMES) as ThemeKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setTheme(k)}
                  className={`flex items-center gap-2 rounded-full border px-3 py-2 text-sm transition ${theme === k ? "border-ink" : "border-cream hover:border-gold"}`}
                >
                  <span className="h-5 w-5 rounded-full border border-black/10" style={{ background: `linear-gradient(135deg, ${THEMES[k].bg} 50%, ${THEMES[k].accent} 50%)` }} />
                  {THEMES[k].name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <button onClick={download} disabled={!preview} className="flex-1 rounded-full bg-gold-dark px-5 py-3.5 font-medium text-white transition hover:bg-ink disabled:opacity-40">
            ⬇ Baixar PNG em alta resolução
          </button>
          <button onClick={print} disabled={!preview} className="rounded-full border border-ink px-5 py-3.5 font-medium transition hover:bg-ink hover:text-ivory disabled:opacity-40">
            🖨 Imprimir
          </button>
        </div>
        <p className="text-xs text-muted">
          {format === "plaquinha" ? "1800 × 2550 px — ótimo para imprimir em A5/A6, totens e plaquinhas." : "1400 × 1400 px — para usar em convites ou artes próprias."}
        </p>
      </div>

      <div className="flex items-start justify-center rounded-3xl border border-cream bg-cream/40 p-5">
        {renderError ? (
          <p className="py-20 text-center text-rose">{renderError}</p>
        ) : preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Pré-visualização do QR Code" className="animate-fade-in max-h-[70vh] w-auto max-w-full rounded-xl shadow-2xl" />
        ) : (
          <p className="py-20 text-muted">Gerando pré-visualização…</p>
        )}
      </div>
    </div>
  );
}
