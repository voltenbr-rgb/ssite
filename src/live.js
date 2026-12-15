// Telão de live (TikTok): o telão (público, para capturar na transmissão) mostra nomes e emojis;
// o controle (link secreto) manda os comandos. Estado guardado em live_rooms (uma linha por página).
// Sincronização por "espera longa": o telão faz um pedido que só volta quando há novidade (ou ~17 s).

const EMOJIS = ['❤️', '🔥', '👑', '🚀', '👏', '💎', '🎉'];
const ESTILOS = ['delicado', 'robusto', 'vip', 'hq', 'realeza', 'arcade'];
const FUNDOS = ['gradiente', 'preto', 'chumbo', 'chroma'];
const TONS = ['padrao', 'branco', 'suave', 'quente'];
const MODOS_EMOJI = ['chuva', 'explosao'];
const NOME_MAX = 80, TEXTO_MAX = 120;
const WAIT_STEP = 500, WAIT_MAX_STEPS = 34; // ~17 s, abaixo do limite de consultas por pedido

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const err = (erro, status = 400) => json({ erro }, status);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.round(Math.min(b, Math.max(a, v)));
const num = (v) => typeof v === 'number' && Number.isFinite(v);

export const isLive = (cfg) => cfg && cfg.template === 'live';
export const newLiveKey = () => [...crypto.getRandomValues(new Uint8Array(18))].map((x) => x.toString(36).padStart(2, '0')).join('').slice(0, 28);

const DEFAULT = {
  eventoTipo: 'nenhum', nome: null, estilo: 'delicado', emojis: [], exibicao: 'fixo', segundos: 8, som: true,
  fundo: 'gradiente', escalaFonte: 100, tomTexto: 'padrao', brilhoTexto: 100, emojiModo: 'chuva', emojiSegundos: 5,
};

function toState(slug, row) {
  let s = {};
  try { s = row ? JSON.parse(row.state || '{}') : {}; } catch { s = {}; }
  const m = { ...DEFAULT, ...s };
  return {
    id: slug,
    eventoId: row ? row.evento_id : 0,
    configId: row ? row.config_id : 0,
    eventoTipo: ['nenhum', 'mostrar', 'limpar', 'emoji', 'boas_vindas'].includes(m.eventoTipo) ? m.eventoTipo : 'nenhum',
    nome: typeof m.nome === 'string' ? m.nome : null,
    estilo: ESTILOS.includes(m.estilo) ? m.estilo : 'delicado',
    emojis: Array.isArray(m.emojis) ? m.emojis.filter((e) => EMOJIS.includes(e)) : [],
    exibicao: m.exibicao === 'auto' ? 'auto' : 'fixo',
    segundos: num(m.segundos) ? clamp(m.segundos, 3, 15) : 8,
    som: m.som !== false,
    fundo: FUNDOS.includes(m.fundo) ? m.fundo : 'gradiente',
    escalaFonte: num(m.escalaFonte) ? clamp(m.escalaFonte, 60, 150) : 100,
    tomTexto: TONS.includes(m.tomTexto) ? m.tomTexto : 'padrao',
    brilhoTexto: num(m.brilhoTexto) ? clamp(m.brilhoTexto, 40, 100) : 100,
    emojiModo: MODOS_EMOJI.includes(m.emojiModo) ? m.emojiModo : 'chuva',
    emojiSegundos: num(m.emojiSegundos) ? clamp(m.emojiSegundos, 1, 15) : 5,
  };
}

const texto = (v, max) => {
  if (typeof v !== 'string') return null;
  const t = v.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  return t || null;
};
const emojis = (v) => (Array.isArray(v) ? [...new Set(v.filter((e) => EMOJIS.includes(e)))].slice(0, 7) : []);
function emojiPatch(b) {
  const p = {};
  if (MODOS_EMOJI.includes(b.emojiModo)) p.emojiModo = b.emojiModo;
  if (num(b.emojiSegundos)) p.emojiSegundos = clamp(b.emojiSegundos, 1, 15);
  return p;
}

// Aplica um comando do controle. Devolve { state } ou { error, status }.
function apply(cur, b) {
  if (b.acao === 'config') {
    const p = {};
    if (b.exibicao === 'fixo' || b.exibicao === 'auto') p.exibicao = b.exibicao;
    if (num(b.segundos)) p.segundos = clamp(b.segundos, 3, 15);
    if (typeof b.som === 'boolean') p.som = b.som;
    if (FUNDOS.includes(b.fundo)) p.fundo = b.fundo;
    if (num(b.escalaFonte)) p.escalaFonte = clamp(b.escalaFonte, 60, 150);
    if (TONS.includes(b.tomTexto)) p.tomTexto = b.tomTexto;
    if (num(b.brilhoTexto)) p.brilhoTexto = clamp(b.brilhoTexto, 40, 100);
    Object.assign(p, emojiPatch(b));
    return { patch: p, config: Object.keys(p).length > 0 };
  }
  if (b.acao === 'mostrar') {
    const nome = texto(b.nome, TEXTO_MAX);
    if (!nome) return { error: 'Nome obrigatório' };
    return { patch: { ...emojiPatch(b), eventoTipo: 'mostrar', nome, estilo: ESTILOS.includes(b.estilo) ? b.estilo : 'delicado', emojis: emojis(b.emojis) }, event: true };
  }
  if (b.acao === 'boas_vindas') return { patch: { ...emojiPatch(b), eventoTipo: 'boas_vindas', nome: texto(b.nome, NOME_MAX), emojis: emojis(b.emojis) }, event: true };
  if (b.acao === 'limpar') return { patch: { eventoTipo: 'limpar', nome: null, emojis: [] }, event: true };
  if (b.acao === 'emoji') {
    const e = emojis(b.emojis);
    if (!e.length) return { error: 'Nenhum emoji válido' };
    return { patch: { ...emojiPatch(b), eventoTipo: 'emoji', emojis: e }, event: true };
  }
  return { error: 'Ação inválida' };
}

