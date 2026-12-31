// ssite — Worker principal (Cloudflare Workers + D1 + KV)
import { hashPassword, verifyPassword, createSession, readSession, destroySession, cookie, randomToken } from './auth.js';
import { renderPage, renderLegalPage, TEMPLATES, templateList, bookingInfo } from './render.js';
import { freeSlots, durationOf, toMin, monthDays, blocksBetween, dayPlan, nextDays } from './agenda.js';
import { renderBookingPage, linkTheme, LINK_MODELS } from './booking-ui.js';
import { defaultConfig, PLANS, TRIAL_DAYS, SEGMENTS, TIERS } from './defaults.js';
import { landingPage, signupPage, loginPage, appShell } from './templates.js';
import { muralApi, muralPage, isMural, cleanupMurals } from './mural.js';
import { liveApi, livePage, isLive } from './live.js';
import { afiliadoApi } from './afiliado.js';
import { demoConfig, demoBanner, demoSlug, DEMO_THEMES, stripPhotos } from './demo.js';

const RESERVED = new Set(['www', 'app', 'api', 'admin', 'painel', 'static', 'seed', 'm', 's', 'cadastro', 'entrar', 'sair', 'suporte', 'blog', 'mail', 'email', 'ajuda', 'planos', 'ssite', 'previa', 'demo', 'agendar']);
const EVENT_TYPES = new Set(['view', 'whatsapp', 'service', 'booking_open', 'booking', 'instagram']);
const BOOKING_STATUS = new Set(['novo', 'confirmado', 'concluido', 'cancelado']);
const MAX_IMAGE = 8 * 1024 * 1024;
const MAX_VIDEO = 24 * 1024 * 1024;

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
const html = (body, status = 200, headers = {}) => new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...headers } });
const err = (message, status = 400) => json({ error: message }, status);
const slugify = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
const validSlug = (s) => /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(s) && !RESERVED.has(s);
const nowBR = () => new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 16); // AAAA-MM-DDTHH:MM (horário de MS)
const brDay = (d = new Date()) => new Date(d.getTime() - 4 * 3600 * 1000).toISOString().slice(0, 10); // America/Campo_Grande
const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max);
const PASS_MIN = 4, PASS_MAX = 8;
const passError = (pw) => (pw.length < PASS_MIN || pw.length > PASS_MAX ? `A senha precisa ter de ${PASS_MIN} a ${PASS_MAX} caracteres.` : '');
const phoneKey = (v) => { const d = String(v || '').replace(/\D/g, ''); return d.length >= 10 && d.length <= 11 ? '55' + d : d; };
async function siteEvent(env, type, label = '') {
  try { await env.DB.prepare('INSERT INTO site_events (type, label, day) VALUES (?, ?, ?)').bind(type, label, brDay()).run(); } catch (_) {}
}

async function body(request) {
  const ct = request.headers.get('Content-Type') || '';
  if (!ct.includes('application/json')) throw new Error('Formato inválido.');
  return request.json();
}

function brand(env) { return env.BRAND_NAME || 'ssite'; }
function rootDomain(env) { return (env.ROOT_DOMAIN || '').toLowerCase(); }

function publicUrl(env, url, slug) {
  const root = rootDomain(env);
  // o link mostrado é sempre o oficial (slug.ssite.com.br), mesmo abrindo pelo endereço técnico da hospedagem
  if (root && !/^(localhost|127\.|\[::1\])/.test(url.hostname)) return `https://${slug}.${root}`;
  return `${url.origin}/s/${slug}`;
}

function tenantState(t) {
  if (!t) return 'missing';
  if (t.status === 'blocked') return 'blocked';
  if (t.status === 'trial' && t.trial_ends && t.trial_ends < new Date().toISOString()) return 'expired';
  return t.status; // trial | active
}

const publicTenant = (t, env, url) => ({
  id: t.id, slug: t.slug, business_name: t.business_name, owner_name: t.owner_name, username: t.username, email: t.email,
  whatsapp: t.whatsapp, segment: t.segment, plan: t.plan, status: t.status, state: tenantState(t),
  trial_ends: t.trial_ends, paid_until: t.paid_until, created_at: t.created_at, url: publicUrl(env, url, t.slug),
  tier: t.tier || 'completo', price: priceOf(t),
});
// Quanto a conta paga no período do plano dela (preço combinado ou o da tabela)
function priceOf(t) { return t.price != null ? Number(t.price) : (PLANS[t.plan] || PLANS.mensal).price; }
const monthlyOf = (t) => (t.plan === 'anual' ? priceOf(t) / 12 : priceOf(t));

async function getTenantBySlug(env, slug) {
  return env.DB.prepare('SELECT * FROM tenants WHERE slug = ?').bind(slug).first();
}
async function getConfig(env, tenantId) {
  const row = await env.DB.prepare('SELECT config FROM pages WHERE tenant_id = ?').bind(tenantId).first();
  return row ? JSON.parse(row.config) : null;
}

