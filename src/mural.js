// Mural interativo de casamento: página do convidado, telão ao vivo e painel da noiva.
// Os recados ficam na tabela mural_messages; as fotos no KV (MEDIA), em mu/<página>/<id>.
// As configurações do evento ficam na própria configuração da página (config.mural).

const MAX_NAME = 60;
const MAX_MESSAGE = 500;
const MAX_PHOTO = 4 * 1024 * 1024;
const MAX_PER_EVENT = 3000;
const EFFECTS = ['fade', 'subir', 'zoom', 'girar'];
const KEEP_MAX_DAYS = 60; // recados e fotos ficam guardados no máximo 2 meses após o casamento

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const err = (error, status = 400) => json({ error }, status);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// remove caracteres de controle (mantém quebras de linha e emojis)
const cleanText = (v, max) => String(v ?? '').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);

export const isMural = (cfg) => cfg && cfg.template === 'mural';

/** Configuração padrão de um mural novo. */
export function muralDefaults(brideName = 'Noiva') {
  return {
    title: `Casamento da ${brideName}`,
    brideName,
    intro: 'Deixe uma mensagem (e uma foto, se quiser!) para aparecer no telão da festa.',
    moderationMode: 'auto',
    qrCallText: `Envie uma mensagem para a ${brideName} e o casal!`,
    eventDate: new Date().toISOString(),
    exportDays: 60,
    wallMode: 'destaque', wallEffect: 'fade', wallSeconds: 9, scrollSpeed: 60, scrollColumns: 2, showPhotos: true,
  };
}

function ev(cfg) {
  const d = muralDefaults();
  const m = { ...d, ...(cfg.mural || {}) };
  return {
    ...m,
    moderationMode: m.moderationMode === 'manual' ? 'manual' : 'auto',
    wallMode: m.wallMode === 'rolagem' ? 'rolagem' : 'destaque',
    wallEffect: EFFECTS.includes(m.wallEffect) ? m.wallEffect : 'fade',
    wallSeconds: Number(m.wallSeconds) || 9,
    scrollSpeed: Number(m.scrollSpeed) || 60,
    scrollColumns: m.scrollColumns === 1 ? 1 : 2,
    showPhotos: m.showPhotos !== false,
    exportDays: Math.min(Number(m.exportDays) || KEEP_MAX_DAYS, KEEP_MAX_DAYS),
    eventDate: isNaN(new Date(m.eventDate)) ? d.eventDate : new Date(m.eventDate).toISOString(),
  };
}
const wallConfig = (e) => ({ wallMode: e.wallMode, wallEffect: e.wallEffect, wallSeconds: e.wallSeconds, scrollSpeed: e.scrollSpeed, scrollColumns: e.scrollColumns, showPhotos: e.showPhotos });

function settings(t, cfg, urls) {
  const e = ev(cfg);
  const expires = new Date(new Date(e.eventDate).getTime() + e.exportDays * 86400000);
  return {
    slug: t.slug, title: e.title, brideName: e.brideName, intro: e.intro, moderationMode: e.moderationMode, qrCallText: e.qrCallText,
    eventDate: e.eventDate, exportDays: e.exportDays, exportExpiresAt: expires.toISOString(), exportAvailable: Date.now() <= expires.getTime(),
    ...wallConfig(e), guestUrl: urls.guest, wallUrl: urls.wall,
  };
}

const photoUrl = (r) => (r.photo ? `/api/mural/p/${r.tenant_id}/${r.photo}` : null);
const toPublic = (r) => ({ id: r.id, guestName: r.guest_name, body: r.body, photoUrl: photoUrl(r), favorite: !!r.favorite, displaySeconds: r.display_seconds ?? null, createdAt: r.created_at });
const toAdmin = (r) => ({ ...toPublic(r), status: r.status, expiresAt: r.expires_at || null, expired: r.status === 'approved' && !!r.expires_at && r.expires_at <= new Date().toISOString() });

function detectImage(b) {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP') return 'image/webp';
  return null;
}
const hexId = () => [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, '0')).join('');

/**
 * Rotas /api/mural/*. Devolve null se o caminho não for do mural.
 * h = { getTenantBySlug, getConfig, currentTenant, urls(t) -> {guest, wall}, offline(t) -> bool }
 */
