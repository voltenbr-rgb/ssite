// Modelo "produto": página de produto único para afiliado (o botão leva ao link de afiliado do Mercado Livre).
// Feita para tráfego pago no celular: fontes do sistema, CSS/JS pequenos em /static/produto/, vídeo leve com capa.
// Regras: sem preço na página; nada de depoimento inventado (avaliações só se forem reais, cadastradas no painel).

const S = (inner, sw = '1.8') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
export const PRODUTO_ICONS = {
  barbatanas: '<path d="M6 4v16"/><path d="M10 4v16"/><path d="M14 4v16"/><path d="M18 4v16"/>',
  regulagem: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h.01"/><path d="M9 12h.01"/><path d="M9 17h.01"/><path d="M15 7h.01"/><path d="M15 12h.01"/><path d="M15 17h.01"/>',
  discreta: '<path d="M20.4 6.6 12 3 3.6 6.6l2.4 3V21h12V9.6z"/><path d="M9 3.9a3 3 0 0 0 6 0"/>',
  postura: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7v8"/><path d="m8 21 4-6 4 6"/><path d="M7 10h10"/>',
  conforto: '<path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/>',
  cores: '<circle cx="8.5" cy="12" r="5.5"/><circle cx="15.5" cy="12" r="5.5"/>',
  escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  caminhao: '<path d="M1 6h13v10H1z"/><path d="M14 9h4l4 4v3h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  estrela: '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  kit: '<path d="M4 8h16l-1.5 12h-13z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  top: '<path d="M8 3c0 4 1.5 6 4 6s4-2 4-6"/><path d="M8 3 5 6v9h14V6l-3-3"/><path d="M5 15h14"/>',
  legging: '<path d="M7 3h10l1 18h-4l-2-11-2 11H6z"/><path d="M7 6h10"/>',
  regua: '<rect x="2" y="8" width="20" height="8" rx="1.5"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>',
  nadador: '<path d="M8 3c0 5 2 7 4 7s4-2 4-7"/><path d="M8 3 6 13h12L16 3"/>',
  cintura: '<path d="M7 3c1 5 1 9-1 18"/><path d="M17 3c-1 5-1 9 1 18"/><path d="M6.5 9h11"/>',
};
const STAR_F = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/></svg>';
const ARROW = S('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>', '2.2');
const PLUS = S('<path d="M12 5v14"/><path d="M5 12h14"/>', '2');
const SOUND_OFF = S('<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>', '2');
const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
const TIP = { warn: S('<circle cx="12" cy="12" r="10"/><path d="M12 7v6"/><path d="M12 17h.01"/>', '2.2'), no: S('<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>', '2.2'), ok: S('<circle cx="12" cy="12" r="10"/><path d="m8 12.3 2.6 2.6L16 9.5"/>', '2.2') };
const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2322C55E'/%3E%3C/svg%3E";
const V = 20; // aumente a cada mudança em /static/produto/
const ML_SEARCH = 'https://lista.mercadolivre.com.br/';

