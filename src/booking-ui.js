// Agendamento passo a passo (serviço → dia → horário → dados → confirmar), igual em todos os modelos.
// - bookingWizard(c): caixa (modal) usada pelo botão "Agendar" das páginas
// - hoursBoard(c): quadro "Horário de atendimento" gerado pelo horário do painel
// - renderBookingPage(...): página própria /agendar (link direto de agendamento)
// O funcionamento fica em public/static/booking.js; o visual em public/static/booking.css.
import { hoursSummary } from './agenda.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const HEX = /^#([0-9a-f]{6})$/i;
const rgb = (hex) => { const m = HEX.exec(hex || ''); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };

// Cores da página → variáveis do agendamento (texto sobre o destaque fica preto ou branco, o que ler melhor)
export function bookingVars(c) {
  const t = c.theme || {};
  const bg = rgb(t.bg) || [17, 14, 18], fg = rgb(t.cream) || (lum(bg) < 0.4 ? [247, 240, 230] : [24, 20, 26]), acc = rgb(t.accent) || [212, 90, 232];
  const dark = lum(bg) < 0.4;
  const onAcc = lum(acc) > 0.45 ? '#111' : '#fff';
  const a = (v, o) => `rgba(${v.join(',')},${o})`;
  return [
    `--bkw-bg:rgb(${bg.join(',')})`, `--bkw-fg:rgb(${fg.join(',')})`, `--bkw-acc:rgb(${acc.join(',')})`, `--bkw-on-acc:${onAcc}`,
    `--bkw-soft:${a(fg, dark ? 0.06 : 0.05)}`, `--bkw-line:${a(fg, dark ? 0.14 : 0.16)}`, `--bkw-muted:${a(fg, 0.62)}`,
    `--bkw-acc-soft:${a(acc, 0.16)}`, `--bkw-shadow:${dark ? 'rgba(0,0,0,.55)' : 'rgba(0,0,0,.18)'}`,
  ].join(';');
}

// Dados que o booking.js precisa (vai num <script type="application/json">)
export function bookingData(c, extra = {}) {
  const b = c.booking || {};
  const k = b.carta || {};
  const opts = extra.model === 'carta' && Array.isArray(k.options) ? k.options.filter((x) => x && String(x.name || '').trim()) : [];
  const svcSrc = opts.length ? opts.map((x) => { const sv = (c.services?.items || []).find((y) => y.name === x.name); return { name: String(x.name).trim(), price: '', duration: sv?.duration }; }) : (c.services?.items || []);
  if (extra.model === 'carta') {
    const cut = (v, n) => String(v || '').trim().slice(0, n);
    extra.texts = { q1: cut(k.q1, 120), q2: cut(k.q2, 120), q2ph: cut(k.q2ph, 80), q3: cut(k.q3, 120), q4: cut(k.q4, 120), q4ph: cut(k.q4ph, 160), msgHead: cut(k.msgHead, 80), msg: cut(k.msg, 800), button: cut(k.button, 80), foot: cut(k.foot, 300) };
    if (cut(k.name, 40)) extra.first = cut(k.name, 40);
    if (opts.length) extra.plain = true;
  }
  const services = svcSrc.filter((x) => x && x.name).map((x) => ({
    name: String(x.name).slice(0, 80), price: String(x.price || '').slice(0, 20),
    duration: Number(x.duration) >= 10 && Number(x.duration) <= 600 ? Number(x.duration) : 60,
  }));
  return { title: b.title || 'Agende seu horário', services, schedule: !!(b.schedule && Array.isArray(b.schedule.days)), hours: hoursSummary(c), ...extra };
}
const dataTag = (d) => `<script type="application/json" id="bkData">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`;
const assets = () => `<link rel="stylesheet" href="/static/booking.css?v=2"><script src="/static/booking.js?v=2" defer></script>`;

/** Caixa de agendamento das páginas (abre pelo botão "Agendar"). */
export function bookingWizard(c) {
  const b = c.booking || {};
  if (!b.enabled) return '';
  return `
<div class="bk bkw-modal" id="bk" role="dialog" aria-modal="true" aria-labelledby="bkwTitle" hidden data-wizard style="${bookingVars(c)}">
<div class="bkw" id="bkw"></div>
</div>
${dataTag(bookingData(c))}${assets()}`;
}

/** Quadro "Horário de atendimento" (pode ser escondido no painel). */
export function hoursBoard(c, { cls = '' } = {}) {
  const b = c.booking || {};
  if (!b.enabled || b.showHours === false) return '';
  const h = hoursSummary(c);
  if (!h) return '';
  return `
<section class="ss-hours ${esc(cls)}" aria-labelledby="ssHoursT" style="${bookingVars(c)}">
<div class="ss-hours-card">
<h2 id="ssHoursT"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>Horário de atendimento</h2>
<ul>${h.rows.map((r) => `<li${r.off ? ' class="off"' : ''}><span>${esc(r.days)}</span><b>${esc(r.hours)}</b></li>`).join('')}
${h.lunch ? `<li class="lunch"><span>Almoço</span><b>${esc(h.lunch)}</b></li>` : ''}
${h.noHolidays ? '<li class="off"><span>Feriados</span><b>Fechado</b></li>' : ''}</ul>
<link rel="stylesheet" href="/static/booking.css?v=2">
</div>
</section>`;
}