function sameKey(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length || !a) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/**
 * Rotas /api/live/*. h = { getTenantBySlug, getConfig, currentTenant, urls(t) -> {wall, control} }
 */
export async function liveApi(request, env, url, h) {
  const p = url.pathname, m = request.method;
  if (!p.startsWith('/api/live/')) return null;

  // painel: trocar a chave do controle (o link antigo para de funcionar)
  if (p === '/api/live/admin/key' && m === 'POST') {
    const t = await h.currentTenant(env, request);
    if (!t) return err('Entre de novo no painel.', 401);
    const cfg = (await h.getConfig(env, t.id)) || {};
    if (!isLive(cfg)) return err('Esta página não é um telão de live.', 409);
    const next = { ...cfg, live: { ...(cfg.live || {}), key: newLiveKey() } };
    await env.DB.prepare("UPDATE pages SET config = ?, updated_at = datetime('now') WHERE tenant_id = ?").bind(JSON.stringify(next), t.id).run();
    return json({ ok: true, ...h.urls(t, next.live.key) });
  }
  if (p === '/api/live/admin' && m === 'GET') {
    const t = await h.currentTenant(env, request);
    if (!t) return err('Entre de novo no painel.', 401);
    const cfg = (await h.getConfig(env, t.id)) || {};
    if (!isLive(cfg)) return err('Esta página não é um telão de live.', 409);
    let key = cfg.live && cfg.live.key;
    if (!key) {
      key = newLiveKey();
      await env.DB.prepare("UPDATE pages SET config = ?, updated_at = datetime('now') WHERE tenant_id = ?").bind(JSON.stringify({ ...cfg, live: { ...(cfg.live || {}), key } }), t.id).run();
    }
    return json(h.urls(t, key));
  }

  const sm = p.match(/^\/api\/live\/([a-z0-9-]+)$/);
  if (!sm) return err('Não encontrado.', 404);
  const t = await h.getTenantBySlug(env, sm[1]);
  const cfg = t ? await h.getConfig(env, t.id) : null;
  if (!t || !isLive(cfg)) return err('Telão não encontrado.', 404);
  const read = () => env.DB.prepare('SELECT evento_id, config_id, state FROM live_rooms WHERE tenant_id = ?').bind(t.id).first();

  if (m === 'GET') {
    // espera longa: se o telão já tem o estado (e, c), segura o pedido até mudar
    const e = Number(url.searchParams.get('e')), c = Number(url.searchParams.get('c'));
    let row = await read();
    if (url.searchParams.get('w') === '1' && Number.isFinite(e) && Number.isFinite(c)) {
      for (let i = 0; i < WAIT_MAX_STEPS; i++) {
        if ((row ? row.evento_id : 0) !== e || (row ? row.config_id : 0) !== c) break;
        await new Promise((r) => setTimeout(r, WAIT_STEP));
        if (request.signal && request.signal.aborted) break;
        row = await read();
      }
    }
    return json(toState(t.slug, row));
  }

  if (m === 'POST') {
    const key = cfg.live && cfg.live.key;
    if (!sameKey(request.headers.get('x-live-key') || '', key || '')) return err('Link de controle inválido.', 403);
    const b = await request.json().catch(() => null);
    if (!b || typeof b !== 'object') return err('corpo inválido');
    const row = await read();
    const r = apply(null, b);
    if (r.error) return err(r.error);
    const cur = toState(t.slug, row);
    const { id, eventoId, configId, ...rest } = cur;
    const next = { ...rest, ...r.patch };
    if (!r.event && !r.config) return json(cur);
    const ne = (row ? row.evento_id : 0) + (r.event ? 1 : 0), nc = (row ? row.config_id : 0) + (r.config ? 1 : 0);
    await env.DB.prepare(`INSERT INTO live_rooms (tenant_id, evento_id, config_id, state, updated_at) VALUES (?, ?, ?, ?, datetime('now'))
      ON CONFLICT(tenant_id) DO UPDATE SET evento_id = excluded.evento_id, config_id = excluded.config_id, state = excluded.state, updated_at = excluded.updated_at`)
      .bind(t.id, ne, nc, JSON.stringify(next)).run();
    return json(toState(t.slug, { evento_id: ne, config_id: nc, state: JSON.stringify(next) }));
  }
  return err('Não encontrado.', 404);
}

/** Páginas HTML: kind = 'telao' | 'controle'. */
export function livePage(kind, { t }) {
  const name = t.business_name || 'Telão';
  const boot = { slug: t.slug, name };
  const fonts = 'https://fonts.googleapis.com/css2?family=Bangers&family=Cinzel+Decorative:wght@700;900&family=Cinzel:wght@600;700&family=Great+Vibes&family=Montserrat:wght@700;900&family=Orbitron:wght@700;900&family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Poppins:wght@600;700;800&family=Press+Start+2P&display=swap';
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<title>${esc(kind === 'controle' ? 'Controle do telão — ' + name : name)}</title>
<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#0b0a14">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fonts}">
<link rel="stylesheet" href="/static/live/live.css?v=1">
</head><body style="background:#0b0a14;color:#f1f5f9;-webkit-font-smoothing:antialiased"><div id="root"></div>
<script>window.__LIVE=${JSON.stringify(boot).replace(/</g, '\\u003c')}</script>
<script src="/static/live/${kind}.js?v=1"></script></body></html>`;
}