export async function muralApi(request, env, url, h) {
  const p = url.pathname, m = request.method;
  if (!p.startsWith('/api/mural/')) return null;

  // foto de um recado
  const pm = p.match(/^\/api\/mural\/p\/(\d+)\/([a-f0-9]{24})$/);
  if (pm && m === 'GET') {
    const obj = await env.MEDIA.getWithMetadata(`mu/${pm[1]}/${pm[2]}`, { type: 'arrayBuffer' });
    if (!obj || !obj.value) return new Response('Não encontrado', { status: 404 });
    return new Response(obj.value, { headers: { 'Content-Type': obj.metadata?.ct || 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } });
  }

  // ---------- painel da noiva (sessão do ssite) ----------
  if (p === '/api/mural/admin' || p.startsWith('/api/mural/admin/')) {
    const t = await h.currentTenant(env, request);
    if (!t) return err('Entre de novo no painel.', 401);
    const cfg = (await h.getConfig(env, t.id)) || {};
    if (!isMural(cfg)) return err('Esta página não é um mural.', 409);

    if (p === '/api/mural/admin' && m === 'GET') {
      const rows = await env.DB.prepare('SELECT * FROM mural_messages WHERE tenant_id = ? ORDER BY created_at DESC, id DESC LIMIT 1000').bind(t.id).all();
      return json({ settings: settings(t, cfg, h.urls(t)), messages: rows.results.map(toAdmin) });
    }
    if (p === '/api/mural/admin' && m === 'PATCH') {
      const b = await request.json().catch(() => ({}));
      const cur = ev(cfg), patch = {};
      if (b.wallMode === 'destaque' || b.wallMode === 'rolagem') patch.wallMode = b.wallMode;
      if (EFFECTS.includes(String(b.wallEffect))) patch.wallEffect = String(b.wallEffect);
      if (typeof b.wallSeconds === 'number' && b.wallSeconds >= 4 && b.wallSeconds <= 120) patch.wallSeconds = Math.round(b.wallSeconds);
      if (typeof b.scrollSpeed === 'number' && b.scrollSpeed >= 15 && b.scrollSpeed <= 200) patch.scrollSpeed = Math.round(b.scrollSpeed);
      if (b.scrollColumns === 1 || b.scrollColumns === 2) patch.scrollColumns = b.scrollColumns;
      if (typeof b.showPhotos === 'boolean') patch.showPhotos = b.showPhotos;
      if (b.moderationMode === 'auto' || b.moderationMode === 'manual') patch.moderationMode = b.moderationMode;
      if (typeof b.qrCallText === 'string') patch.qrCallText = b.qrCallText.trim().slice(0, 140) || cur.qrCallText;
      if (typeof b.title === 'string' && b.title.trim()) patch.title = b.title.trim().slice(0, 100);
      if (typeof b.brideName === 'string' && b.brideName.trim()) patch.brideName = b.brideName.trim().slice(0, 40);
      if (typeof b.intro === 'string') patch.intro = b.intro.trim().slice(0, 200) || cur.intro;
      if (typeof b.eventDate === 'string' && !isNaN(new Date(b.eventDate))) patch.eventDate = new Date(b.eventDate).toISOString();
      if (typeof b.exportDays === 'number' && b.exportDays >= 7 && b.exportDays <= KEEP_MAX_DAYS) patch.exportDays = Math.round(b.exportDays);
      const next = { ...cfg, mural: { ...(cfg.mural || {}), ...patch } };
      if (Object.keys(patch).length) await env.DB.prepare("UPDATE pages SET config = ?, updated_at = datetime('now') WHERE tenant_id = ?").bind(JSON.stringify(next), t.id).run();
      // ao voltar para publicação automática, aprova as pendentes se a noiva pediu
      if (b.approvePending === true) await env.DB.prepare("UPDATE mural_messages SET status = 'approved' WHERE tenant_id = ? AND status = 'pending'").bind(t.id).run();
      return json({ settings: settings(t, next, h.urls(t)) });
    }
    const mm = p.match(/^\/api\/mural\/admin\/messages\/(\d+)$/);
    if (mm && m === 'PATCH') {
      const b = await request.json().catch(() => ({}));
      const sets = [], vals = [];
      if (['approved', 'pending', 'hidden'].includes(b.status)) { sets.push('status = ?'); vals.push(b.status); }
      if (typeof b.favorite === 'boolean') { sets.push('favorite = ?'); vals.push(b.favorite ? 1 : 0); }
      if ('displaySeconds' in b) {
        const v = b.displaySeconds;
        if (v === null) { sets.push('display_seconds = NULL'); }
        else if (typeof v === 'number' && v >= 3 && v <= 300) { sets.push('display_seconds = ?'); vals.push(Math.round(v)); }
        else return err('Tempo inválido.');
      }
      if ('expiresInMinutes' in b) {
        const v = b.expiresInMinutes;
        if (v === null) { sets.push('expires_at = NULL'); }
        else if (typeof v === 'number' && v >= 1 && v <= 43200) { sets.push('expires_at = ?'); vals.push(new Date(Date.now() + v * 60000).toISOString()); }
        else return err('Prazo inválido.');
      }
      if (!sets.length) return err('Nada para atualizar.');
      await env.DB.prepare(`UPDATE mural_messages SET ${sets.join(', ')} WHERE id = ? AND tenant_id = ?`).bind(...vals, Number(mm[1]), t.id).run();
      const row = await env.DB.prepare('SELECT * FROM mural_messages WHERE id = ? AND tenant_id = ?').bind(Number(mm[1]), t.id).first();
      if (!row) return err('Mensagem não encontrada.', 404);
      return json({ message: toAdmin(row) });
    }
    if (mm && m === 'DELETE') {
      const row = await env.DB.prepare('SELECT * FROM mural_messages WHERE id = ? AND tenant_id = ?').bind(Number(mm[1]), t.id).first();
      if (!row) return err('Mensagem não encontrada.', 404);
      await env.DB.prepare('DELETE FROM mural_messages WHERE id = ? AND tenant_id = ?').bind(row.id, t.id).run();
      if (row.photo) await env.MEDIA.delete(`mu/${t.id}/${row.photo}`).catch(() => {});
      return json({ ok: true });
    }
    return err('Não encontrado.', 404);
  }

  // ---------- público: telão e envio dos convidados ----------
  const sm = p.match(/^\/api\/mural\/([a-z0-9-]+)\/(wall|messages)$/);
  if (!sm) return err('Não encontrado.', 404);
  const t = await h.getTenantBySlug(env, sm[1]);
  const cfg = t ? await h.getConfig(env, t.id) : null;
  if (!t || !isMural(cfg)) return err('Mural não encontrado.', 404);
  if (await h.offline(t)) return err('Este mural não está disponível no momento.', 403);
  const e = ev(cfg);

  if (sm[2] === 'wall' && m === 'GET') {
    const now = new Date().toISOString();
    const rows = await env.DB.prepare("SELECT * FROM mural_messages WHERE tenant_id = ? AND status = 'approved' AND (expires_at IS NULL OR expires_at > ?) ORDER BY created_at DESC, id DESC LIMIT 150").bind(t.id, now).all();
    return json({ event: { title: e.title, brideName: e.brideName, qrCallText: e.qrCallText }, config: wallConfig(e), messages: rows.results.map(toPublic) });
  }

  if (sm[2] === 'messages' && m === 'POST') {
    if (Number(request.headers.get('content-length') || 0) > MAX_PHOTO + 200000) return err('A foto ficou muito grande. Tente outra imagem.', 413);
    let form;
    try { form = await request.formData(); } catch { return err('Não foi possível ler o envio. Tente novamente.'); }
    const guestName = cleanText(form.get('name'), MAX_NAME);
    const body = cleanText(form.get('message'), MAX_MESSAGE);
    if (!guestName) return err('Por favor, informe seu nome.');
    if (!body) return err('Escreva uma mensagem carinhosa 💌');
    const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM mural_messages WHERE tenant_id = ?').bind(t.id).first();
    if ((count?.n || 0) >= MAX_PER_EVENT) return err('O mural atingiu o limite de mensagens.', 429);

    let photo = null, w = null, hgt = null;
    const file = form.get('photo');
    if (file && typeof file !== 'string' && file.size > 0) {
      if (file.size > MAX_PHOTO) return err('A foto ficou muito grande. Tente outra imagem.', 413);
      const buf = new Uint8Array(await file.arrayBuffer());
      const ct = detectImage(buf);
      if (!ct) return err('Formato de foto não suportado. Use JPG, PNG ou WebP.', 415);
      photo = hexId();
      await env.MEDIA.put(`mu/${t.id}/${photo}`, buf, { metadata: { ct } });
      w = Number(form.get('photoWidth')) || null;
      hgt = Number(form.get('photoHeight')) || null;
    }
    const status = e.moderationMode === 'manual' ? 'pending' : 'approved';
    const r = await env.DB.prepare('INSERT INTO mural_messages (tenant_id, guest_name, body, photo, photo_w, photo_h, status) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id')
      .bind(t.id, guestName, body, photo, w, hgt, status).first();
    return json({ ok: true, id: r.id, status });
  }
  return err('Não encontrado.', 404);
}