// Cores escolhidas no link (?tema=claro|escuro&cor=RRGGBB); sem elas, ficam as cores da página
const TEMAS = { claro: { bg: '#FAF7F2', cream: '#1F1A17' }, escuro: { bg: '#17131A', cream: '#F6EEE9' } };
export function linkTheme(c, tema, cor) {
  const t = { ...(c.theme || {}) };
  if (TEMAS[tema]) Object.assign(t, TEMAS[tema]);
  if (/^[0-9a-f]{6}$/i.test(cor || '')) t.accent = '#' + cor;
  return { ...c, theme: t };
}
export const LINK_MODELS = ['passos', 'carta', 'rapido'];

/** Página própria de agendamento: <slug>.ssite.com.br/agendar[?servico=...&modelo=...&tema=...&cor=...] */
export function renderBookingPage({ tenant, c, ss, pageUrl, image, preset, canonical, model = 'passos' }) {
  const name = c.brand?.name || tenant.business_name;
  const first = String(tenant.owner_name || '').trim().split(/\s+/)[0] || String(name || '').trim().split(/\s+/)[0] || name;
  const title = `${name} · Agende seu horário`;
  const desc = preset ? `Agende ${preset} em poucos toques: escolha o dia e o horário livre.` : 'Escolha o serviço, o dia e o horário livre em poucos toques.';
  const t = c.theme || {};
  const ig = String(c.contact?.instagram || '').replace(/^@/, '').replace(/[^\w.]/g, '').slice(0, 40);
  const head = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(name)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canonical)}">
${image ? `<meta property="og:image" content="${esc(image)}"><meta property="og:image:alt" content="${esc(name)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(image)}">` : '<meta name="twitter:card" content="summary">'}
<meta name="theme-color" content="${esc(HEX.test(t.bg || '') ? t.bg : '#111111')}">
${ss.preview ? '<meta name="robots" content="noindex">' : ''}
${image ? `<link rel="icon" href="${esc(image)}">` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap">
</head>`;
  const avatar = image ? `<img src="${esc(image)}" alt="" width="44" height="44">` : `<span class="bkw-ini" aria-hidden="true">${esc((name || '?').trim().charAt(0).toUpperCase())}</span>`;
  const tail = `<script>window.__SS=${JSON.stringify(ss).replace(/</g, '\\u003c')}</script>
${dataTag(bookingData(c, { inline: true, model, preset: preset || '', source: 'link', first, ig }))}${assets()}
</body></html>`;
  const hours = hoursBoard({ ...c, booking: { ...(c.booking || {}), showHours: true } }, { cls: 'in-page' });
  if (model === 'carta') {
    const k = c.booking?.carta || {};
    const tx = (v, d, n = 300) => esc(String(v || '').trim().slice(0, n) || d);
    const ornament = '<svg class="bkc-orn" width="150" height="80" viewBox="0 0 150 80" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 70 C50 55 95 35 138 14"/><path d="M40 58 c-8-10-6-26 2-30 c6 4 5 18-2 30z"/><path d="M68 46 c-8-10-6-26 2-30 c6 4 5 18-2 30z"/><circle cx="138" cy="14" r="4" fill="currentColor" stroke="none"/></svg>';
    const showName = String(k.name || '').trim() || name;
    return `${head}<body class="bkw-page bkc-page" style="${bookingVars(c)}">
<main class="bkc">
<header class="bkc-hero">
${k.ornament ? ornament : `<div class="bkc-av">${avatar}</div>`}
<p class="bkc-name">${esc(showName)}</p>
<h1>${tx(k.title, 'Vamos marcar seu horário?', 80)}</h1>
${(k.tagline || c.brand?.tagline) ? `<p class="bkc-tag"><span>${tx(k.tagline, c.brand?.tagline, 80)}</span></p>` : ''}
<p class="bkc-intro">${tx(k.intro, `Que alegria ter você por aqui! Escolha o que você quer, o dia e o horário livre, e ${ss.thenWa === false ? 'seu pedido chega direto para mim' : 'a mensagem chega prontinha no meu WhatsApp'}.`, 500)}</p>
${ig ? `<a class="bkc-ig" href="https://www.instagram.com/${esc(ig)}/" target="_blank" rel="noopener"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>@${esc(ig)}</a>` : ''}
</header>
<div class="bkw bkw-inline bkc-card" id="bkw"></div>
${hours}
<p class="bkc-full"><a href="${esc(pageUrl)}">Ver página completa</a></p>
</main>
${tail}`;
  }
  return `${head}<body class="bkw-page${model === 'rapido' ? ' bkr-page' : ''}" style="${bookingVars(c)}">
<header class="bkw-top">
<a class="bkw-brand" href="${esc(pageUrl)}">${avatar}<span><b>${esc(name)}</b><small>${esc(c.brand?.tagline || 'Agendamento online')}</small></span></a>
<a class="bkw-full" href="${esc(pageUrl)}">Ver página completa</a>
</header>
<main class="bkw-wrap">
${model === 'rapido' ? '<h1 class="bkr-h1">Horários livres</h1><p class="bkr-sub">Toque num horário para marcar.</p>' : ''}
<div class="bkw bkw-inline${model === 'rapido' ? ' bkr' : ''}" id="bkw"></div>
${hours}
</main>
<footer class="bkw-foot"><a href="${esc(pageUrl)}">${esc(name)}</a> · feito com ssite</footer>
${tail}`;
}