export const PRODUTO_DEFAULT = {
  template: 'produto',
  brand: { name: '', title: '', description: '', ogImage: '', favicon: '', appleIcon: '' },
  look: 'escuro',
  link: '',
  searchFallback: '',
  ctaText: 'VER DISPONIBILIDADE NO MERCADO LIVRE',
  hero: { badge: 'Mais vendido', title: '', highlight: '', subtitle: '', micro: 'Pagamento, entrega e garantia pelo Mercado Livre', photos: [] },
  stats: { enabled: true, eyebrow: 'Prova social', title: 'O anúncio', highlight: 'fala por si', rating: '', sold: '', shares: '', seal: '', note: '' },
  video: { enabled: true, eyebrow: 'Em uso real', title: 'Veja de', highlight: 'perto', src: '', poster: '', phrase: '' },
  benefits: { enabled: true, eyebrow: 'Por que ela', title: 'Por que', highlight: 'funciona', items: [] },
  sizes: { enabled: true, eyebrow: 'Antes de comprar', title: 'Tabela de', highlight: 'medidas', intro: '', head: 'Cintura', rows: [], tips: [], note: '' },
  reviews: { enabled: true, title: 'Quem comprou', items: [] },
  faq: { enabled: true, eyebrow: 'Dúvidas', title: 'Perguntas', highlight: 'rápidas', items: [] },
  contact: { enabled: false, whatsapp: '', text: 'Ainda ficou com dúvida?', linkText: 'Fale comigo no WhatsApp', message: '', note: '' },
  final: { title: '', text: '', ctaText: '' },
  // Bloco secundário no fim da página: convite para o grupo VIP do WhatsApp (para quem não comprou agora).
  grupo: { enabled: false, url: '', title: 'Ainda não é a hora?', text: 'Entre no grupo VIP no WhatsApp e receba achadinhos e ofertas selecionadas todos os dias.', button: 'Entrar no grupo VIP', note: 'Gratuito. Você sai do grupo quando quiser.' },
  sticky: { text: '' },
  footer: { disclaimer: 'Este site é um canal independente de recomendações. A compra, entrega e garantia são realizadas integralmente pela plataforma do Mercado Livre.', owner: '' },
};

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
function merge(d, c) {
  if (!isObj(c)) return c === undefined || c === null ? d : c;
  const out = { ...(isObj(d) ? d : {}) };
  for (const k of Object.keys(c)) out[k] = isObj(c[k]) && isObj(out[k]) ? merge(out[k], c[k]) : c[k] === undefined || c[k] === null ? out[k] : c[k];
  return out;
}