/** Páginas HTML: kind = 'guest' | 'wall' | 'painel'. */
export function muralPage(kind, { t, cfg, urls }) {
  const e = cfg ? ev(cfg) : muralDefaults();
  const boot = t ? { slug: t.slug, brideName: e.brideName, title: e.title, intro: e.intro, guestUrl: urls.guest, wallUrl: urls.wall } : {};
  const title = kind === 'wall' ? `Telão — Mural da ${e.brideName}` : kind === 'painel' ? 'Painel do mural' : `Mural do Casamento — ${e.brideName}`;
  const desc = `Deixe sua mensagem e foto para a ${e.brideName} e o casal. Mural ao vivo do casamento.`;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1${kind === 'painel' ? ',maximum-scale=1' : ''}">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
${kind === 'guest' ? '' : '<meta name="robots" content="noindex">'}
<meta name="theme-color" content="${kind === 'wall' ? '#15110f' : '#fbf7f1'}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Great+Vibes&family=Jost:wght@300;400;500;600&display=swap">
<link rel="stylesheet" href="/static/mural/mural.css?v=3">
</head><body class="min-h-dvh bg-ivory text-ink antialiased"><div id="root"></div>
<script>window.__MURAL=${JSON.stringify(boot).replace(/</g, '\\u003c')}</script>
<script src="/static/mural/${kind}.js?v=3"></script></body></html>`;
}

/**
 * Limpeza diária (cron): apaga recados e fotos dos murais cujo prazo (data do casamento + dias) já passou.
 * Os números de visitas (tabela events) não são tocados.
 * Apaga no máximo 400 fotos por execução (limite de operações por execução); o resto sai no dia seguinte.
 */
export async function cleanupMurals(env) {
  const pages = await env.DB.prepare("SELECT tenant_id, config FROM pages WHERE json_extract(config, '$.template') = 'mural'").all();
  const now = Date.now();
  let budget = 400;
  for (const pg of pages.results) {
    let cfg;
    try { cfg = JSON.parse(pg.config); } catch { continue; }
    const e = ev(cfg);
    const until = new Date(e.eventDate).getTime() + e.exportDays * 86400000 + 86400000; // 1 dia de folga
    if (now <= until) continue;
    const rows = await env.DB.prepare('SELECT id, photo FROM mural_messages WHERE tenant_id = ? LIMIT ?').bind(pg.tenant_id, Math.max(budget, 1)).all();
    if (!rows.results.length) continue;
    const done = [];
    for (const r of rows.results) {
      if (r.photo) {
        if (budget <= 0) break;
        try { await env.MEDIA.delete(`mu/${pg.tenant_id}/${r.photo}`); budget--; } catch { continue; }
      }
      done.push(r.id);
    }
    for (let i = 0; i < done.length; i += 90)
      await env.DB.prepare(`DELETE FROM mural_messages WHERE tenant_id = ? AND id IN (${done.slice(i, i + 90).map(() => '?').join(',')})`).bind(pg.tenant_id, ...done.slice(i, i + 90)).run();
    if (budget <= 0) break;
  }
}