async function accountOf(env, t) {
  if (!t || !t.parent_id) return t;
  return (await env.DB.prepare('SELECT * FROM tenants WHERE id = ?').bind(t.parent_id).first()) || t;
}
// Foto de perfil da página: a escolhida no painel, senão a foto da capa, senão a primeira foto enviada
const okImg = (u) => { u = String(u || '').trim(); return /^(\/m\/[\w-]+|\/seed\/[\w./-]+|https:\/\/[^\s"'<>]+)$/.test(u) ? u : ''; };
async function avatarOf(env, t) {
  if (okImg(t.avatar)) return t.avatar;
  const pg = await env.DB.prepare("SELECT json_extract(config, '$.hero.photo') AS photo FROM pages WHERE tenant_id = ?").bind(t.id).first();
  if (okImg(pg?.photo)) return pg.photo;
  const md = await env.DB.prepare("SELECT id FROM media WHERE tenant_id = ? AND kind = 'image' ORDER BY created_at LIMIT 1").bind(t.id).first();
  return md ? '/m/' + md.id : '';
}

async function serveTenantPage(env, slug, embed = false, base = '', legal = null, kind = 'page', url = null) {
  const t = await getTenantBySlug(env, slug);
  if (!t) return html(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Página não encontrada</title><body style="font-family:system-ui;background:#0F0A10;color:#F7F0E6;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center"><div><h1>Página não encontrada</h1><p>Confira o endereço digitado.</p></div>`, 404);
  const state = tenantState(await accountOf(env, t));
  const cfg = (await getConfig(env, t.id)) || defaultConfig({ businessName: t.business_name, ownerName: t.owner_name, whatsapp: t.whatsapp });
  const offline = state === 'blocked' || state === 'expired';
  if (isLive(cfg) && !offline && !legal) {
    return html(livePage(kind === 'controle' ? 'controle' : 'telao', { t }), 200, { 'Cache-Control': 'no-store' });
  }
  if (isMural(cfg) && !offline && !legal) {
    return html(muralPage(kind === 'wall' ? 'wall' : 'guest', { t, cfg, urls: muralUrls(env, url, t) }), 200, { 'Cache-Control': 'no-cache' });
  }
  if (kind === 'agendar') {
    // Link direto de agendamento: só o passo a passo, com botão para a página completa
    const pageUrl = (base || '') + '/';
    const bi = bookingInfo(t, cfg);
    if (offline || !cfg.booking?.enabled || !bi.booking || isMural(cfg) || isLive(cfg)) return Response.redirect(new URL(pageUrl, url).toString(), 302);
    const img = await avatarOf(env, t);
    const abs = (u) => (!u ? '' : /^https:\/\//.test(u) ? u : new URL(u, url).toString());
    const preset = String(url.searchParams.get('servico') || url.searchParams.get('service') || '').slice(0, 80);
    const q = url.searchParams;
    const model = LINK_MODELS.includes(q.get('modelo')) ? q.get('modelo') : LINK_MODELS.includes(cfg.booking?.linkModel) ? cfg.booking.linkModel : 'passos';
    const keep = new URLSearchParams();
    if (preset) keep.set('servico', preset);
    if (q.get('modelo') && model !== 'passos') keep.set('modelo', model);
    if (['claro', 'escuro'].includes(q.get('tema'))) keep.set('tema', q.get('tema'));
    if (/^[0-9a-f]{6}$/i.test(q.get('cor') || '')) keep.set('cor', q.get('cor'));
    const canonical = new URL((base || '') + '/agendar', url).toString() + (keep.toString() ? '?' + keep : '');
    const ss = { slug: t.slug, wa: bi.wa, booking: true, thenWa: bi.thenWa, name: bi.name, preview: q.has('previa') };
    const c2 = linkTheme(model === 'carta' && cfg.booking?.carta?.theme && !q.get('tema') && !q.get('cor') ? { ...cfg, theme: { ...(cfg.theme || {}), ...cfg.booking.carta.theme } } : cfg, q.get('tema'), q.get('cor'));
    return html(renderBookingPage({ tenant: t, c: c2, ss, pageUrl, image: abs(img), preset, canonical, model }), 200, { 'Cache-Control': 'no-cache' });
  }
  if (legal) {
    const doc = offline ? null : renderLegalPage(t, cfg, legal, { base });
    if (!doc) return html('<!doctype html><meta charset="utf-8"><title>Não encontrado</title><p style="font-family:system-ui">Página não encontrada.</p>', 404);
    return html(doc, 200, { 'Cache-Control': 'no-cache' });
  }
  if (cfg.template === 'produto' && !offline && (cfg.preco?.modo || 'auto') === 'auto' && isMlLink(cfg.link)) {
    // preço já na página quando o sistema responde rápido; se não, a página busca sozinha depois
    const pr = await Promise.race([mlPrice(env, cfg.link), new Promise((r) => setTimeout(() => r(null), 1200))]);
    if (pr) cfg._price = pr;
  }
  return html(renderPage(t, cfg, { offline, embed, base }), 200, { 'Cache-Control': 'no-cache' });
}

// Endereços do mural: página do convidado e telão (no domínio oficial, slug.ssite.com.br)
function muralUrls(env, url, t) {
  const guest = publicUrl(env, url, t.slug);
  return { guest, wall: guest + '/telao' };
}

// apaga as fotos do mural de uma página (quando a conta é excluída)
async function dropMuralPhotos(env, id) {
  try {
    let cursor;
    do {
      const r = await env.MEDIA.list({ prefix: `mu/${id}/`, cursor });
      for (const k of r.keys) await env.MEDIA.delete(k.name);
      cursor = r.list_complete ? null : r.cursor;
    } while (cursor);
  } catch (_) {}
}

/* ---------------- validação da configuração ---------------- */
function sanitizeConfig(input) {
  // Mantém só estruturas JSON simples, limita tamanho de textos e listas.
  const walk = (v, depth = 0) => {
    if (depth > 6) return null;
    if (typeof v === 'string') return v.slice(0, 12000);
    if (typeof v === 'number' || typeof v === 'boolean' || v === null) return v;
    if (Array.isArray(v)) return v.slice(0, 60).map((x) => walk(x, depth + 1));
    if (typeof v === 'object') {
      const o = {};
      for (const [k, x] of Object.entries(v).slice(0, 60)) if (/^[a-zA-Z0-9_]{1,30}$/.test(k)) o[k] = walk(x, depth + 1);
      return o;
    }
    return null;
  };
  const out = walk(input);
  if (!out || typeof out !== 'object' || Array.isArray(out)) throw new Error('Configuração inválida.');
  const s = JSON.stringify(out);
  if (s.length > 200000) throw new Error('Página grande demais.');
  return out;
}

/* ---------------- autenticação ---------------- */
async function currentCtx(env, request) {
  const s = await readSession(env, request, 'ss_sess');
  if (!s || !s.tenant_id) return null;
  const accId = s.account_id || s.tenant_id;
  const account = await env.DB.prepare('SELECT * FROM tenants WHERE id = ?').bind(accId).first();
  if (!account) return null;
  let page = s.tenant_id === account.id ? account : await env.DB.prepare('SELECT * FROM tenants WHERE id = ? AND parent_id = ?').bind(s.tenant_id, account.id).first();
  if (!page) page = account;
  return { session: s, account, page };
}
// Página + config para as consultas de agenda; "previa-<código>" = demonstração (sem agendamentos)
async function bookingTarget(env, slug) {
  if (String(slug).startsWith('previa-livre-')) {
    // prévia na hora: horários da página modelo (só modelos de conta master)
    const b = await getTenantBySlug(env, slug.slice(13));
    if (!b || !isMasterId(env, b.parent_id || b.id)) return null;
    const row = await env.DB.prepare('SELECT config FROM pages WHERE tenant_id = ?').bind(b.id).first();
    return row ? { t: { id: 0, slug }, c: JSON.parse(row.config) } : null;
  }
  if (String(slug).startsWith('previa-')) {
    const d = await loadDemo(env, slug.slice(7));
    return d ? { t: { id: 0, slug }, c: d.cfg } : null;
  }
  const t = await getTenantBySlug(env, slug);
  if (!t) return null;
  const row = await env.DB.prepare('SELECT config FROM pages WHERE tenant_id = ?').bind(t.id).first();
  return { t, c: row ? JSON.parse(row.config) : {} };
}
const isMasterId = (env, id) => String(env.MASTER_ACCOUNTS || '').split(',').map((x) => Number(x.trim())).filter(Boolean).includes(id);
async function loadDemo(env, code) {
  if (!/^[a-z0-9]{6,12}$/.test(code || '')) return null;
  const d = await env.DB.prepare('SELECT * FROM demos WHERE code = ?').bind(code).first();
  if (!d) return null;
  return demoFromRow(env, d);
}
async function demoFromRow(env, d) {
  const base = await env.DB.prepare('SELECT t.*, p.config FROM tenants t JOIN pages p ON p.tenant_id = t.id WHERE t.id = ?').bind(d.base_id).first();
  const seller = await env.DB.prepare('SELECT owner_name, whatsapp FROM tenants WHERE id = ?').bind(d.account_id).first();
  if (!base || !seller) return null;
  const wa = String(seller.whatsapp || '').replace(/\D/g, '');
  const pf = await env.DB.prepare("SELECT data FROM account_notes WHERE account_id = ? AND key = 'perfil'").bind(d.account_id).first().catch(() => null);
  try { seller.instagram = String(JSON.parse(pf?.data || '{}').instagram || '').replace(/[^\w.]/g, '').slice(0, 40); } catch (_) {}
  return { demo: d, base, seller, wa, cfg: demoConfig(JSON.parse(base.config), base, d, wa) };
}
// Lista de pessoas das Mensagens prontas (account_notes 'contatos'): junta pelo WhatsApp ou pelo nome + negócio
async function saveContact(env, accountId, c) {
  const row = await env.DB.prepare("SELECT data FROM account_notes WHERE account_id = ? AND key = 'contatos'").bind(accountId).first();
  let list = []; try { list = row ? JSON.parse(row.data) || [] : []; } catch (_) {}
  if (!Array.isArray(list)) list = [];
  const norm = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const keyOf = (p) => String(p.wa || '').replace(/\D/g, '').slice(-9) || norm(p.nome) + '|' + norm(p.negocio);
  const now = new Date().toISOString();
  let p = list.find((x) => keyOf(x) === keyOf(c)) || list.find((x) => norm(x.negocio) === norm(c.negocio) && norm(c.negocio));
  if (!p) { p = { created: now }; list.unshift(p); }
  Object.assign(p, { nome: c.nome || p.nome || '', negocio: c.negocio || p.negocio || '', link: c.link || p.link || '', wa: c.wa || p.wa || '', ig: c.ig || p.ig || '', code: c.code || p.code, at: now });
  list.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  if (list.length > 200) list.length = 200;
  await env.DB.prepare("INSERT INTO account_notes (account_id, key, data, updated_at) VALUES (?, 'contatos', ?, datetime('now')) ON CONFLICT(account_id, key) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at").bind(accountId, JSON.stringify(list)).run();
}
// endereço da prévia pelo nome da pessoa: lidiane.ssite.com.br (sem bater com página real, palavra reservada ou outra prévia)
async function freeDemoSlug(env, person, name) {
  if (/^n[aã]o\s+(informad|tem|sei)/i.test(String(person || '').trim())) person = '';
  const words = String(person || '').trim().split(/\s+/).map(demoSlug).filter((w) => w && w !== 'seunegocio');
  const tries = [];
  if (words[0]) tries.push(words[0], words[0] + (words[1] || ''));
  tries.push(demoSlug(name));
  const base = tries.find((x) => x.length >= 3) || 'previa';
  for (let i = 0; i < 40; i++) {
    const cand = i < tries.length ? tries[i] : base + (i - tries.length + 2);
    if (!cand || cand.length < 3 || cand.length > 30 || RESERVED.has(cand)) continue;
    const used = await env.DB.prepare('SELECT 1 FROM tenants WHERE slug = ? UNION ALL SELECT 1 FROM demos WHERE slug = ?').bind(cand, cand).first();
    if (!used) return cand;
  }
  return null;
}
const demoLink = (env, url, code, slug) => { const r = rootDomain(env); return r && slug ? `https://${slug}.${r}` : (r ? 'https://' + r : url.origin) + '/previa/' + code; };
const cleanIg = (x) => { const s0 = String(x || '').trim().replace(/^.*instagram\.com\//i, '').replace(/^@/, '').split(/[/?#\s]/)[0]; return /^[\w.]{1,30}$/.test(s0) ? s0.toLowerCase() : ''; };
// Prévia na hora (página de vendas): a pessoa digita o nome e a área e vê a página dela. Nada é salvo.
const FREE_AREAS = {
  manicure: { base: 'exemplo', label: 'Nail Designer' },
  cilios: { base: 'modelo-cilios', label: 'Lash Designer' },
  sobrancelha: { base: 'modelo-cilios', label: 'Sobrancelhas' },
  cabelo: { base: 'modelo-cabelo', label: 'Cabelos' },
  maquiagem: { base: 'exemplo', label: 'Makeup' },
  estetica: { base: 'exemplo', label: 'Estética' },
  barbearia: { base: 'studioerick', label: 'Barbearia', prefix: true },
};
async function serveFreeDemo(env, request, url) {
  const q = url.searchParams;
  const page = await getTenantBySlug(env, clean(q.get('de'), 40));
  const nf = () => html('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><p style="font-family:system-ui;padding:24px">Prévia indisponível.</p>', 404);
  if (!page) return nf();
  const accId = page.parent_id || page.id;
  if (!isMasterId(env, accId)) return nf();
  const area = FREE_AREAS[q.get('area')] || FREE_AREAS.manicure;
  const nome = clean(q.get('nome'), 30).replace(/[<>]/g, '');
  if (nome.length < 2) return nf();
  const cap = (x) => x.replace(/(^|\s)(\p{L})/gu, (m0, a, b) => a + b.toUpperCase());
  const first = cap(nome.toLowerCase()).split(/\s+/)[0];
  const negocio = clean(q.get('negocio'), 50).replace(/[<>]/g, '') || (area.prefix ? `${area.label} ${first}` : `${first} ${area.label}`);
  const acc = await env.DB.prepare('SELECT * FROM tenants WHERE id = ?').bind(accId).first();
  const base = (await accountPages(env, acc)).find((x) => x.slug === area.base);
  if (!base) return nf();
  const row = { code: 'xlivre', account_id: accId, base_id: base.id, name: negocio, city: '', person: cap(nome.toLowerCase()), theme: null, slug: null, views: 0, free: true };
  const d = await demoFromRow(env, row);
  if (!d) return nf();
  return serveDemo(env, request, url, null, d);
}
async function serveDemo(env, request, url, code, pre) {
  const d = pre || await loadDemo(env, code);
  if (!d) return html('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prévia não encontrada</title><p style="font-family:system-ui;padding:24px">Essa prévia não existe mais.</p>', 404);
  // a abertura é contada pela própria página (só gente de verdade, uma vez por aparelho): ver /api/previa/<código>/visto
  const fake = { ...d.base, id: 0, slug: d.demo.free ? 'previa-livre-' + d.base.slug : 'previa-' + d.demo.code, business_name: d.demo.name, whatsapp: d.wa };
  let doc = renderPage(fake, d.cfg, { preview: true });
  const seller = String(d.seller.owner_name || '').trim().split(/\s+/)[0];
  doc = doc.replace(/<body([^>]*)>/i, (m0) => m0 + demoBanner(d.demo, rootDomain(env) || 'ssite.com.br', d.wa, seller, d.seller.instagram, !!d.cfg.demo?.privacy));
  doc = doc.replace(/<title>[^<]*<\/title>/i, `<title>${String(d.demo.name).replace(/[<&]/g, '')} · prévia</title>`);
  return html(doc, 200, { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' });
}
async function currentTenant(env, request) {
  const c = await currentCtx(env, request);
  return c ? c.page : null;
}
async function accountPages(env, account) {
  const r = await env.DB.prepare('SELECT * FROM tenants WHERE id = ? OR parent_id = ? ORDER BY (parent_id IS NOT NULL), id').bind(account.id, account.id).all();
  return r.results;
}
async function isAdmin(env, request) {
  const s = await readSession(env, request, 'ss_admin');
  return !!(s && s.is_admin);
}

// Contador de uso: soma as requisições em memória e grava no banco de vez em quando (1 gravação a cada ~40 requisições)
const USE = { n: 0, day: '', at: 0 };
function countUse(env, ctx) {
  const day = new Date().toISOString().slice(0, 10); // dia UTC: o limite grátis zera à meia-noite UTC
  if (USE.day && USE.day !== day && USE.n) flushUse(env, ctx);
  USE.day = day; USE.n++;
  const now = Date.now();
  if (USE.n >= 40 || now - USE.at > 60000) flushUse(env, ctx);
}
function flushUse(env, ctx) {
  const n = USE.n, day = USE.day; USE.n = 0; USE.at = Date.now();
  if (!n || !env.DB) return;
  const p = env.DB.prepare('INSERT INTO usage_daily (day, req) VALUES (?, ?) ON CONFLICT(day) DO UPDATE SET req = req + excluded.req').bind(day, n).run().catch(() => {});
  try { ctx.waitUntil(p); } catch (_) {}
}

/* ---------------- API ---------------- */
async function api(request, env, url) {
  const p = url.pathname;
  const m = request.method;
  const secure = url.protocol === 'https:';

  // ---- público: métricas e agendamentos da página ----
  if (p === '/api/t' && m === 'POST') {
    let d; try { d = JSON.parse(await request.text()); } catch { return new Response(null, { status: 204 }); }
    if (!EVENT_TYPES.has(d.type)) return new Response(null, { status: 204 });
    const t = await getTenantBySlug(env, clean(d.slug, 40));
    if (t) await env.DB.prepare('INSERT INTO events (tenant_id, type, label, day) VALUES (?, ?, ?, ?)').bind(t.id, d.type, clean(d.label, 80), brDay()).run();
    return new Response(null, { status: 204 });
  }
  // Horários livres de um dia (página pública)
  if (p === '/api/slots' && m === 'GET') {
    const bt = await bookingTarget(env, clean(url.searchParams.get('slug'), 40));
    const date = url.searchParams.get('date') || '';
    if (!bt || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return err('Dados inválidos.');
    const { t, c } = bt;
    return json(await freeSlots(env, t.id, c, date, clean(url.searchParams.get('service'), 80), nowBR()), 200, { 'Cache-Control': 'no-store' });
  }
  // Prévia aberta por uma pessoa de verdade (o WhatsApp e outros robôs que montam a prévia do link não rodam o script)
  const pvv = p.match(/^\/api\/previa\/([a-z0-9]{6,12})\/visto$/);
  if (pvv && m === 'POST') {
    const ua = request.headers.get('user-agent') || '';
    if (/bot|crawl|spider|preview|facebookexternalhit|whatsapp|telegram|slack|discord/i.test(ua)) return json({ ok: true });
    const demo = await env.DB.prepare('SELECT account_id FROM demos WHERE code = ?').bind(pvv[1]).first();
    if (!demo) return json({ ok: true });
    const ctx = await currentCtx(env, request).catch(() => null);
    if (ctx && ctx.account.id === demo.account_id) return json({ ok: true, seller: true });
    const d = await body(request);
    await env.DB.prepare(d.first ? "UPDATE demos SET views = views + 1, last_view = datetime('now') WHERE code = ?" : "UPDATE demos SET last_view = datetime('now') WHERE code = ?").bind(pvv[1]).run();
    return json({ ok: true });
  }
  // Prévia: cliques no Instagram do vendedor e em "Quero a minha"
  const pck = p.match(/^\/api\/previa\/([a-z0-9]{6,12})\/(ig|quero)$/);
  if (pck && m === 'POST') {
    const ua = request.headers.get('user-agent') || '';
    if (/bot|crawl|spider|preview|facebookexternalhit|whatsapp|telegram/i.test(ua)) return json({ ok: true });
    const demo = await env.DB.prepare('SELECT account_id FROM demos WHERE code = ?').bind(pck[1]).first();
    if (!demo) return json({ ok: true });
    const ctx = await currentCtx(env, request).catch(() => null);
    if (ctx && ctx.account.id === demo.account_id) return json({ ok: true, seller: true });
    await env.DB.prepare(`UPDATE demos SET ${pck[2] === 'ig' ? 'ig_clicks = ig_clicks + 1' : 'want_clicks = want_clicks + 1'} WHERE code = ?`).bind(pck[1]).run();
    return json({ ok: true });
  }
  // Prévia: cor que a cliente escolheu ao experimentar (fica anotada para o Erick e vale ao criar a conta)
  const pc = p.match(/^\/api\/previa\/([a-z0-9]{6,12})\/cor$/);
  if (pc && m === 'POST') {
    const d = await body(request);
    if (!DEMO_THEMES[d.cor]) return err('Cor inválida.');
    await env.DB.prepare('UPDATE demos SET theme = ? WHERE code = ? AND converted_slug IS NULL').bind(d.cor, pc[1]).run();
    return json({ ok: true });
  }
  // Preço do anúncio do Mercado Livre (só links do Mercado Livre; com cache de 30 min)
  if (p === '/api/preco' && m === 'GET') {
    const link = String(url.searchParams.get('link') || '').slice(0, 300);
    if (!isMlLink(link)) return err('Link inválido.');
    const pr = await mlPrice(env, link, 4000);
    return json(pr || { ok: false }, 200, { 'Cache-Control': 'public, max-age=300' });
  }
  // Situação de cada dia do mês (calendário do cliente): livre, lotado, fechado, feriado, bloqueado
  if (p === '/api/days' && m === 'GET') {
    const bt = await bookingTarget(env, clean(url.searchParams.get('slug'), 40));
    const month = url.searchParams.get('month') || '';
    if (!bt || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return err('Dados inválidos.');
    const { t, c } = bt;
    return json({ days: await monthDays(env, t.id, c, month, clean(url.searchParams.get('service'), 80), nowBR()) }, 200, { 'Cache-Control': 'no-store' });
  }
  // Próximos dias com horários livres (link de agendamento em formato Carta ou Horários livres)
  if (p === '/api/next' && m === 'GET') {
    const bt = await bookingTarget(env, clean(url.searchParams.get('slug'), 40));
    if (!bt) return err('Dados inválidos.');
    const n = Math.min(31, Math.max(1, Number(url.searchParams.get('days')) || 21));
    const { t, c } = bt;
    return json(await nextDays(env, t.id, c, clean(url.searchParams.get('service'), 80), nowBR(), n), 200, { 'Cache-Control': 'no-store' });
  }
  if (p === '/api/book' && m === 'POST') {
    const d = await body(request);
    if (d.website) return json({ ok: true }); // robô (campo escondido preenchido)
    const t = await getTenantBySlug(env, clean(d.slug, 40));
    if (!t || !['trial', 'active'].includes(tenantState(await accountOf(env, t)))) return err('Página indisponível.', 404);
    const name = clean(d.name, 80), phone = String(d.phone || '').replace(/\D/g, '').slice(0, 15);
    if (!name || phone.length < 10) return err('Nome e WhatsApp são obrigatórios.');
    const date = /^\d{4}-\d{2}-\d{2}$/.test(d.date || '') ? d.date : null;
    const time = /^\d{2}:\d{2}$/.test(d.time || '') ? d.time : null;
    const service = clean(d.service, 80);
    const row = await env.DB.prepare('SELECT config FROM pages WHERE tenant_id = ?').bind(t.id).first();
    const c = row ? JSON.parse(row.config) : {};
    // no máximo 3 agendamentos em aberto por celular nesta página
    const open = await env.DB.prepare("SELECT COUNT(*) AS n FROM bookings WHERE tenant_id = ? AND client_phone = ? AND status IN ('novo', 'confirmado') AND (date IS NULL OR date >= ?)").bind(t.id, phone, brDay()).first();
    if ((open?.n || 0) >= 3) return err('Você já tem 3 agendamentos em aberto aqui. Fale com o profissional pelo WhatsApp.', 429);
    // confere de novo se o horário está livre (o cliente pode ter demorado para enviar)
    let dur = null;
    if (date && time) {
      const fs = await freeSlots(env, t.id, c, date, service, nowBR());
      if (fs.closed) return err(fs.reason || 'Não há atendimento nesse dia.', 409);
      if (!fs.free) {
        if (!fs.times.includes(time)) return err('Esse horário acabou de ser ocupado. Escolha outro, por favor.', 409);
        dur = fs.duration;
      }
    }
    const source = d.source === 'link' ? 'link' : null;
    const ins = await env.DB.prepare('INSERT INTO bookings (tenant_id, client_name, client_phone, service, date, time, note, duration, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id').bind(t.id, name, phone, service, date, time, clean(d.note, 300), dur, source).first();
    if (dur && ins) {
      // duas pessoas no mesmo segundo: fica quem chegou primeiro
      const others = (await env.DB.prepare("SELECT id, time, service, duration FROM bookings WHERE tenant_id = ? AND date = ? AND status != 'cancelado' AND id < ? AND time IS NOT NULL").bind(t.id, date, ins.id).all()).results;
      const s0 = toMin(time), e0 = s0 + dur;
      if (others.some((o) => { const s1 = toMin(o.time); const e1 = s1 + (Number(o.duration) || durationOf(c, o.service)); return s0 < e1 && e0 > s1; })) {
        await env.DB.prepare('DELETE FROM bookings WHERE id = ?').bind(ins.id).run();
        return err('Esse horário acabou de ser ocupado. Escolha outro, por favor.', 409);
      }
    }
    await env.DB.prepare('INSERT INTO events (tenant_id, type, label, day) VALUES (?, ?, ?, ?)').bind(t.id, 'booking', service, brDay()).run();
    return json({ ok: true });
  }

  if (p === '/api/site-event' && m === 'POST') {
    let d; try { d = JSON.parse(await request.text()); } catch { return new Response(null, { status: 204 }); }
    if (['landing', 'signup_start', 'demo_click'].includes(d.type)) await siteEvent(env, d.type, clean(d.label, 60));
    return new Response(null, { status: 204 });
  }
  if (p === '/api/templates' && m === 'GET') {
    // Contas master (MASTER_ACCOUNTS, ex.: "3") também veem os modelos exclusivos.
    const ctx = await currentCtx(env, request).catch(() => null);
    const masters = String(env.MASTER_ACCOUNTS || '').split(',').map((x) => Number(x.trim())).filter(Boolean);
    const master = !!(ctx && masters.includes(ctx.account.id));
    const list = Object.values(TEMPLATES).filter((t) => master || !t.hidden).map(({ render, ...t }) => ({ ...t, exclusive: !!t.hidden }));
    // Uma página pronta de cada modelo, para "Ver exemplo" (vitrine primeiro)
    const rows = (await env.DB.prepare(`SELECT t.slug, COALESCE(json_extract(p.config, '$.template'), 'glamour') AS tpl
      FROM tenants t JOIN pages p ON p.tenant_id = t.id
      WHERE t.status IN ('active', 'trial') ORDER BY (t.showcase = 0), t.showcase, t.id`).all()).results;
    const ex = {};
    for (const r of rows) if (!ex[r.tpl]) ex[r.tpl] = publicUrl(env, url, r.slug);
    return json({ templates: list.map((t) => ({ ...t, example: ex[t.id] || '' })) });
  }

  // ---- cadastro / login ----
  if (p === '/api/slug-check' && m === 'GET') {
    const s = slugify(url.searchParams.get('s'));
    if (!validSlug(s)) return json({ slug: s, available: false, reason: 'Use de 3 a 30 letras, números ou hífen.' });
    const exists = await getTenantBySlug(env, s);
    const mine = exists ? await currentTenant(env, request) : null;
    const ok = !exists || (mine && mine.id === exists.id);
    return json({ slug: s, available: ok, reason: ok ? '' : 'Esse link já está em uso.' });
  }
  if (p === '/api/signup' && m === 'POST') {
    const d = await body(request);
    const business = clean(d.business_name, 80), owner = clean(d.owner_name, 80);
    const email = clean(d.email, 120).toLowerCase(), whatsapp = String(d.whatsapp || '').replace(/\D/g, '').slice(0, 15);
    const slug = slugify(d.slug || business), plan = PLANS[d.plan] ? d.plan : 'mensal';
    const password = String(d.password || '');
    if (!business || !owner) return err('Preencha o nome do negócio e o seu nome.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return err('E-mail inválido.');
    if (whatsapp.length < 10) return err('WhatsApp inválido (use DDD).');
    if (!validSlug(slug)) return err('Endereço inválido. Use de 3 a 30 letras, números ou hífen.');
    if (passError(password)) return err(passError(password));
    const wa = whatsapp.startsWith('55') ? whatsapp : '55' + whatsapp;
    const dup = await env.DB.prepare('SELECT slug, email, username, whatsapp FROM tenants WHERE slug = ? OR email = ? OR username = ? OR (whatsapp = ? AND parent_id IS NULL)').bind(slug, email, slug, wa).first();
    if (dup) return err(dup.email === email ? 'Esse e-mail já tem cadastro. Entre na sua conta.' : dup.whatsapp === wa ? 'Esse WhatsApp já tem cadastro. Entre na sua conta.' : 'Esse link já está em uso.', 409);
    const trialEnds = new Date(Date.now() + TRIAL_DAYS * 86400000).toISOString();
    const res = await env.DB.prepare("INSERT INTO tenants (slug, business_name, owner_name, username, email, whatsapp, segment, password_hash, plan, status, trial_ends, tier, max_pages) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'simples', 1) RETURNING id")
      .bind(slug, business, owner, slug, email, wa, clean(d.segment, 40), await hashPassword(password), plan, 'trial', trialEnds).first();
    const cfg0 = defaultConfig({ businessName: business, ownerName: owner, whatsapp: wa, city: clean(d.city, 60) });
    if (TEMPLATES[d.template]) cfg0.template = d.template;
    await env.DB.prepare('INSERT INTO pages (tenant_id, config) VALUES (?, ?)').bind(res.id, JSON.stringify(cfg0)).run();
    await siteEvent(env, 'signup', slug);
    const token = await createSession(env, { tenantId: res.id });
    return json({ ok: true, slug }, 200, { 'Set-Cookie': cookie('ss_sess', token, { secure }) });
  }
  if (p === '/api/login' && m === 'POST') {
    const d = await body(request);
    const login = clean(d.login, 120).toLowerCase();
    const key = slugify(login).replace(/-/g, ''); // "Vitória Carvalho" -> "vitoriacarvalho"
    const digits = login.replace(/\D/g, '');
    const isPhone = digits.length >= 10 && digits.length <= 13 && /^[\d\s()+.-]+$/.test(login);
    // Telefone: aceita com ou sem traço, espaço, parênteses, +55 e com ou sem o 9 da frente
    const nat = digits.length >= 12 && digits.startsWith('55') ? digits.slice(2) : digits;
    const t = isPhone
      ? ((await env.DB.prepare('SELECT * FROM tenants WHERE substr(whatsapp, -8) = ? ORDER BY (parent_id IS NOT NULL), id').bind(nat.slice(-8)).all()).results
          .find((x) => { const w = String(x.whatsapp || '').replace(/\D/g, ''); return (w.length >= 12 && w.startsWith('55') ? w.slice(2) : w).slice(0, 2) === nat.slice(0, 2); }) || null)
      : await env.DB.prepare("SELECT * FROM tenants WHERE replace(lower(username), '-', '') = ? OR lower(email) = ? OR replace(slug, '-', '') = ? ORDER BY (parent_id IS NOT NULL) LIMIT 1").bind(key, login, key).first();
    const acc = await accountOf(env, t);
    if (!acc || !(await verifyPassword(String(d.password || ''), acc.password_hash))) return err('Usuário ou senha incorretos.', 401);
    const token = await createSession(env, { tenantId: t.id, accountId: acc.id });
    const pages = (await accountPages(env, acc)).map((x) => ({ id: x.id, slug: x.slug, business_name: x.business_name, main: !x.parent_id }));
    return json({ ok: true, pages: pages.length > 1 ? pages : [] }, 200, { 'Set-Cookie': cookie('ss_sess', token, { secure }) });
  }
  if (p === '/api/logout' && m === 'POST') {
    await destroySession(env, request, 'ss_sess');
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('ss_sess', '', { maxAge: 0, secure }) });
  }

  // ---- admin ----
  if (p.startsWith('/api/admin/')) return adminApi(request, env, url, secure);

  // ---- painel do assinante (precisa de login) ----
  const t = await currentTenant(env, request);
  if (!t) return err('Faça login novamente.', 401);

  const ctx = await currentCtx(env, request);
  const acc = ctx.account;
  if (p === '/api/pages' && m === 'GET') {
    const days = Math.min(90, Math.max(1, Number(url.searchParams.get('days')) || 30));
    const from = brDay(new Date(Date.now() - (days - 1) * 86400000));
    const pages = await accountPages(env, acc);
    const ids = pages.map((x) => x.id);
    const qs = ids.map(() => '?').join(',');
    const [ev, bk, cv] = await env.DB.batch([
      env.DB.prepare(`SELECT tenant_id, type, COUNT(*) AS n FROM events WHERE tenant_id IN (${qs}) AND day >= ? GROUP BY tenant_id, type`).bind(...ids, from),
      env.DB.prepare(`SELECT tenant_id, COUNT(*) AS n, SUM(CASE WHEN status = 'novo' THEN 1 ELSE 0 END) AS pending FROM bookings WHERE tenant_id IN (${qs}) GROUP BY tenant_id`).bind(...ids),
      env.DB.prepare(`SELECT tenant_id, json_extract(config, '$.hero.photo') AS photo FROM pages WHERE tenant_id IN (${qs})`).bind(...ids),
    ]);
    const covers = {}; cv.results.forEach((r) => { covers[r.tenant_id] = okImg(r.photo); });
    const stats = {}; ev.results.forEach((r) => { (stats[r.tenant_id] = stats[r.tenant_id] || {})[r.type] = r.n; });
    const bks = {}; bk.results.forEach((r) => { bks[r.tenant_id] = r; });
    return json({
      days, current: t.id, max: acc.max_pages || 1, tier: acc.tier || 'simples',
      pages: pages.map((x) => ({ id: x.id, slug: x.slug, business_name: x.business_name, url: publicUrl(env, url, x.slug), main: !x.parent_id, avatar: okImg(x.avatar) || covers[x.id] || '',
        views: stats[x.id]?.view || 0, clicks: (stats[x.id]?.whatsapp || 0) + (stats[x.id]?.booking_open || 0), services: stats[x.id]?.service || 0,
        bookings_period: stats[x.id]?.booking || 0, bookings: bks[x.id]?.n || 0, pending: bks[x.id]?.pending || 0 })),
    });
  }
  if (p === '/api/pages/switch' && m === 'POST') {
    const d = await body(request);
    const pg = (await accountPages(env, acc)).find((x) => x.id === Number(d.id));
    if (!pg) return err('Página não encontrada.', 404);
    await env.DB.prepare('UPDATE sessions SET tenant_id = ? WHERE token = ?').bind(pg.id, ctx.session.token).run();
    return json({ ok: true });
  }
  if (p === '/api/pages' && m === 'POST') {
    const d = await body(request);
    const pages = await accountPages(env, acc);
    if (pages.length >= (acc.max_pages || 1)) return err(`Seu plano permite ${acc.max_pages || 1} página${(acc.max_pages || 1) > 1 ? 's' : ''}. Fale com o suporte para liberar mais.`, 403);
    const business = clean(d.business_name, 80);
    const slug = slugify(d.slug || business);
    if (!business) return err('Digite o nome da página.');
    if (!validSlug(slug)) return err('Link inválido. Use de 3 a 30 letras, números ou hífen.');
    if (await env.DB.prepare('SELECT id FROM tenants WHERE slug = ? OR username = ?').bind(slug, slug).first()) return err('Esse link já está em uso.', 409);
    const wa = String(d.whatsapp || '').replace(/\D/g, '') || acc.whatsapp;
    const res = await env.DB.prepare('INSERT INTO tenants (slug, business_name, owner_name, username, email, whatsapp, segment, password_hash, plan, status, trial_ends, paid_until, tier, max_pages, parent_id) VALUES (?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?) RETURNING id')
      .bind(slug, business, acc.owner_name, slug, wa.startsWith('55') ? wa : '55' + wa, clean(d.segment, 40) || acc.segment, acc.password_hash, acc.plan, acc.status, acc.trial_ends, acc.paid_until, acc.tier || 'simples', acc.id).first();
    const cfg0 = defaultConfig({ businessName: business, ownerName: acc.owner_name, whatsapp: wa.startsWith('55') ? wa : '55' + wa, city: clean(d.city, 60) });
    if (TEMPLATES[d.template]) { cfg0.template = d.template; if (TEMPLATES[d.template].theme) cfg0.theme = { ...TEMPLATES[d.template].theme }; }
    await env.DB.prepare('INSERT INTO pages (tenant_id, config) VALUES (?, ?)').bind(res.id, JSON.stringify(cfg0)).run();
    await env.DB.prepare('UPDATE sessions SET tenant_id = ? WHERE token = ?').bind(res.id, ctx.session.token).run();
    return json({ ok: true, id: res.id, slug });
  }

  // ---- Anotações da conta (ex.: mensagens prontas) ----
  const nk = p.match(/^\/api\/notas\/([a-z0-9-]{2,40})$/);
  if (nk) {
    if (m === 'GET') { const r = await env.DB.prepare('SELECT data FROM account_notes WHERE account_id = ? AND key = ?').bind(acc.id, nk[1]).first(); return json({ data: r ? JSON.parse(r.data) : null }); }
    if (m === 'PUT') {
      const d = await body(request);
      const txt = JSON.stringify(d.data ?? null);
      if (txt.length > 100000) return err('Texto grande demais.');
      await env.DB.prepare("INSERT INTO account_notes (account_id, key, data, updated_at) VALUES (?, ?, ?, datetime('now')) ON CONFLICT(account_id, key) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at").bind(acc.id, nk[1], txt).run();
      return json({ ok: true });
    }
  }
  // ---- Uso do sistema (só conta master) ----
  if (p === '/api/uso' && m === 'GET') {
    if (!isMasterId(env, acc.id)) return err('Disponível só na conta principal do S-Site.', 403);
    const r = await env.DB.prepare('SELECT day, req FROM usage_daily ORDER BY day DESC LIMIT 30').all();
    const today = new Date().toISOString().slice(0, 10);
    const pending = USE.day === today ? USE.n : 0;
    const days = (r.results || []).map((x) => ({ day: x.day, req: x.req + (x.day === today ? pending : 0) }));
    if (!days.length || days[0].day !== today) days.unshift({ day: today, req: pending });
    const meta = r.meta || {};
    const counts = await env.DB.prepare('SELECT (SELECT COUNT(*) FROM tenants) AS pages, (SELECT COUNT(*) FROM tenants WHERE parent_id IS NULL) AS accounts, (SELECT COUNT(*) FROM bookings) AS bookings').first();
    return json({ days, limit: 100000, dbBytes: meta.size_after || null, dbLimit: 5e9, counts });
  }
  // ---- Demonstrações personalizadas (só contas master) ----
  if (p.startsWith('/api/demos')) {
    if (!isMasterId(env, acc.id)) return err('Disponível só na conta principal do S-Site.', 403);
    if (p === '/api/demos' && m === 'GET') {
      const r = await env.DB.prepare('SELECT d.*, t.business_name AS base_name, t.slug AS base_slug FROM demos d LEFT JOIN tenants t ON t.id = d.base_id WHERE d.account_id = ? ORDER BY d.created_at DESC LIMIT 500').bind(acc.id).all();
      const bases = (await accountPages(env, acc)).map((x) => ({ id: x.id, slug: x.slug, name: x.business_name }));
      return json({ demos: r.results, bases, root: rootDomain(env) || 'ssite.com.br', themes: Object.fromEntries(Object.entries(DEMO_THEMES).map(([k, v]) => [k, { name: v.name, accent: v.accent, bg: v.bg }])) });
    }
    if (p === '/api/demos' && m === 'POST') {
      const d = await body(request);
      const name = clean(d.name, 60), city = clean(d.city, 60), person = clean(d.person, 40), theme = DEMO_THEMES[d.theme] ? d.theme : null;
      if (name.length < 2) return err('Digite o nome do negócio.');
      const base = (await accountPages(env, acc)).find((x) => x.id === Number(d.base));
      if (!base) return err('Escolha a página modelo.');
      const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM demos WHERE account_id = ?').bind(acc.id).first();
      if ((n?.n || 0) >= 500) return err('Muitas prévias. Apague algumas antigas.');
      const code = randomToken(6).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8).padEnd(8, 'x');
      const slug = await freeDemoSlug(env, person, name), ig = cleanIg(d.instagram);
      await env.DB.prepare('INSERT INTO demos (code, account_id, base_id, name, city, person, theme, slug, instagram) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(code, acc.id, base.id, name, city || null, person || null, theme, slug, ig || null).run();
      // a pessoa já entra na lista das Mensagens prontas, com o link da prévia
      const link = demoLink(env, url, code, slug);
      await saveContact(env, acc.id, { nome: person, negocio: name, link, wa: String(d.wa || '').replace(/[^\d() +-]/g, '').slice(0, 20), code, ig }).catch(() => {});
      return json({ ok: true, code, link, slug });
    }
    const dm = p.match(/^\/api\/demos\/([a-z0-9]{6,12})(\/converter)?$/);
    if (dm && m === 'PATCH' && !dm[2]) {
      // corrige o Instagram da pessoa depois
      const d = await body(request);
      const ig = cleanIg(d.instagram);
      if (d.instagram && !ig) return err('Instagram inválido. Use o @ ou o link do perfil.');
      await env.DB.prepare('UPDATE demos SET instagram = ? WHERE code = ? AND account_id = ?').bind(ig || null, dm[1], acc.id).run();
      return json({ ok: true, instagram: ig });
    }
    if (dm && m === 'DELETE' && !dm[2]) {
      await env.DB.prepare('DELETE FROM demos WHERE code = ? AND account_id = ?').bind(dm[1], acc.id).run();
      return json({ ok: true });
    }
    if (dm && dm[2] && m === 'POST') {
      // Transforma a prévia numa conta de verdade (7 dias grátis) para a cliente
      const dd = await loadDemo(env, dm[1]);
      if (!dd || dd.demo.account_id !== acc.id) return err('Prévia não encontrada.', 404);
      const d = await body(request);
      const slug = slugify(d.slug || dd.demo.name), owner = clean(d.owner_name, 80) || clean(dd.demo.person, 80);
      const wa0 = String(d.whatsapp || '').replace(/\D/g, '').slice(0, 15), wa = wa0.startsWith('55') ? wa0 : '55' + wa0;
      const password = String(d.password || '');
      if (!owner) return err('Digite o nome da dona do negócio.');
      if (wa0.length < 10) return err('WhatsApp da cliente inválido (use DDD).');
      if (!validSlug(slug)) return err('Endereço inválido. Use de 3 a 30 letras, números ou hífen.');
      if (passError(password)) return err(passError(password));
      const dup = await env.DB.prepare('SELECT slug, whatsapp FROM tenants WHERE slug = ? OR username = ? OR (whatsapp = ? AND parent_id IS NULL)').bind(slug, slug, wa).first();
      if (dup) return err(dup.whatsapp === wa ? 'Esse WhatsApp já tem conta.' : 'Esse endereço já está em uso.', 409);
      const trialEnds = new Date(Date.now() + TRIAL_DAYS * 86400000).toISOString();
      const res = await env.DB.prepare("INSERT INTO tenants (slug, business_name, owner_name, username, email, whatsapp, segment, password_hash, plan, status, trial_ends, tier, max_pages) VALUES (?, ?, ?, ?, NULL, ?, ?, ?, 'mensal', 'trial', ?, 'completo', 1) RETURNING id")
        .bind(slug, dd.demo.name, owner, slug, wa, clean(dd.base.segment, 40), await hashPassword(password), trialEnds).first();
      const cfg = stripPhotos(demoConfig(JSON.parse(dd.base.config), dd.base, { ...dd.demo, person: owner }, wa));
      await env.DB.prepare('INSERT INTO pages (tenant_id, config) VALUES (?, ?)').bind(res.id, JSON.stringify(cfg)).run();
      await env.DB.prepare('UPDATE demos SET converted_slug = ? WHERE code = ?').bind(slug, dm[1]).run();
      await siteEvent(env, 'signup', slug);
      return json({ ok: true, slug, url: publicUrl(env, url, slug) });
    }
    return err('Não encontrado.', 404);
  }
  if (p === '/api/me' && m === 'GET') return json({ tenant: { ...publicTenant(t, env, url), template: (await env.DB.prepare("SELECT json_extract(config, '$.template') AS tp FROM pages WHERE tenant_id = ?").bind(t.id).first())?.tp || '', avatar: await avatarOf(env, t), avatar_custom: !!okImg(t.avatar), state: tenantState(acc), plan: acc.plan, tier: acc.tier || 'simples', trial_ends: acc.trial_ends, paid_until: acc.paid_until, status: acc.status, main: !t.parent_id, account_username: acc.username, max_pages: acc.max_pages || 1, price: priceOf(acc), price_locked: acc.price != null, master: isMasterId(env, acc.id) }, plans: PLANS, segments: SEGMENTS, brand: brand(env), support: String(env.SUPPORT_WHATSAPP || '').replace(/\D/g, ''), root: rootDomain(env) });
  if (p === '/api/me' && m === 'PUT') {
    const d = await body(request);
    const email = clean(d.email, 120).toLowerCase();
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return err('E-mail inválido.');
    const wa = String(d.whatsapp || '').replace(/\D/g, '').slice(0, 15);
    if (d.slug != null && slugify(d.slug) !== t.slug) {
      const ns = slugify(d.slug);
      if (!validSlug(ns)) return err('Link inválido. Use de 3 a 30 letras, números ou hífen.');
      const taken = await env.DB.prepare('SELECT id FROM tenants WHERE (slug = ? OR username = ?) AND id != ?').bind(ns, ns, t.id).first();
      if (taken) return err('Esse link já está em uso.', 409);
      // o usuário de login acompanha o link (se ainda era igual ao link antigo)
      await env.DB.prepare('UPDATE tenants SET slug = ?, username = CASE WHEN username = ? THEN ? ELSE username END WHERE id = ?').bind(ns, t.slug, ns, t.id).run();
    }
    try {
      await env.DB.prepare('UPDATE tenants SET business_name = ?, owner_name = ?, email = ?, whatsapp = ?, segment = ? WHERE id = ?')
        .bind(clean(d.business_name, 80) || t.business_name, clean(d.owner_name, 80) || t.owner_name, email || null, wa || t.whatsapp, clean(d.segment, 40), t.id).run();
    } catch { return err('Esse e-mail já está em uso.', 409); }
    return json({ ok: true });
  }
  if (p === '/api/me/avatar' && m === 'PUT') {
    const d = await body(request);
    const src = okImg(d.src);
    if (d.src && !src) return err('Foto inválida.');
    await env.DB.prepare('UPDATE tenants SET avatar = ? WHERE id = ?').bind(src || null, t.id).run();
    return json({ ok: true, avatar: await avatarOf(env, { ...t, avatar: src }) });
  }
  if (p === '/api/me/password' && m === 'POST') {
    const d = await body(request);
    if (!(await verifyPassword(String(d.current || ''), acc.password_hash))) return err('Senha atual incorreta.', 401);
    if (passError(String(d.next || ''))) return err(passError(String(d.next || '')));
    const nh = await hashPassword(String(d.next));
    await env.DB.prepare('UPDATE tenants SET password_hash = ? WHERE id = ? OR parent_id = ?').bind(nh, acc.id, acc.id).run();
    return json({ ok: true });
  }

  if (p === '/api/page' && m === 'GET') {
    const cfg = (await getConfig(env, t.id)) || defaultConfig({ businessName: t.business_name, ownerName: t.owner_name, whatsapp: t.whatsapp });
    return json({ config: cfg });
  }
  if (p === '/api/page' && m === 'PUT') {
    const d = await body(request);
    let cfg; try { cfg = sanitizeConfig(d.config); } catch (e2) { return err(e2.message); }
    await env.DB.prepare('INSERT INTO pages (tenant_id, config, updated_at) VALUES (?, ?, datetime(\'now\')) ON CONFLICT(tenant_id) DO UPDATE SET config = excluded.config, updated_at = excluded.updated_at').bind(t.id, JSON.stringify(cfg)).run();
    return json({ ok: true });
  }
  if (p === '/api/page/preview' && m === 'POST') {
    const d = await body(request);
    let cfg; try { cfg = sanitizeConfig(d.config); } catch (e2) { return err(e2.message); }
    if (cfg.template === 'produto' && (cfg.preco?.modo || 'auto') === 'auto' && isMlLink(cfg.link)) { const pr = await mlPrice(env, cfg.link, 3000); if (pr) cfg._price = pr; }
    return html(renderPage(t, cfg, { preview: true }), 200, { 'Cache-Control': 'no-store' });
  }

  if (p === '/api/media' && m === 'GET') {
    const r = await env.DB.prepare('SELECT * FROM media WHERE tenant_id = ? ORDER BY created_at DESC').bind(t.id).all();
    return json({ media: r.results.map((x) => ({ ...x, url: `/m/${x.id}` })) });
  }
  if (p === '/api/media' && m === 'POST') {
    const ct = (request.headers.get('Content-Type') || '').split(';')[0];
    const kind = ct.startsWith('image/') ? 'image' : ct === 'video/mp4' || ct === 'video/webm' || ct === 'video/quicktime' ? 'video' : null;
    if (!kind) return err('Envie uma foto (JPG, PNG, WEBP) ou vídeo (MP4).');
    const buf = await request.arrayBuffer();
    if (buf.byteLength > (kind === 'image' ? MAX_IMAGE : MAX_VIDEO)) return err(kind === 'image' ? 'Foto grande demais (máx. 8 MB).' : 'Vídeo grande demais (máx. 24 MB).', 413);
    const id = randomToken(12);
    await env.MEDIA.put(`m/${id}`, buf, { metadata: { ct, tenant: t.id } });
    const name = clean(decodeURIComponent(request.headers.get('X-File-Name') || ''), 120);
    await env.DB.prepare('INSERT INTO media (id, tenant_id, kind, content_type, size, name) VALUES (?, ?, ?, ?, ?, ?)').bind(id, t.id, kind, ct, buf.byteLength, name).run();
    return json({ ok: true, media: { id, kind, url: `/m/${id}`, name } });
  }
  const mediaDel = p.match(/^\/api\/media\/([a-f0-9]+)$/);
  if (mediaDel && m === 'DELETE') {
    const row = await env.DB.prepare('SELECT id FROM media WHERE id = ? AND tenant_id = ?').bind(mediaDel[1], t.id).first();
    if (!row) return err('Arquivo não encontrado.', 404);
    await env.MEDIA.delete(`m/${row.id}`);
    await env.DB.prepare('DELETE FROM media WHERE id = ?').bind(row.id).run();
    return json({ ok: true });
  }

  // Avisos de novos agendamentos (todas as páginas da conta). Resposta pequena para gastar pouca internet.
  if (p === '/api/bookings/new' && m === 'GET') {
    const pages = await accountPages(env, acc);
    const ids = pages.map((x) => x.id);
    const qs = ids.map(() => '?').join(',');
    const after = Math.max(0, Number(url.searchParams.get('after')) || 0);
    if (!url.searchParams.has('after')) {
      const r = await env.DB.prepare(`SELECT MAX(id) AS last FROM bookings WHERE tenant_id IN (${qs})`).bind(...ids).first();
      return json({ last: r?.last || 0, items: [] });
    }
    const r = await env.DB.prepare(`SELECT id, tenant_id, client_name, service, date, time FROM bookings WHERE tenant_id IN (${qs}) AND id > ? ORDER BY id LIMIT 10`).bind(...ids, after).all();
    const names = Object.fromEntries(pages.map((x) => [x.id, x.business_name]));
    const items = r.results.map((x) => ({ ...x, page: names[x.tenant_id] }));
    return json({ last: items.length ? items[items.length - 1].id : after, items });
  }
  if (p === '/api/bookings' && m === 'GET') {
    const st = url.searchParams.get('status');
    const r = BOOKING_STATUS.has(st)
      ? await env.DB.prepare('SELECT * FROM bookings WHERE tenant_id = ? AND status = ? ORDER BY created_at DESC LIMIT 300').bind(t.id, st).all()
      : await env.DB.prepare('SELECT * FROM bookings WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 300').bind(t.id).all();
    const counts = await env.DB.prepare('SELECT status, COUNT(*) AS n FROM bookings WHERE tenant_id = ? GROUP BY status').bind(t.id).all();
    return json({ bookings: r.results, counts: Object.fromEntries(counts.results.map((x) => [x.status, x.n])) });
  }
  // Agenda em calendário: agendamentos do período + bloqueios + como é cada dia (aberto, almoço, fechado, feriado)
  if (p === '/api/agenda' && m === 'GET') {
    const from = url.searchParams.get('from') || '', to = url.searchParams.get('to') || '';
    const okD = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x);
    if (!okD(from) || !okD(to) || to < from) return err('Período inválido.');
    const span = (Date.parse(to) - Date.parse(from)) / 86400000;
    if (span > 62) return err('Período muito longo.');
    const row = await env.DB.prepare('SELECT config FROM pages WHERE tenant_id = ?').bind(t.id).first();
    const c = row ? JSON.parse(row.config) : {};
    const [bks, blocks] = await Promise.all([
      env.DB.prepare('SELECT id, client_name, client_phone, service, date, time, note, status, created_at, duration, source FROM bookings WHERE tenant_id = ? AND date >= ? AND date <= ? ORDER BY date, time').bind(t.id, from, to).all().then((r) => r.results),
      blocksBetween(env, t.id, from, to),
    ]);
    const days = {};
    for (let d = new Date(from + 'T12:00:00Z'); d.toISOString().slice(0, 10) <= to; d.setUTCDate(d.getUTCDate() + 1)) {
      const iso = d.toISOString().slice(0, 10);
      const pl = dayPlan(c, iso);
      days[iso] = pl.closed ? { closed: true, kind: pl.kind, holiday: pl.holiday || null } : pl.free ? { free: true, holiday: pl.holiday || null } : {
        start: pl.starts.length ? Math.min(...pl.starts) : null, end: pl.end, lunch: pl.lunch || null, holiday: pl.holiday || null,
      };
    }
    for (const b of bks) if (!b.duration) b.duration = durationOf(c, b.service);
    const bookingOn = !!(c.booking?.enabled && bookingInfo(t, c).booking);
    return json({ bookingOn, bookings: bks, blocks, days, services: (c.services?.items || []).filter((x) => x?.name).map((x) => ({ name: x.name, duration: Number(x.duration) || 60 })) }, 200, { 'Cache-Control': 'no-store' });
  }
  // Mini calendário: quais dias do mês têm agendamento
  if (p === '/api/agenda/marks' && m === 'GET') {
    const month = url.searchParams.get('month') || '';
    if (!/^\d{4}-\d{2}$/.test(month)) return err('Mês inválido.');
    const r = await env.DB.prepare("SELECT date, COUNT(*) AS n FROM bookings WHERE tenant_id = ? AND date LIKE ? AND status != 'cancelado' GROUP BY date").bind(t.id, month + '-%').all();
    const blocks = await blocksBetween(env, t.id, month + '-01', month + '-31');
    return json({ marks: Object.fromEntries(r.results.map((x) => [x.date, x.n])), blocks });
  }
  // Dias bloqueados (folga, férias): somem para o cliente e ficam cinza na agenda
  if (p === '/api/blocks' && m === 'GET') {
    const r = await env.DB.prepare('SELECT id, start_date, end_date, reason FROM booking_blocks WHERE tenant_id = ? AND end_date >= ? ORDER BY start_date LIMIT 100').bind(t.id, brDay()).all();
    return json({ blocks: r.results });
  }
  if (p === '/api/blocks' && m === 'POST') {
    const d = await body(request);
    const okD = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x || '');
    const from = d.from, to = d.to || d.from;
    if (!okD(from) || !okD(to) || to < from) return err('Escolha as datas do bloqueio.');
    if ((Date.parse(to) - Date.parse(from)) / 86400000 > 366) return err('O bloqueio pode ter no máximo 1 ano.');
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM booking_blocks WHERE tenant_id = ? AND end_date >= ?').bind(t.id, brDay()).first();
    if ((n?.n || 0) >= 100) return err('Muitos bloqueios ativos. Apague alguns antigos.');
    const r = await env.DB.prepare('INSERT INTO booking_blocks (tenant_id, start_date, end_date, reason) VALUES (?, ?, ?, ?) RETURNING id').bind(t.id, from, to, clean(d.reason, 80) || null).first();
    const clash = await env.DB.prepare("SELECT COUNT(*) AS n FROM bookings WHERE tenant_id = ? AND date >= ? AND date <= ? AND status IN ('novo', 'confirmado')").bind(t.id, from, to).first();
    return json({ ok: true, id: r?.id, clash: clash?.n || 0 });
  }
  const bl = p.match(/^\/api\/blocks\/(\d+)$/);
  if (bl && m === 'DELETE') {
    await env.DB.prepare('DELETE FROM booking_blocks WHERE id = ? AND tenant_id = ?').bind(Number(bl[1]), t.id).run();
    return json({ ok: true });
  }
  const bk = p.match(/^\/api\/bookings\/(\d+)$/);
  if (bk && m === 'PATCH') {
    const d = await body(request);
    if (!BOOKING_STATUS.has(d.status)) return err('Status inválido.');
    await env.DB.prepare('UPDATE bookings SET status = ? WHERE id = ? AND tenant_id = ?').bind(d.status, Number(bk[1]), t.id).run();
    return json({ ok: true });
  }
  if (bk && m === 'DELETE') {
    await env.DB.prepare('DELETE FROM bookings WHERE id = ? AND tenant_id = ?').bind(Number(bk[1]), t.id).run();
    return json({ ok: true });
  }

  if (p === '/api/stats' && m === 'GET') {
    const days = Math.min(90, Math.max(1, Number(url.searchParams.get('days')) || 30));
    const from = brDay(new Date(Date.now() - (days - 1) * 86400000));
    const [byType, byDay, topSvc, bks, clk] = await env.DB.batch([
      env.DB.prepare('SELECT type, COUNT(*) AS n FROM events WHERE tenant_id = ? AND day >= ? GROUP BY type').bind(t.id, from),
      env.DB.prepare('SELECT day, type, COUNT(*) AS n FROM events WHERE tenant_id = ? AND day >= ? GROUP BY day, type').bind(t.id, from),
      env.DB.prepare("SELECT label, COUNT(*) AS n FROM events WHERE tenant_id = ? AND day >= ? AND type IN ('service','booking') AND label != '' GROUP BY label ORDER BY n DESC LIMIT 6").bind(t.id, from),
      env.DB.prepare("SELECT COUNT(*) AS n FROM bookings WHERE tenant_id = ? AND status = 'novo'").bind(t.id),
      // cliques por botão (o nome do botão diz o destino: "Mercado Livre · capa", "WhatsApp · dúvida"…)
      env.DB.prepare("SELECT type, COALESCE(label, '') AS label, COUNT(*) AS n, SUM(day = ?) AS today FROM events WHERE tenant_id = ? AND day >= ? AND type IN ('whatsapp', 'booking_open', 'instagram') GROUP BY type, label ORDER BY n DESC LIMIT 80").bind(brDay(), t.id, from),
    ]);
    return json({ days, from, totals: Object.fromEntries(byType.results.map((x) => [x.type, x.n])), daily: byDay.results, top: topSvc.results, pending: bks.results[0]?.n || 0, clicks: clk.results });
  }

  return err('Rota não encontrada.', 404);
}

async function adminApi(request, env, url, secure) {
  const p = url.pathname, m = request.method;
  if (p === '/api/admin/login' && m === 'POST') {
    const d = await body(request);
    const user = env.ADMIN_USER || 'admin';
    if (!env.ADMIN_PASSWORD) return err('Defina o segredo ADMIN_PASSWORD no Cloudflare para usar o admin.', 503);
    const okUser = clean(d.login, 80) === user;
    const okPass = String(d.password || '') === String(env.ADMIN_PASSWORD);
    if (!okUser || !okPass) return err('Usuário ou senha incorretos.', 401);
    const token = await createSession(env, { isAdmin: true });
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('ss_admin', token, { secure, maxAge: 60 * 60 * 12 }) });
  }
  if (!(await isAdmin(env, request))) return err('Faça login como administrador.', 401);
  if (p === '/api/admin/logout' && m === 'POST') {
    await destroySession(env, request, 'ss_admin');
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('ss_admin', '', { maxAge: 0, secure }) });
  }
  if (p === '/api/admin/overview' && m === 'GET') {
    const days = Math.min(90, Math.max(7, Number(url.searchParams.get('days')) || 30));
    const from = brDay(new Date(Date.now() - (days - 1) * 86400000));
    const [site, siteDay, ev, evDay, bkDay, tCount, recent, top, bkTotal] = await env.DB.batch([
      env.DB.prepare('SELECT type, COUNT(*) AS n FROM site_events WHERE day >= ? GROUP BY type').bind(from),
      env.DB.prepare('SELECT day, type, COUNT(*) AS n FROM site_events WHERE day >= ? GROUP BY day, type').bind(from),
      env.DB.prepare('SELECT type, COUNT(*) AS n FROM events WHERE day >= ? GROUP BY type').bind(from),
      env.DB.prepare("SELECT day, COUNT(*) AS n FROM events WHERE day >= ? AND type = 'view' GROUP BY day").bind(from),
      env.DB.prepare("SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS n FROM bookings WHERE created_at >= ? GROUP BY day").bind(from),
      env.DB.prepare('SELECT status, plan, trial_ends, COUNT(*) AS n FROM tenants WHERE parent_id IS NULL GROUP BY status, plan, trial_ends < ?').bind(new Date().toISOString()),
      env.DB.prepare('SELECT id, slug, business_name, owner_name, segment, whatsapp, status, trial_ends, created_at FROM tenants WHERE parent_id IS NULL ORDER BY created_at DESC LIMIT 8'),
      env.DB.prepare(`SELECT t.id, t.slug, t.business_name,
        SUM(CASE WHEN e.type = 'view' THEN 1 ELSE 0 END) AS views,
        SUM(CASE WHEN e.type IN ('whatsapp','booking_open') THEN 1 ELSE 0 END) AS clicks,
        SUM(CASE WHEN e.type = 'booking' THEN 1 ELSE 0 END) AS bookings
        FROM events e JOIN tenants t ON t.id = e.tenant_id WHERE e.day >= ? GROUP BY t.id ORDER BY views DESC LIMIT 6`).bind(from),
      env.DB.prepare('SELECT COUNT(*) AS n FROM bookings'),
    ]);
    const now = new Date().toISOString();
    const st = { total: 0, active: 0, trial: 0, expired: 0, blocked: 0, mrr: 0 };
    const priced = (await env.DB.prepare("SELECT plan, price FROM tenants WHERE parent_id IS NULL AND status = 'active'").all()).results;
    for (const r of tCount.results) {
      st.total += r.n;
      const state = r.status === 'blocked' ? 'blocked' : r.status === 'trial' && r.trial_ends && r.trial_ends < now ? 'expired' : r.status;
      st[state] = (st[state] || 0) + r.n;
    }
    st.mrr = priced.reduce((a, x) => a + monthlyOf(x), 0);
    return json({
      days, from,
      site: Object.fromEntries(site.results.map((x) => [x.type, x.n])),
      siteDaily: siteDay.results,
      pages: Object.fromEntries(ev.results.map((x) => [x.type, x.n])),
      pagesDaily: evDay.results,
      bookingsDaily: bkDay.results,
      tenants: st,
      bookingsTotal: bkTotal.results[0]?.n || 0,
      recent: recent.results.map((t) => ({ ...t, state: tenantState(t), url: publicUrl(env, url, t.slug) })),
      top: top.results.map((t) => ({ ...t, url: publicUrl(env, url, t.slug) })),
    });
  }
  if (p === '/api/admin/tenants' && m === 'GET') {
    const from = brDay(new Date(Date.now() - 29 * 86400000));
    const r = await env.DB.prepare(`SELECT t.*,
      (SELECT COUNT(*) FROM events e WHERE e.tenant_id = t.id AND e.type = 'view' AND e.day >= ?) AS views30,
      (SELECT COUNT(*) FROM bookings b WHERE b.tenant_id = t.id) AS bookings,
      (SELECT COUNT(*) FROM tenants c WHERE c.parent_id = t.id) AS extra_pages,
      (SELECT business_name FROM tenants pp WHERE pp.id = t.parent_id) AS parent_name
      FROM tenants t ORDER BY COALESCE(t.parent_id, t.id) DESC, t.parent_id IS NOT NULL, t.id`).bind(from).all();
    const list = r.results.map((t) => ({ ...publicTenant(t, env, url), views30: t.views30, bookings: t.bookings, admin_note: t.admin_note || '', showcase: t.showcase || 0, parent_id: t.parent_id, parent_name: t.parent_name, pages: 1 + (t.extra_pages || 0), max_pages: t.max_pages || 1 }));
    const mains = list.filter((t) => !t.parent_id);
    const mrr = mains.filter((t) => t.state === 'active').reduce((s, t) => s + monthlyOf(t), 0);
    return json({ tenants: list, plans: PLANS, tiers: TIERS, summary: { total: mains.length, pages: list.length, active: mains.filter((t) => t.state === 'active').length, trial: mains.filter((t) => t.state === 'trial').length, mrr } });
  }
  // vitrine da página de apresentação: liga/desliga (entra no fim da fila)
  const vm = p.match(/^\/api\/admin\/tenants\/(\d+)\/showcase$/);
  if (vm && m === 'PATCH') {
    const d = await body(request);
    const id = Number(vm[1]);
    if (d.on) await env.DB.prepare('UPDATE tenants SET showcase = (SELECT COALESCE(MAX(showcase), 0) + 1 FROM tenants) WHERE id = ? AND showcase = 0').bind(id).run();
    else await env.DB.prepare('UPDATE tenants SET showcase = 0 WHERE id = ?').bind(id).run();
    return json({ ok: true });
  }
  const tm = p.match(/^\/api\/admin\/tenants\/(\d+)(\/impersonate)?$/);
  if (tm && m === 'PATCH') {
    const d = await body(request);
    const t = await env.DB.prepare('SELECT * FROM tenants WHERE id = ?').bind(Number(tm[1])).first();
    if (!t) return err('Assinante não encontrado.', 404);
    const status = ['trial', 'active', 'blocked'].includes(d.status) ? d.status : t.status;
    const plan = PLANS[d.plan] ? d.plan : t.plan;
    const paid = d.paid_until === '' ? null : /^\d{4}-\d{2}-\d{2}$/.test(d.paid_until || '') ? d.paid_until : t.paid_until;
    const trial = /^\d{4}-\d{2}-\d{2}$/.test(d.trial_ends || '') && d.trial_ends !== (t.trial_ends || '').slice(0, 10) ? d.trial_ends + 'T23:59:59.000Z' : t.trial_ends;
    let slug = t.slug;
    if (d.slug && d.slug !== t.slug) {
      slug = slugify(d.slug);
      if (!validSlug(slug)) return err('Endereço inválido.');
      if (await getTenantBySlug(env, slug)) return err('Esse endereço já está em uso.', 409);
    }
    const changes0 = [];
    const tier = TIERS[d.tier] ? d.tier : (t.tier || 'completo');
    const note = clean(d.note, 500);
    const maxPages = Number.isInteger(Number(d.max_pages)) && Number(d.max_pages) >= 1 && Number(d.max_pages) <= 50 ? Number(d.max_pages) : (t.max_pages || 1);
    // preço combinado: vazio = tabela; número = valor que ela paga no período do plano
    let price = t.price;
    if (d.price !== undefined && !t.parent_id) {
      const pv = String(d.price).trim().replace(/[^\d,.]/g, '').replace(',', '.');
      price = pv === '' ? null : Number(pv) > 0 && Number(pv) < 100000 ? Math.round(Number(pv) * 100) / 100 : t.price;
    }
    if (!t.parent_id && price !== t.price) await env.DB.prepare('UPDATE tenants SET price = ? WHERE id = ?').bind(price, t.id).run();
    await env.DB.prepare('UPDATE tenants SET status = ?, plan = ?, tier = ?, paid_until = ?, trial_ends = ?, slug = ?, admin_note = COALESCE(?, admin_note), max_pages = ? WHERE id = ?').bind(status, plan, tier, paid, trial, slug, note || null, t.parent_id ? 0 : maxPages, t.id).run();
    if (!t.parent_id) await env.DB.prepare('UPDATE tenants SET status = ?, plan = ?, tier = ?, paid_until = ?, trial_ends = ? WHERE parent_id = ?').bind(status, plan, tier, paid, trial, t.id).run();
    if (!t.parent_id && maxPages !== (t.max_pages || 1)) changes0.push(`Limite de páginas: ${t.max_pages || 1} → ${maxPages}`);
    const STL = { trial: 'Teste', active: 'Ativo', blocked: 'Fora do ar' };
    const changes = changes0;
    const brl = (v) => (v == null ? 'tabela' : 'R$ ' + Number(v).toFixed(2).replace('.', ','));
    if (!t.parent_id && price !== t.price) changes.push(`Preço: ${brl(t.price)} → ${brl(price)}`);
    if (status !== t.status) changes.push(`Status: ${STL[t.status] || t.status} → ${STL[status]}`);
    if (tier !== (t.tier || 'completo')) changes.push(`Plano: ${TIERS[t.tier || 'completo']} → ${TIERS[tier]}`);
    if (plan !== t.plan) changes.push(`Cobrança: ${PLANS[t.plan]?.name || t.plan} → ${PLANS[plan].name}`);
    if ((paid || '').slice(0, 10) !== (t.paid_until || '').slice(0, 10)) changes.push(`Pago até: ${paid ? paid.split('-').reverse().join('/') : '—'}`);
    if (trial !== t.trial_ends) changes.push(`Teste até: ${(trial || '').slice(0, 10).split('-').reverse().join('/')}`);
    if (slug !== t.slug) changes.push(`Link: ${t.slug} → ${slug}`);
    if (d.new_password && passError(String(d.new_password))) return err(passError(String(d.new_password)));
    if (d.new_password) changes.push('Senha redefinida');
    if (changes.length || note) await env.DB.prepare('INSERT INTO admin_log (tenant_id, tenant, action, note) VALUES (?, ?, ?, ?)').bind(t.id, t.business_name, changes.join(' · ') || 'Observação', note || null).run();
    if (d.new_password) {
      // A senha é da conta: vale para a página principal e todas as páginas extras
      const accId = t.parent_id || t.id;
      await env.DB.prepare('UPDATE tenants SET password_hash = ? WHERE id = ? OR parent_id = ?').bind(await hashPassword(String(d.new_password)), accId, accId).run();
    }
    return json({ ok: true });
  }
  const lg = p.match(/^\/api\/admin\/tenants\/(\d+)\/log$/);
  if (lg && m === 'GET') {
    const r = await env.DB.prepare('SELECT action, note, created_at FROM admin_log WHERE tenant_id = ? ORDER BY id DESC LIMIT 30').bind(Number(lg[1])).all();
    return json({ log: r.results });
  }
  if (tm && !tm[2] && m === 'DELETE') {
    const d = await body(request);
    const t = await env.DB.prepare('SELECT * FROM tenants WHERE id = ?').bind(Number(tm[1])).first();
    if (!t) return err('Assinante não encontrado.', 404);
    if (clean(d.confirm, 40) !== t.slug) return err('Digite o link da página para confirmar a exclusão.');
    const kids = await env.DB.prepare('SELECT id FROM tenants WHERE parent_id = ?').bind(t.id).all();
    for (const k of kids.results) {
      const km = await env.DB.prepare('SELECT id FROM media WHERE tenant_id = ?').bind(k.id).all();
      for (const x of km.results) { try { await env.MEDIA.delete(`m/${x.id}`); } catch (_) {} }
      await dropMuralPhotos(env, k.id);
      await env.DB.batch(['media', 'events', 'bookings', 'mural_messages', 'live_rooms', 'afiliado_data', 'pages'].map((tb) => env.DB.prepare(`DELETE FROM ${tb} WHERE tenant_id = ?`).bind(k.id)).concat([env.DB.prepare('DELETE FROM tenants WHERE id = ?').bind(k.id)]));
    }
    const media = await env.DB.prepare('SELECT id FROM media WHERE tenant_id = ?').bind(t.id).all();
    for (const x of media.results) { try { await env.MEDIA.delete(`m/${x.id}`); } catch (_) {} }
    await dropMuralPhotos(env, t.id);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM media WHERE tenant_id = ?').bind(t.id),
      env.DB.prepare('DELETE FROM events WHERE tenant_id = ?').bind(t.id),
      env.DB.prepare('DELETE FROM bookings WHERE tenant_id = ?').bind(t.id),
      env.DB.prepare('DELETE FROM mural_messages WHERE tenant_id = ?').bind(t.id),
      env.DB.prepare('DELETE FROM live_rooms WHERE tenant_id = ?').bind(t.id),
      env.DB.prepare('DELETE FROM afiliado_data WHERE tenant_id = ?').bind(t.id),
      env.DB.prepare('DELETE FROM pages WHERE tenant_id = ?').bind(t.id),
      env.DB.prepare('DELETE FROM sessions WHERE tenant_id = ?').bind(t.id),
      env.DB.prepare('DELETE FROM tenants WHERE id = ?').bind(t.id),
      env.DB.prepare('INSERT INTO admin_log (tenant_id, tenant, action, note) VALUES (?, ?, ?, ?)').bind(t.id, t.business_name, `Conta excluída (${t.slug})`, clean(d.note, 500) || null),
    ]);
    return json({ ok: true });
  }
  if (tm && tm[2] && m === 'POST') {
    const t = await env.DB.prepare('SELECT id, parent_id FROM tenants WHERE id = ?').bind(Number(tm[1])).first();
    if (!t) return err('Assinante não encontrado.', 404);
    const token = await createSession(env, { tenantId: t.id, accountId: t.parent_id || t.id });
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('ss_sess', token, { secure }) });
  }
  return err('Rota não encontrada.', 404);
}

