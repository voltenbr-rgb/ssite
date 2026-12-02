import { PDFDocument, StandardFonts, degrees, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import type { AdminMessage, EventSettings } from "@/lib/constants";

// Montado no navegador da noiva: o servidor não gasta processamento e as fotos vêm do próprio mural.
interface Row { id: number; guestName: string; body: string; photoUrl: string | null; favorite: boolean; createdAt: Date }

// Paleta
const IVORY = rgb(0.988, 0.973, 0.949);
const INK = rgb(0.16, 0.14, 0.13);
const MUTED = rgb(0.45, 0.41, 0.38);
const GOLD = rgb(0.71, 0.57, 0.36);
const BLUSH = rgb(0.96, 0.92, 0.89);
const WHITE = rgb(1, 1, 1);

// A5 em pontos
const W = 419.53;
const H = 595.28;
const M = 36; // margem
const CONTENT_W = W - M * 2;
const TOP = H - M - 18;
const BOTTOM = M + 22;

// WinAnsi extras além do Latin-1
const WIN_EXTRA = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");

/** Fontes padrão do PDF não renderizam emojis; removemos com elegância. */
export function pdfSafe(s: string): string {
  let out = "";
  for (const ch of s.normalize("NFC")) {
    const c = ch.codePointAt(0)!;
    if (ch === "\n") out += ch;
    else if ((c >= 0x20 && c <= 0x7e) || (c >= 0xa0 && c <= 0xff) || WIN_EXTRA.has(ch)) out += ch;
  }
  return out.replace(/[ \t]{2,}/g, " ").replace(/ +\n/g, "\n").trim();
}

function wrap(text: string, font: PDFFont, size: number, maxW: number): string[] {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    if (!para.trim()) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const rawWord of para.split(/\s+/)) {
      let word = rawWord;
      // quebra palavras gigantes
      while (font.widthOfTextAtSize(word, size) > maxW) {
        let i = word.length - 1;
        while (i > 1 && font.widthOfTextAtSize(word.slice(0, i), size) > maxW) i--;
        if (line) {
          lines.push(line);
          line = "";
        }
        lines.push(word.slice(0, i));
        word = word.slice(i);
      }
      const test = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(test, size) <= maxW) line = test;
      else {
        if (line) lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

function centered(page: PDFPage, text: string, y: number, font: PDFFont, size: number, color = INK) {
  const w = font.widthOfTextAtSize(text, size);
  page.drawText(text, { x: (W - w) / 2, y, size, font, color });
}

function ornament(page: PDFPage, y: number, width = 120) {
  const cx = W / 2;
  page.drawLine({ start: { x: cx - width / 2, y }, end: { x: cx - 8, y }, thickness: 0.6, color: GOLD });
  page.drawLine({ start: { x: cx + 8, y }, end: { x: cx + width / 2, y }, thickness: 0.6, color: GOLD });
  page.drawRectangle({ x: cx, y: y - 4.24, width: 6, height: 6, color: GOLD, rotate: degrees(45) });
}

function fmtDate(d: Date, opts: Intl.DateTimeFormatOptions) {
  try {
    return new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", ...opts }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export async function buildMessageBook(settings: EventSettings, messages: AdminMessage[], onProgress?: (done: number, total: number) => void): Promise<Uint8Array> {
  const event = { title: settings.title, brideName: settings.brideName, eventDate: new Date(settings.eventDate) };
  const rows: Row[] = messages.map((m) => ({ id: m.id, guestName: m.guestName, body: m.body, photoUrl: m.photoUrl, favorite: m.favorite, createdAt: new Date(m.createdAt) }));
  const doc = await PDFDocument.create();
  doc.setTitle(`${event.title} — Livro de Mensagens`);
  doc.setAuthor("Mural Interativo de Casamento");
  doc.setCreator("ssite — Mural Interativo");

  const serif = await doc.embedFont(StandardFonts.TimesRoman);
  const serifIt = await doc.embedFont(StandardFonts.TimesRomanItalic);
  const serifBold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const sans = await doc.embedFont(StandardFonts.Helvetica);

  const list = [...rows].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  const withPhotos = list.filter((r) => r.photoUrl);

  // Baixa e incorpora as fotos (de 4 em 4)
  const images = new Map<string, PDFImage>();
  let done = 0;
  onProgress?.(0, withPhotos.length);
  for (let i = 0; i < withPhotos.length; i += 4) {
    await Promise.all(
      withPhotos.slice(i, i + 4).map(async (r) => {
        try {
          const res = await fetch(r.photoUrl!);
          if (!res.ok) return;
          const buf = new Uint8Array(await res.arrayBuffer());
          if (buf[0] === 0xff && buf[1] === 0xd8) images.set(r.photoUrl!, await doc.embedJpg(buf));
          else if (buf[0] === 0x89 && buf[1] === 0x50) images.set(r.photoUrl!, await doc.embedPng(buf));
        } catch (e) {
          console.warn("[pdf] foto ignorada", r.id, e);
        } finally {
          onProgress?.(++done, withPhotos.length);
        }
      }),
    );
  }

  // ---------- CAPA ----------
  const cover = doc.addPage([W, H]);
  cover.drawRectangle({ x: 0, y: 0, width: W, height: H, color: IVORY });
  cover.drawRectangle({ x: 18, y: 18, width: W - 36, height: H - 36, borderColor: GOLD, borderWidth: 0.8 });
  cover.drawRectangle({ x: 24, y: 24, width: W - 48, height: H - 48, borderColor: GOLD, borderWidth: 0.3 });

  centered(cover, "LIVRO DE MENSAGENS", H - 150, sans, 9, GOLD);
  ornament(cover, H - 170);
  centered(cover, pdfSafe(event.brideName), H - 250, serifIt, 64, INK);
  centered(cover, pdfSafe(event.title), H - 290, serif, 16, MUTED);
  centered(cover, fmtDate(event.eventDate, { day: "2-digit", month: "long", year: "numeric" }), H - 312, serifIt, 12, MUTED);
  ornament(cover, H - 340, 80);

  const withPhoto = list.filter((r) => r.photoUrl && images.has(r.photoUrl)).length;
  const summary = `${list.length} ${list.length === 1 ? "mensagem" : "mensagens"} de carinho  ·  ${withPhoto} ${withPhoto === 1 ? "foto" : "fotos"}`;
  centered(cover, summary, 150, serif, 12, INK);
  const names = new Set(list.map((r) => r.guestName.trim().toLowerCase())).size;
  centered(cover, `escritas por ${names} ${names === 1 ? "pessoa querida" : "pessoas queridas"}`, 132, serifIt, 11, MUTED);
  centered(cover, "Uma recordação para guardar para sempre", 70, sans, 7.5, GOLD);

  // ---------- PÁGINAS INTERNAS ----------
  let page: PDFPage | null = null;
  let y = TOP;
  let pageNo = 1;

  const newPage = () => {
    page = doc.addPage([W, H]);
    pageNo++;
    page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: IVORY });
    const footer = `${pdfSafe(event.brideName)}  ·  Livro de Mensagens  ·  ${pageNo - 1}`;
    centered(page, footer, M - 8, sans, 7, MUTED);
    page.drawLine({ start: { x: M, y: M + 6 }, end: { x: W - M, y: M + 6 }, thickness: 0.3, color: GOLD });
    y = TOP;
    return page;
  };

  if (!list.length) {
    const p = newPage();
    centered(p, "Ainda não há mensagens aprovadas.", H / 2, serifIt, 14, MUTED);
  }

  const PAD = 16;
  const innerW = CONTENT_W - PAD * 2;
  const BODY_SIZE = 11.5;
  const LINE_H = 15.5;
  const GAP = 14;

  for (const r of list) {
    const body = pdfSafe(r.body) || "(mensagem com emojis)";
    const name = pdfSafe(r.guestName) || "Convidado";
    const lines = wrap(`“${body}”`, serifIt, BODY_SIZE, innerW);
    const img = r.photoUrl ? images.get(r.photoUrl) : undefined;

    let imgW = 0;
    let imgH = 0;
    if (img) {
      const maxH = 230;
      const scale = Math.min(innerW / img.width, maxH / img.height, 1.5);
      imgW = img.width * scale;
      imgH = img.height * scale;
    }

    const headerH = 30;
    const textH = lines.length * LINE_H;
    const photoBlock = img ? imgH + 12 : 0;
    let cardH = PAD + headerH + photoBlock + textH + PAD;

    // Se o card não cabe inteiro na página, começa uma nova (evita cortes no meio)
    const maxCard = TOP - BOTTOM;
    let drawLines = lines;
    if (cardH > maxCard) {
      // caso extremo: reduz a foto para caber
      const overflow = cardH - maxCard;
      if (img && imgH - overflow > 80) {
        const s = (imgH - overflow) / imgH;
        imgH *= s;
        imgW *= s;
      } else {
        drawLines = lines.slice(0, Math.floor((maxCard - PAD * 2 - headerH - photoBlock) / LINE_H));
      }
      cardH = PAD + headerH + (img ? imgH + 12 : 0) + drawLines.length * LINE_H + PAD;
    }

    if (!page || y - cardH < BOTTOM) newPage();
    const pg = page as unknown as PDFPage;

    const top = y;
    pg.drawRectangle({ x: M, y: top - cardH, width: CONTENT_W, height: cardH, color: WHITE, borderColor: BLUSH, borderWidth: 1 });
    pg.drawRectangle({ x: M, y: top - cardH, width: 2.5, height: cardH, color: GOLD });

    let cy = top - PAD - 12;
    pg.drawText(name, { x: M + PAD, y: cy, size: 13, font: serifBold, color: INK });
    const when = fmtDate(r.createdAt, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
    const whenW = sans.widthOfTextAtSize(when, 7.5);
    pg.drawText(when, { x: W - M - PAD - whenW, y: cy + 2, size: 7.5, font: sans, color: MUTED });
    if (r.favorite) {
      const nameW = serifBold.widthOfTextAtSize(name, 13);
      pg.drawText("FAVORITA", { x: M + PAD + nameW + 8, y: cy + 2, size: 6.5, font: sans, color: GOLD });
    }
    cy -= 18;

    if (img) {
      const ix = M + PAD + (innerW - imgW) / 2;
      pg.drawImage(img, { x: ix, y: cy - imgH, width: imgW, height: imgH });
      cy -= imgH + 12;
    }

    for (const ln of drawLines) {
      cy -= LINE_H - 4;
      if (ln) pg.drawText(ln, { x: M + PAD, y: cy, size: BODY_SIZE, font: serifIt, color: INK });
      cy -= 4;
    }

    y = top - cardH - GAP;
  }

  // ---------- CONTRACAPA ----------
  const back = doc.addPage([W, H]);
  back.drawRectangle({ x: 0, y: 0, width: W, height: H, color: IVORY });
  ornament(back, H / 2 + 20, 100);
  centered(back, "Com amor, de todos que celebraram com você.", H / 2 - 6, serifIt, 13, INK);
  centered(back, fmtDate(event.eventDate, { year: "numeric" }), H / 2 - 30, sans, 8, GOLD);

  return doc.save();
}