export function makeProduto(H) {
  const { e, safeUrl } = H;
  // **negrito** (branco) e ==destaque== (verde)
  const rich = (s) => e(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/==(.+?)==/g, '<b class="g">$1</b>');
  const list = (a) => (Array.isArray(a) ? a : []).filter((x) => x !== '' && x != null);
  const on = (x) => x && x.enabled !== false;
  const ico = (k) => S(PRODUTO_ICONS[k] || PRODUTO_ICONS.check);
  const head = (x, center = true) => `<div class="sec-head${center ? ' center' : ''}">
  ${x.eyebrow ? `<span class="eyebrow reveal">${e(x.eyebrow)}</span>` : ''}
  <h2 class="reveal">${e(x.title || '')}${x.highlight ? ` <em>${e(x.highlight)}</em>` : ''}</h2>
</div>`;

  function render(tenant, cfg, { preview = false, offline = false } = {}) {
    const c = merge(PRODUTO_DEFAULT, cfg || {});
    const b = c.brand || {};
    const name = b.name || tenant.business_name;
    const look = ['nude', 'rosa', 'cacau'].includes(c.look) ? c.look : '';
    const nude = look === 'nude';
    const link = safeUrl(c.link) || (c.searchFallback ? ML_SEARCH + encodeURIComponent(String(c.searchFallback).trim().replace(/\s+/g, '-')) : '#');
    const cta = (label, cls, text) => `<a class="${cls}" href="${e(link)}" target="_blank" rel="nofollow sponsored noopener" data-track="whatsapp" data-label="${e('Mercado Livre · ' + label)}"><span>${e(text || c.ctaText)}</span>${ARROW}</a>`;
    const h = c.hero || {};
    const photos = list(h.photos).filter((p) => safeUrl(p?.src));

    /* ---------- preço (automático pelo Mercado Livre ou digitado no painel) ---------- */
    const pc = c.preco || {};
    const modo = ['auto', 'manual', 'off'].includes(pc.modo) ? pc.modo : 'auto';
    const autoOk = modo === 'auto' && /^https:\/\/([a-z0-9-]+\.)*(mercadolivre\.com(\.br)?|mercadolibre\.com|meli\.la)\//i.test(String(c.link || ''));
    const fresh = (x) => !x || !x.em || (Date.now() - Date.parse(x.em)) < 6 * 3600 * 1000;
    const pr0 = modo === 'manual' ? (String(pc.texto || '').trim() ? { preco: String(pc.texto).trim(), de: String(pc.de || '').trim(), desconto: 0 } : null) : autoOk ? (c._price || null) : null;
    const pr = pr0 && fresh(pr0) ? pr0 : null;
    const money = (v) => { const t = String(v || '').trim(); return !t ? '' : /^r\$/i.test(t) ? t : 'R$ ' + t; };
    const offOf = (p) => { if (p.desconto) return p.desconto; const n = (x) => Number(String(x).replace(/[^\d,]/g, '').replace(',', '.')); const a = n(p.de), b = n(p.preco); return a > b && b > 0 ? Math.round((1 - b / a) * 100) : 0; };
    const aviso = pc.aviso !== false;
    const priceBox = (where) => {
      if (modo === 'off' || (!pr && !autoOk)) return '';
      const p = pr || { preco: '', de: '', desconto: 0 };
      const off = pr ? offOf(p) : 0;
      return `<div class="pz pz-${where}"${pr ? '' : ' data-pz hidden'}${autoOk ? ` data-pz-link="${e(c.link)}"` : ''}>
  <div class="pz-row"><span class="pz-de"${money(p.de) ? '' : ' hidden'}>${e(money(p.de))}</span><span class="pz-off"${off ? '' : ' hidden'}>${off ? off + '% OFF' : ''}</span></div>
  <b class="pz-v">${e(money(p.preco))}</b>
  ${where === 'fixo' ? '' : `<small class="pz-frete"${pr && pr.frete_gratis === true ? '' : ' hidden'}>Frete grátis: confira para o seu CEP</small>`}
  ${where === 'fixo' || !aviso ? '' : `<small class="pz-av">${modo === 'manual' ? 'Preço sujeito a alteração · confira no Mercado Livre' : 'Preço no Mercado Livre agora · pode mudar'}</small>`}
</div>`;
    };

    // Cartão de preço: preço antigo riscado, % OFF e preço atual, com o botão dentro (substitui o botão principal).
    // Sem preço (falhou ou velho): mostra só o botão "Ver preço no Mercado Livre"; quando o preço chega, o texto volta ao normal.
    const NOPRICE = 'VER PREÇO NO MERCADO LIVRE';
    const priceCard = (where, btnText, cls) => {
      if (modo === 'off' || (!pr && !autoOk)) return cta(where, cls, btnText);
      const txt = btnText || c.ctaText;
      return `<div class="pcard pcard-${where}${pr ? '' : ' pcard-nopz'}">
  ${priceBox(where)}
  <a class="${cls}" href="${e(link)}" target="_blank" rel="nofollow sponsored noopener" data-track="whatsapp" data-label="${e('Mercado Livre · ' + where)}"${pr ? '' : ` data-pz-btn="${e(txt)}"`}><span>${e(pr ? txt : NOPRICE)}</span>${ARROW}</a>
</div>`;
    };

    /* ---------- capa ---------- */
    const st = c.stats || {};
    const ratingRow = (st.rating || st.sold) ? `<div class="h-rating">
  ${st.rating ? `<span class="h-stars" aria-label="Nota ${e(st.rating)} de 5">${STAR_F}<b>${e(st.rating)}</b></span>` : ''}
  ${st.sold ? `<span class="h-sep" aria-hidden="true">|</span><span>${e(st.sold)}</span>` : ''}
  ${st.shares ? `<span class="h-sep h-hide" aria-hidden="true">|</span><span class="h-hide">${e(st.shares)}</span>` : ''}
</div>` : '';
    const gallery = photos.length ? `<div class="gal" data-gal${h.autoplay ? ' data-gal-auto' : ''}>
  <div class="gal-track" tabindex="0" aria-label="Fotos do produto">${photos.map((p, i) => `<figure class="gal-item"><img src="${e(safeUrl(p.src))}" alt="${e(p.alt || name)}" width="900" height="900"${i ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>${p.tag ? `<figcaption class="gal-tag">${e(p.tag)}</figcaption>` : ''}</figure>`).join('')}</div>
  ${photos.length > 1 ? `<div class="gal-dots" role="tablist" aria-label="Escolher foto">${photos.map((_, i) => `<button type="button" class="gal-dot${i ? '' : ' on'}" aria-label="Foto ${i + 1} de ${photos.length}"></button>`).join('')}</div>` : ''}
</div>` : '';
    const hero = `<header class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      ${h.badge ? `<span class="badge">${e(h.badge)}</span>` : ''}
      <h1 class="h1" data-words>${e(h.title || name)}${h.highlight ? ` <em>${e(h.highlight)}</em>` : ''}</h1>
      ${h.subtitle ? `<p class="lead rise">${rich(h.subtitle)}</p>` : ''}
      ${ratingRow ? `<div class="rise">${ratingRow}</div>` : ''}
    </div>
    <div class="hero-media rise">${gallery}</div>
    <div class="hero-cta rise">
      ${priceCard('capa', '', 'btn btn-main shine')}
      ${h.micro ? `<p class="micro">${ico('escudo')}<span>${e(h.micro)}</span></p>` : ''}
    </div>
  </div>
</header>`;

    /* ---------- vídeo ---------- */
    const vd = c.video || {};
    const vsrc = safeUrl(vd.src);
    const vItems = list(vd.items).filter((x) => x && safeUrl(x.src));
    const videos = !on(vd) || !vItems.length ? '' : `<section class="sec" id="video">
  <div class="wrap narrow">
    ${head(vd)}
    <div class="vids">${vItems.map((x, i) => `<figure class="vbox vbox-auto reveal" style="--d:${(i * 0.08).toFixed(2)}s">
      <video class="vid" data-auto src="${e(safeUrl(x.src))}"${safeUrl(x.poster) ? ` poster="${e(safeUrl(x.poster))}"` : ''} muted loop playsinline preload="none" aria-label="${e(x.alt || 'Vídeo do produto')}"></video>
      ${x.caption ? `<figcaption>${e(x.caption)}</figcaption>` : ''}
    </figure>`).join('')}</div>
    ${vd.phrase ? `<p class="v-phrase reveal">${rich(vd.phrase)}</p>` : ''}
  </div>
</section>`;
    const video = videos || (!on(vd) || !vsrc ? '' : `<section class="sec" id="video">
  <div class="wrap narrow">
    ${head(vd)}
    <div class="vbox reveal">
      <video class="vid" src="${e(vsrc)}"${safeUrl(vd.poster) ? ` poster="${e(safeUrl(vd.poster))}"` : ''} muted loop playsinline preload="none" aria-label="Vídeo do produto em uso"></video>
      <button type="button" class="v-play" aria-label="Assistir com som">${PLAY}</button>
      <button type="button" class="v-snd" aria-label="Ligar o som" hidden>${SOUND_OFF}<span>Toque para ouvir</span></button>
    </div>
    ${vd.phrase ? `<p class="v-phrase reveal">${rich(vd.phrase)}</p>` : ''}
  </div>
</section>`);

    /* ---------- benefícios ---------- */
    const bf = c.benefits || {};
    const bItems = list(bf.items).filter((x) => x && x.t);
    const benefits = !on(bf) || !bItems.length ? '' : `<section class="sec" id="beneficios">
  <div class="wrap narrow">
    ${head(bf)}
    <ul class="bens">${bItems.map((x, i) => `<li class="ben reveal" style="--d:${(i * 0.06).toFixed(2)}s"><span class="ben-ic">${ico(x.icon)}</span><div><strong>${e(x.t)}</strong>${x.d ? `<p>${rich(x.d)}</p>` : ''}</div></li>`).join('')}</ul>
  </div>
</section>`;

    /* ---------- medidas ---------- */
    const sz = c.sizes || {};
    const rows = list(sz.rows).filter((x) => x && x.size);
    const tips = list(sz.tips).filter((x) => x && x.t);
    const tables = list(sz.tables).filter((x) => x && Array.isArray(x.cols) && Array.isArray(x.rows) && x.rows.length);
    const howto = list(sz.howto).filter((x) => x && x.t);
    const BODY = (y) => `<svg viewBox="0 0 80 120" aria-hidden="true"><circle cx="40" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M40 21c-10 0-15 4-16 12l-3 26 6 1 2-19c1 10 2 16-3 30l3 44h7l4-34 4 34h7l3-44c-5-14-4-20-3-30l2 19 6-1-3-26c-1-8-6-12-16-12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M17 ${y}h46" stroke="var(--acc)" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="1 5.5"/></svg>`;
    const LEVEL = { busto: 38, cintura: 52, quadril: 66 };
    const sizesNew = !on(sz) || !tables.length ? '' : `<section class="sec" id="medidas">
  <div class="wrap narrow">
    ${head(sz)}
    ${sz.intro ? `<p class="sec-intro reveal">${rich(sz.intro)}</p>` : ''}
    ${tables.map((tb) => `<div class="szt reveal">
      ${tb.title ? `<h3 class="szt-t">${e(tb.title)}</h3>` : ''}
      <table class="szt-tb"><thead><tr>${tb.cols.map((h) => `<th scope="col">${e(h)}</th>`).join('')}</tr></thead>
      <tbody>${tb.rows.map((r) => `<tr>${(Array.isArray(r) ? r : []).map((v, j) => j ? `<td>${e(v)}</td>` : `<th scope="row">${e(v)}</th>`).join('')}</tr>`).join('')}</tbody></table>
    </div>`).join('')}
    ${sz.note ? `<p class="sz-note reveal">${rich(sz.note)}</p>` : ''}
    ${howto.length ? `<div class="how reveal"><h3 class="how-t">${e(sz.howtoTitle || 'Como medir em 3 passos')}</h3><ol class="how-l">${howto.map((x, i) => `<li><span class="how-fig">${BODY(LEVEL[x.at] || 52)}<b>${i + 1}</b></span><div><strong>${e(x.t)}</strong>${x.d ? `<p>${rich(x.d)}</p>` : ''}</div></li>`).join('')}</ol></div>` : ''}
  </div>
</section>`;
    const sizes = sizesNew || (!on(sz) || !rows.length ? '' : `<section class="sec" id="medidas">
  <div class="wrap narrow">
    ${head(sz)}
    ${sz.intro ? `<p class="sec-intro reveal">${rich(sz.intro)}</p>` : ''}
    <div class="sz reveal" role="table" aria-label="Tabela de medidas">
      <div class="sz-h" role="row"><span role="columnheader">Tamanho</span><span role="columnheader">${e(sz.head || 'Medida')} <small>em cm</small></span></div>
      ${rows.map((r) => `<div class="sz-r" role="row"><span role="cell"><b>${e(r.size)}</b>${r.label ? ` <small>${e(r.label)}</small>` : ''}</span><span role="cell">${e(r.range || '')}</span></div>`).join('')}
    </div>
    ${tips.length ? `<div class="tips">${tips.map((t) => `<div class="tip tip-${['warn', 'no', 'ok'].includes(t.kind) ? t.kind : 'ok'} reveal">${TIP[t.kind] || TIP.ok}<div><strong>${e(t.t)}</strong>${t.d ? `<p>${rich(t.d)}</p>` : ''}</div></div>`).join('')}</div>` : ''}
    ${sz.note ? `<p class="sz-note reveal">${rich(sz.note)}</p>` : ''}
  </div>
</section>`);

    /* ---------- prova social (só dados reais) ---------- */
    const rv = c.reviews || {};
    const rvItems = on(rv) ? list(rv.items).filter((x) => x && x.text) : [];
    const statCards = [
      st.rating ? `<div class="stat reveal"><b><span class="st">${STAR_F}</span>${e(st.rating)}</b><small>nota média</small></div>` : '',
      st.sold ? `<div class="stat reveal" style="--d:.06s"><span class="stat-ic">${ico('caminhao')}</span><b>${e(st.sold.replace(/\s*vendidos?$/i, ''))}</b><small>vendidos</small></div>` : '',
      st.shares ? `<div class="stat reveal" style="--d:.12s"><span class="stat-ic">${ico('conforto')}</span><b>${e(st.shares.replace(/\s*compartilhamentos?$/i, ''))}</b><small>compartilhamentos</small></div>` : '',
      st.seal ? `<div class="stat reveal" style="--d:.18s"><span class="stat-ic">${ico('escudo')}</span><b class="stat-seal">${e(st.seal)}</b><small>selo do anúncio</small></div>` : '',
    ].filter(Boolean);
    const stars = (n) => { const k = Math.max(1, Math.min(5, Math.round(Number(n) || 5))); return `<span class="rv-stars" aria-label="${k} de 5 estrelas">${STAR_F.repeat(k)}</span>`; };
    const rs = c.resumo || {};
    const good = on(rs) ? list(rs.good) : [], bad = on(rs) ? list(rs.bad) : [];
    const resumo = !good.length && !bad.length ? '' : `<div class="rsm reveal">
      ${good.length ? `<div class="rsm-b rsm-good"><h3>${e(rs.goodTitle || 'O que mais elogiam')}</h3><ul>${good.map((x) => `<li>${TIP.ok}<span>${rich(x)}</span></li>`).join('')}</ul></div>` : ''}
      ${bad.length ? `<div class="rsm-b rsm-bad"><h3>${e(rs.badTitle || 'O que mais criticam')}</h3><ul>${bad.map((x) => `<li>${TIP.warn}<span>${rich(x)}</span></li>`).join('')}</ul></div>` : ''}
    </div>`;
    const social = !on(st) || (!statCards.length && !rvItems.length && !resumo) ? '' : `<section class="sec" id="avaliacoes">
  <div class="wrap narrow">
    ${head(st)}
    ${statCards.length ? `<div class="stats">${statCards.join('')}</div>` : ''}
    ${resumo}
    ${st.note ? `<p class="stats-note reveal">${e(st.note)}</p>` : ''}
    ${rvItems.length ? `<h3 class="rv-title reveal">${e(rv.title || 'Quem comprou')}</h3><div class="rvs">${rvItems.map((x) => `<figure class="rv reveal">
      <div class="rv-top">${stars(x.stars)}${x.date ? `<small>${e(x.date)}</small>` : ''}</div>
      <blockquote>${e(x.text)}</blockquote>
      ${safeUrl(x.photo) ? `<img class="rv-ph" src="${e(safeUrl(x.photo))}" alt="Foto enviada por quem comprou" loading="lazy" decoding="async">` : ''}
      ${x.name ? `<figcaption>${e(x.name)}</figcaption>` : ''}
    </figure>`).join('')}</div>` : ''}
  </div>
</section>`;

    /* ---------- contato discreto (WhatsApp), abaixo das perguntas ---------- */
    const ct = c.contact || {};
    const waNum = String(ct.whatsapp || '').replace(/\D/g, '');
    const waFull = waNum ? (waNum.length <= 11 ? '55' + waNum : waNum) : '';
    const contact = ct.enabled === true && waFull.length >= 12 ? `<div class="contact reveal">
      <p>${e(ct.text || '')} <a href="https://wa.me/${waFull}${ct.message ? '?text=' + encodeURIComponent(ct.message) : ''}" target="_blank" rel="noopener" data-track="whatsapp" data-label="WhatsApp · dúvida">${WA}<span>${e(ct.linkText || 'Fale comigo no WhatsApp')}</span></a></p>
      ${ct.note ? `<small>${e(ct.note)}</small>` : ''}
    </div>` : '';

    /* ---------- perguntas ---------- */
    const fq = c.faq || {};
    const fItems = list(fq.items).filter((x) => x && x.q);
    const faq = !on(fq) || !fItems.length ? '' : `<section class="sec" id="faq">
  <div class="wrap narrow">
    ${head(fq)}
    <div class="faq reveal">${fItems.map((x) => `<div class="fq">
      <button type="button" class="fq-q" aria-expanded="false"><span>${e(x.q)}</span><i>${PLUS}</i></button>
      <div class="fq-a"><div><p>${rich(x.a || '')}</p></div></div>
    </div>`).join('')}</div>
    ${contact}
  </div>
</section>`;

    /* ---------- fechamento ---------- */
    const fn = c.final || {};
    const final = `<section class="sec final" id="final">
  <div class="wrap narrow">
    <div class="final-card reveal">
      ${photos[0] ? `<img class="final-img" src="${e(safeUrl(photos[0].src))}" alt="" loading="lazy" decoding="async">` : ''}
      ${fn.title ? `<h2>${rich(fn.title)}</h2>` : ''}
      ${fn.text ? `<p>${rich(fn.text)}</p>` : ''}
      ${priceCard('final', fn.ctaText || '', 'btn btn-main btn-xl shine')}
      ${h.micro ? `<p class="micro">${ico('escudo')}<span>${e(h.micro)}</span></p>` : ''}
    </div>
  </div>
</section>`;

    /* ---------- outras opções (carrossel, preço buscado na hora) ---------- */
    const ou = c.outros || {};
    const oItems = list(ou.items).filter((x) => x && /^https:\/\/([a-z0-9-]+\.)*(mercadolivre\.com(\.br)?|mercadolibre\.com|meli\.la)\//i.test(String(x.link || '')) && x.title);
    const outros = ou.enabled !== true || !oItems.length ? '' : `<section class="sec outros" id="outras-opcoes">
  <div class="wrap narrow">
    ${head(ou)}
    <div class="oc" data-oc>
      <div class="oc-track" tabindex="0" aria-label="Outras opções">${oItems.map((x, i) => `<article class="oc-item">
        ${safeUrl(x.image) ? `<span class="oc-ph"><img src="${e(safeUrl(x.image))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>` : ''}
        <h3>${e(x.title)}</h3>
        <p class="oc-pz" data-oc-link="${e(x.link)}"><span class="oc-de" hidden></span><b class="oc-v">Ver preço</b></p>
        <a class="btn btn-oc" href="${e(x.link)}" target="_blank" rel="nofollow sponsored noopener" data-track="service" data-label="${e('Outras opções · ' + (i + 1) + ' · ' + x.title.slice(0, 40))}"><span>${e(ou.button || 'VER NO MERCADO LIVRE')}</span></a>
      </article>`).join('')}</div>
      ${oItems.length > 1 ? `<div class="oc-nav"><button type="button" class="oc-prev" aria-label="Anterior">‹</button><button type="button" class="oc-next" aria-label="Próximo">›</button></div>` : ''}
    </div>
  </div>
</section>`;

    /* ---------- grupo VIP (secundário, depois do fechamento) ---------- */
    const gp = c.grupo || {};
    const WHATSAPP_GROUP_URL = /^https:\/\//.test(String(gp.url || '').trim()) ? String(gp.url).trim() : '';
    const grupo = gp.enabled === true && WHATSAPP_GROUP_URL ? `<section class="sec grupo" id="grupo" aria-label="Grupo VIP no WhatsApp">
  <div class="wrap narrow">
    <div class="grp-card reveal" data-whatsapp-group-url="${e(WHATSAPP_GROUP_URL)}">
      ${gp.title ? `<h2>${rich(gp.title)}</h2>` : ''}
      ${gp.text ? `<p>${rich(gp.text)}</p>` : ''}
      <a class="btn btn-grp" href="${e(WHATSAPP_GROUP_URL)}" target="_blank" rel="noopener" data-track="service" data-label="Grupo VIP WhatsApp · rodapé" data-grupo>${WA}<span>${e(gp.button || 'Entrar no grupo VIP')}</span></a>
      ${gp.note ? `<small>${e(gp.note)}</small>` : ''}
    </div>
  </div>
</section>` : '';

    const ft = c.footer || {};
    const footer = `<footer class="foot">
  <div class="wrap narrow">
    ${ft.disclaimer ? `<p class="disc">${e(ft.disclaimer)}</p>` : ''}
    <p class="copy">© ${new Date().getFullYear()} ${e(ft.owner || name)}</p>
  </div>
</footer>
<div class="sticky${modo !== 'off' && (pr || autoOk) ? ' has-pz' : ''}" aria-hidden="true">${priceBox('fixo')}${cta('fixo', 'btn btn-main btn-block', c.sticky?.text || '')}</div>`;

    const docTitle = b.title || name;
    const desc = b.description || h.subtitle || name;
    const ogRel = safeUrl(b.ogImage) || (photos[0] ? safeUrl(photos[0].src) : '');
    const og = ogRel && ogRel.startsWith('/') ? `https://${tenant.slug}.ssite.com.br${ogRel}` : ogRel;
    const fav = safeUrl(b.favicon) || FAVICON;
    const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
    const body = offline
      ? `<main style="min-height:100vh;display:grid;place-content:center;text-align:center;padding:24px"><h1 style="font-size:2rem">${e(tenant.business_name)}</h1><p>Esta página está temporariamente indisponível.</p></main>`
      : `<main>
${hero}
${[video, benefits, sizes, social, faq].filter(Boolean).map((s, i) => s.replace(/^<section class="sec"/, `<section class="sec${i % 2 ? '' : ' alt'}"`)).join('\n')}
${final}
${outros}
${grupo}
</main>
${footer}
<script>window.__SS=${json({ slug: tenant.slug, preview, booking: false })}</script>
<script src="/static/page.js" defer></script>
<script src="/static/produto/p.js?v=${V}" defer></script>`;
    return `<!doctype html>
<html lang="pt-BR"${look ? ` class="look-${look}"` : ''}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${e(docTitle)}</title>
<meta name="description" content="${e(desc)}">
<meta name="theme-color" content="${look === 'rosa' ? '#FBEDEA' : look === 'cacau' ? '#F3EEF0' : nude ? '#F7EFE7' : '#0A0A0A'}">
<meta property="og:title" content="${e(docTitle)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://${e(tenant.slug)}.ssite.com.br/">
<meta property="og:site_name" content="${e(name)}">
<meta property="og:locale" content="pt_BR">
${og ? `<meta property="og:image" content="${e(og)}">
<meta property="og:image:secure_url" content="${e(og)}">
${/\.jpe?g$/i.test(og) ? '<meta property="og:image:type" content="image/jpeg">' : ''}
${/\/share\.jpg$/.test(og) ? '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">' : ''}
<meta property="og:image:alt" content="${e(docTitle)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${e(og)}">` : ''}
<link rel="icon" href="${e(fav)}">
${safeUrl(b.appleIcon) ? `<link rel="apple-touch-icon" href="${e(safeUrl(b.appleIcon))}">` : ''}
${preview ? '<meta name="robots" content="noindex">' : ''}
${photos[0] ? `<link rel="preload" as="image" href="${e(safeUrl(photos[0].src))}" fetchpriority="high">` : ''}
<script>document.documentElement.classList.add('js')</script>
<link rel="stylesheet" href="/static/produto/p.css?v=${V}">
${look === 'rosa' ? '<link rel="preload" as="font" type="font/woff" href="/static/produto/fonts/crimson-SemiBold.woff" crossorigin>' : ''}
</head>
<body>
${body}
</body>
</html>`;
  }
  return { render };
}