/* ---------------- roteamento ---------------- */
// Agendamentos ficam guardados por este tempo e depois são apagados sozinhos (para não ocupar espaço)
export const BOOKING_KEEP_DAYS = 60;
// ---- Preço do Mercado Livre (página de venda / modelo produto) ----
// Busca no sistema de vitrine do Erick (vitrineapp, ligado à API do Mercado Livre) e guarda 30 min no cache do Cloudflare.
const PRICE_API = 'https://vitrineapp.pages.dev/api/preco?link=';
const ML_HOSTS = /^(?:[a-z0-9-]+\.)*(?:mercadolivre\.com(?:\.br)?|mercadolibre\.com|meli\.la|mlstatic\.com)$/i;
export function isMlLink(u) { try { const x = new URL(u); return x.protocol === 'https:' && ML_HOSTS.test(x.hostname); } catch (_) { return false; } }
const cut = (v, n) => String(v ?? '').trim().slice(0, n);
export async function mlPrice(env, link, waitMs = 2500) {
  if (!isMlLink(link)) return null;
  const key = new Request('https://cache.ssite.com.br/preco?link=' + encodeURIComponent(link));
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  try { const hit = cache && await cache.match(key); if (hit) { const j = await hit.json(); return j.ok ? j : null; } } catch (_) {}
  let out = { ok: false };
  try {
    const r = await fetch(PRICE_API + encodeURIComponent(link), { signal: AbortSignal.timeout(waitMs), headers: { accept: 'application/json' } });
    const j = await r.json();
    if (j && j.ok && cut(j.preco_texto, 30)) {
      out = { ok: true, preco: cut(j.preco_texto, 30), de: cut(j.preco_de_texto, 30), desconto: Number(j.desconto) > 0 && Number(j.desconto) < 100 ? Math.round(Number(j.desconto)) : 0,
        nota: Number(j.nota) > 0 && Number(j.nota) <= 5 ? Math.round(Number(j.nota) * 10) / 10 : 0, avaliacoes: Number(j.avaliacoes) > 0 ? Math.round(Number(j.avaliacoes)) : 0, frete_gratis: j.frete_gratis === true, em: new Date().toISOString() };
    }
  } catch (_) { /* sistema de preço fora do ar ou lento: a página segue sem preço */ }
  try { if (cache) await cache.put(key, new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json', 'cache-control': `max-age=${out.ok ? 1800 : 300}` } })); } catch (_) {}
  return out.ok ? out : null;
}

export async function cleanupBookings(env) {
  // bloqueios (folga, férias) que já terminaram há mais de 60 dias
  await env.DB.prepare("DELETE FROM booking_blocks WHERE end_date < date('now', ?)").bind(`-${BOOKING_KEEP_DAYS} days`).run().catch(() => {});
  // apaga só quando o dia do atendimento E o dia em que o pedido foi feito já passaram do prazo
  return env.DB.prepare(`DELETE FROM bookings WHERE created_at < datetime('now', ?) AND COALESCE(NULLIF(date, ''), substr(created_at, 1, 10)) < date('now', ?)`)
    .bind(`-${BOOKING_KEEP_DAYS} days`, `-${BOOKING_KEEP_DAYS} days`).run();
}

export default {
  // roda sozinho uma vez por dia (configurado em wrangler.jsonc → triggers)
  async scheduled(event, env, ctx) {
    ctx.waitUntil(cleanupBookings(env));
    ctx.waitUntil(cleanupMurals(env).catch((e) => console.log('limpeza do mural falhou', e)));
  },
  async fetch(request, env, ctx) {
    countUse(env, ctx);
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const root = rootDomain(env);
    const p = url.pathname;

    try {
      // endereço técnico da hospedagem (*.workers.dev): leva as telas para o domínio oficial
      // (o painel e o app instalado continuam abrindo por ele, para não aparecer a barra de endereço no app)
      if (root && host.endsWith('.workers.dev') && request.method === 'GET' && (p === '/' || p.startsWith('/s/'))) {
        return Response.redirect(`https://${root}${p}${url.search}`, 302);
      }
      // arquivos estáticos
      if (p.startsWith('/static/') || p.startsWith('/seed/') || p.startsWith('/icons/') || p === '/sw.js' || p === '/favicon.ico' || p === '/robots.txt') return env.ASSETS.fetch(request);

      // manifesto do app do painel (PWA), com o nome da marca
      if (p === '/manifest.webmanifest') {
        const B = brand(env);
        return new Response(JSON.stringify({
          name: `${B} · Painel`, short_name: B, description: 'Seu painel: agendamentos, métricas e edição da sua página.',
          id: '/painel', start_url: '/painel', scope: '/', display: 'standalone', orientation: 'any', background_color: '#ACFA0D', theme_color: '#ECECEC', lang: 'pt-BR',
          icons: [
            { src: '/icons/icon-192.png?v=3', sizes: '192x192', type: 'image/png' },
            { src: '/icons/icon-512.png?v=3', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icons/maskable-512.png?v=3', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
          shortcuts: [
            { name: 'Agendamentos', url: '/painel#agendamentos', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
            { name: 'Editar página', url: '/painel#pagina', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
          ],
        }), { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
      }

      // mídia enviada pelos assinantes
      const mm = p.match(/^\/m\/([a-f0-9]+)$/);
      if (mm && request.method === 'GET') {
        const obj = await env.MEDIA.getWithMetadata(`m/${mm[1]}`, { type: 'arrayBuffer' });
        if (!obj || !obj.value) return new Response('Não encontrado', { status: 404 });
        return new Response(obj.value, { headers: { 'Content-Type': obj.metadata?.ct || 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, immutable', 'Accept-Ranges': 'none' } });
      }

      if (p.startsWith('/api/afiliado/')) return await afiliadoApi(request, env, url, { getTenantBySlug, getConfig, currentCtx });
      if (p.startsWith('/api/live/')) return await liveApi(request, env, url, {
        getTenantBySlug, getConfig, currentTenant,
        urls: (t, key) => { const u = publicUrl(env, url, t.slug); return { wall: u, control: u + '/controle#k=' + key }; },
      });
      if (p.startsWith('/api/mural/')) return await muralApi(request, env, url, {
        getTenantBySlug, getConfig, currentTenant, urls: (t) => muralUrls(env, url, t),
        offline: async (t) => ['blocked', 'expired'].includes(tenantState(await accountOf(env, t))),
      });
      if (p.startsWith('/api/')) return await api(request, env, url);

      if (p === '/previa-livre' && request.method === 'GET') return await serveFreeDemo(env, request, url);
      // subdomínio do assinante: slug.ssite.com.br
      if (root && host.endsWith('.' + root)) {
        const sub = host.slice(0, -(root.length + 1));
        if (sub && sub !== 'www' && sub !== 'app') {
          if (p === '/' || p === '') {
            // prévia pelo nome da pessoa (só quando não existe página de verdade com esse endereço)
            if (!(await getTenantBySlug(env, sub))) {
              const dd = await env.DB.prepare('SELECT code FROM demos WHERE slug = ?').bind(sub).first();
              if (dd) return await serveDemo(env, request, url, dd.code);
            }
            return await serveTenantPage(env, sub, false, '', null, 'page', url);
          }
          if (p === '/telao') return await serveTenantPage(env, sub, false, '', null, 'wall', url);
          if (p === '/controle') return await serveTenantPage(env, sub, false, '', null, 'controle', url);
          if (p === '/agendar' || p === '/agendar/') return await serveTenantPage(env, sub, false, '', null, 'agendar', url);
          if (p === '/termos' || p === '/privacidade') return await serveTenantPage(env, sub, false, '', p.slice(1));
          return Response.redirect(`https://${sub}.${root}/`, 302);
        }
      }

      // Demonstração personalizada: ssite.com.br/previa/<código>
      const pv = p.match(/^\/previa\/([a-z0-9]{6,12})\/?$/);
      if (pv) return await serveDemo(env, request, url, pv[1]);
      const sa = p.match(/^\/s\/([a-z0-9-]+)\/agendar\/?$/);
      if (sa) return await serveTenantPage(env, sa[1], false, `/s/${sa[1]}`, null, 'agendar', url);
      const sm = p.match(/^\/s\/([a-z0-9-]+)(?:\/(termos|privacidade|telao|controle))?\/?$/);
      if (sm) return await serveTenantPage(env, sm[1], url.searchParams.has('embed'), `/s/${sm[1]}`, ['telao', 'controle'].includes(sm[2]) ? null : sm[2] || null, sm[2] === 'telao' ? 'wall' : sm[2] === 'controle' ? 'controle' : 'page', url);

      const B = brand(env);
      if (p === '/') {
        // vitrine: páginas marcadas na Área master (na ordem em que foram marcadas)
        const rows = (await env.DB.prepare(`SELECT t.slug, t.business_name, t.segment, json_extract(p.config, '$.template') AS tpl
          FROM tenants t JOIN pages p ON p.tenant_id = t.id WHERE t.showcase > 0 AND t.status != 'blocked' ORDER BY t.showcase LIMIT 16`).all()).results;
        const demos = rows.map((r) => ({ slug: r.slug, name: r.business_name, segment: r.segment, tpl: r.tpl || 'glamour', embed: '/s/' + r.slug + '?embed=1', url: publicUrl(env, url, r.slug) }));
        const support = String(env.SUPPORT_WHATSAPP || '').replace(/\D/g, '');
        return html(landingPage({ brand: B, trialDays: TRIAL_DAYS, demos, templates: templateList(), support, root: rootDomain(env) }));
      }
      if (p === '/cadastro') return html(signupPage({ brand: B, segments: SEGMENTS, trialDays: TRIAL_DAYS, root, templates: templateList() }));
      if (p === '/entrar') return html(loginPage({ brand: B }));
      // Mensagens prontas de prospecção (só a conta principal do S-Site)
      if (p === '/mensagens' || p === '/mensagens/') {
        const ctx = await currentCtx(env, request).catch(() => null);
        if (!ctx) return Response.redirect(new URL('/entrar?next=/mensagens', url).toString(), 302);
        if (!isMasterId(env, ctx.account.id)) return Response.redirect(new URL('/painel', url).toString(), 302);
        return html(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Mensagens prontas · ${B.name || 'S-Site'}</title><meta name="robots" content="noindex"><meta name="theme-color" content="#ECECEC"><link rel="icon" href="/icons/icon-192.png"><link rel="stylesheet" href="/static/mensagens.css?v=3"></head><body><main id="app"><p style="padding:20px">Carregando…</p></main><script src="/static/colar.js?v=3" defer></script><script src="/static/mensagens.js?v=14" defer></script></body></html>`, 200, { 'Cache-Control': 'no-store' });
      }
      if (p === '/painel/mural') return html(muralPage('painel', {}), 200, { 'Cache-Control': 'no-store' });
      if (p === '/painel' || p.startsWith('/painel/')) return html(appShell({ brand: B, kind: 'panel' }), 200, { 'Cache-Control': 'no-store' });
      if (p === '/admin') return html(appShell({ brand: B, kind: 'admin' }), 200, { 'Cache-Control': 'no-store' });

      return html('<!doctype html><meta charset="utf-8"><title>404</title><p style="font-family:system-ui">Página não encontrada. <a href="/">Voltar</a></p>', 404);
    } catch (e) {
      if (p.startsWith('/api/')) return err(e.message && e.message.length < 120 ? e.message : 'Erro inesperado. Tente de novo.', 500);
      return html('<p style="font-family:system-ui">Erro inesperado. Tente de novo em instantes.</p>', 500);
    }
  },
};
