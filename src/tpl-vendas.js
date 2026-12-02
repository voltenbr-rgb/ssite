// Modelo "Vendas": página de venda de curso ou produto (grafite, verde esmeralda, prova social,
// oferta com vagas, garantia, perguntas e barra fixa). Baseado na página do Método LP.

const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
const SVG = (inner, sw = '1.8') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
export const VENDAS_ICONS = {
  video: '<rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 9 15 12 10 15 10 9" fill="currentColor"/>',
  ferramenta: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>',
  presente: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5" rx="1"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
  cadeado: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
  dinheiro: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  raio: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
  estrela: '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  pessoas: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  grafico: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/>',
  coracao: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
};
const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%230d0f14' stroke='%23272a35' stroke-width='2'/%3E%3Cpath d='M35 11L17 35h14l-2 18 18-24H33l2-18z' fill='%2310b981'/%3E%3C/svg%3E";

export function makeVendas(H) {
  const { e, safeUrl, color } = H;
  // **negrito** e "{vagas}" nos textos
  const rich = (s, vg) => e(String(s ?? '').replace(/\{vagas\}/g, vg)).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const hl = (t, h, after = '') => `${e(t)}${h ? ` <span class="hl">${e(h)}</span>` : ''}${after ? ` ${e(after)}` : ''}`;
  const ico = (k) => SVG(VENDAS_ICONS[k] || VENDAS_ICONS.estrela);
  const eyebrow = (t, dot) => (t ? `<div class="eyebrow">${dot ? '<span class="dot" aria-hidden="true"></span>' : ''}<span>${e(t)}</span></div>` : '');

  function render(tenant, c, { preview = false, offline = false, embed = false } = {}) {
    c = c || {};
    const t = c.theme || {};
    const name = c.brand?.name || tenant.business_name;
    const o = c.offer || {};
    const vg = Number.isFinite(Number(o.vagas)) && o.vagas !== '' ? String(Number(o.vagas)) : '';
    const url = safeUrl(c.cta?.url) || '#oferta';
    const ext = /^https?:/.test(url);
    const btn = (text, label, cls = 'btn js-checkout', arrow = true, attrs = '') => `<a class="${cls}" href="${e(url)}"${ext ? ' rel="noopener"' : ''} data-track="whatsapp" data-label="${e(label)}"${attrs}><span>${rich(text, vg)}</span>${arrow ? ARROW : ''}</a>`;
    const vgSpan = (cls = 'vg') => `<strong class="${cls}">${e(vg)}</strong>`;
    const brandParts = String(name).trim().split(/\s+/);
    const brandHtml = brandParts.length > 1 ? `${e(brandParts.slice(0, -1).join(' '))} <b>${e(brandParts[brandParts.length - 1])}</b>` : `<b>${e(name)}</b>`;
    const ticker = (words) => { const w = (words || []).filter(Boolean); if (!w.length) return ''; const row = w.map((x) => `<span>${e(x)}</span>`).join(''); return `<div class="ticker" aria-hidden="true"><div class="tk">${row}${row}${row}</div></div>`; };

    const h = c.hero || {};
    const photo = safeUrl(h.photo);
    const meta = (h.meta || []).filter(Boolean);
    const hero = `
<header class="hero">
  <div class="hero-glow" aria-hidden="true"></div>
  <div class="topbar"><div class="w topbar-in">
    <a href="#" class="brand" aria-label="${e(name)}"><span class="brand-mark" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-2 8 11-12h-7l2-8z"/></svg></span><span>${brandHtml}</span></a>
    ${vg ? `<a href="#oferta" class="top-pill"><span style="width:6px;height:6px;border-radius:50%;background:var(--accent-bright)"></span><span><span class="hide-sm">${e(o.pillText || 'Oferta ativa')} · </span>Restam ${vgSpan()} vagas</span></a>` : ''}
  </div></div>
  <div class="w hero-grid${photo ? '' : ' no-photo'}">
    <div class="hero-copy">
      ${h.eyebrow ? `<div class="eyebrow h-anim" style="--hd:0.04s"><span class="dot" aria-hidden="true"></span><span>${e(h.eyebrow)}</span></div>` : ''}
      <h1 class="h-anim" style="--hd:0.1s">${hl(h.title, h.highlight)}</h1>
      ${h.subtitle ? `<p class="lead h-anim" style="--hd:0.18s">${rich(h.subtitle, vg)}</p>` : ''}
      <div class="hero-cta-wrap h-anim" style="--hd:0.25s">
        ${btn(h.ctaText || c.cta?.text || 'Quero agora', 'capa')}
        ${meta.length ? `<p class="hero-meta">${meta.map((m) => `<span>${rich(m, vg).replace(/~~(.+?)~~/g, '<s>$1</s>')}</span>`).join('<span class="sep" aria-hidden="true">•</span>')}</p>` : ''}
      </div>
      ${h.sub ? `<p class="sub h-anim" style="--hd:0.32s">${rich(h.sub, vg)}</p>` : ''}
    </div>
    ${photo ? `<div class="hero-visual h-anim" style="--hd:0.12s">
      ${h.badge1 ? `<div class="float-badge b1" aria-hidden="true"><i>⚡</i><span>${e(h.badge1)}</span></div>` : ''}
      <div class="hero-frame"><img src="${e(photo)}" width="1086" height="1448" alt="${e(h.photoAlt || name)}" fetchpriority="high" decoding="async"></div>
      ${h.badge2 ? `<div class="float-badge b2" aria-hidden="true"><i>✓</i><span>${e(h.badge2)}</span></div>` : ''}
    </div>` : ''}
  </div>
</header>`;

    const pn = c.pain || {};
    const pain = pn.enabled !== false && (pn.items || []).filter(Boolean).length ? `
<section class="band"><div class="w">
  <div class="sec-head" data-a>${eyebrow(pn.eyebrow)}<h2>${hl(pn.title, pn.highlight)}</h2></div>
  <ul class="pain-grid">${pn.items.filter(Boolean).map((x, i) => `<li data-a style="--d:${i}"><span class="pain-ico" aria-hidden="true">✕</span><span>${rich(x, vg)}</span></li>`).join('')}</ul>
  ${pn.close ? `<div class="pain-close" data-a="zoom"><span class="pain-close-ico" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span><p>${e(pn.close)}${pn.closeHighlight ? ` <span class="hl">${e(pn.closeHighlight)}</span>` : ''}</p></div>` : ''}
</div></section>` : '';

    const md = c.method || {};
    const video = safeUrl(md.video);
    const steps = (md.steps || []).filter((x) => x && x.t);
    const method = md.enabled !== false && (md.title || steps.length) ? `
<section><div class="w sol-grid${video ? '' : ' no-video'}">
  <div>
    ${md.eyebrow ? `<div class="eyebrow" data-a>${e(md.eyebrow)}</div>` : ''}
    <h2 data-a>${e(md.title)}${md.highlight ? ` <span class="hl" style="white-space:nowrap">${e(md.highlight)}</span>` : ''}</h2>
    ${md.text ? `<p class="sec-lead" data-a>${rich(md.text, vg)}</p>` : ''}
    ${steps.length ? `<div class="steps">${steps.map((s, i) => `<div class="step" data-a style="--d:${i}"><div class="step-num">${String(i + 1).padStart(2, '0')}</div><div><h3>${e(s.t)}</h3><p>${e(s.d)}</p></div></div>`).join('')}</div>` : ''}
  </div>
  ${video ? `<div class="phone-stage" data-a="zoom"><div class="phone"><div class="phone-notch" aria-hidden="true"></div>
    <div class="vid-wrap" id="vw">
      <video id="vd" muted loop playsinline preload="metadata"${safeUrl(md.poster) ? ` poster="${e(safeUrl(md.poster))}"` : ''} aria-label="${e(md.videoLabel || 'Vídeo de apresentação')}"><source src="${e(video)}" type="video/mp4"></video>
      <button type="button" class="unmute-overlay" id="unmuteBtn" aria-label="Ativar o som do vídeo"><span class="unmute-pill"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg><span>Toque para ativar o som</span></span></button>
      <div class="vid-hud" id="vidHud">
        <button type="button" class="hud-btn" id="playBtn" aria-label="Pausar ou reproduzir vídeo"><svg id="icoPlay" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg></button>
        <div class="vid-prog" id="vidProg" role="progressbar" aria-label="Progresso do vídeo"><i id="vidBar"></i></div>
        <button type="button" class="hud-btn" id="muteBtn" aria-label="Alternar som"><svg id="icoMute" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg></button>
      </div>
    </div></div>
    <p class="cap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg><span>Toque no vídeo para ativar o som</span></p>
  </div>` : ''}
</div></section>` : '';

    const dl = c.deliver || {};
    const dItems = (dl.items || []).filter((x) => x && x.t);
    const deliver = dl.enabled !== false && dItems.length ? `
<section class="band"><div class="w">
  <div class="sec-head center" data-a>${eyebrow(dl.eyebrow)}<h2>${e(dl.title)}${dl.highlight ? ` <span class="hl" style="white-space:nowrap">${e(dl.highlight)}</span>` : ''}</h2></div>
  <div class="cards-2 js-spot">${dItems.map((x, i) => `<div class="card${x.bonus ? ' bonus' : ''}" data-a style="--d:${i}"><div class="card-top"><div class="card-ico" aria-hidden="true">${ico(x.icon)}</div>${x.tag ? `<span class="card-tag">${e(x.tag)}</span>` : ''}</div><h3>${e(x.t)}</h3><p>${rich(x.d, vg)}</p></div>`).join('')}</div>
</div></section>` : '';

    const ch = c.changes || {};
    const cItems = (ch.items || []).filter((x) => x && x.t);
    const changes = ch.enabled !== false && cItems.length ? `
<section><div class="w">
  <div class="sec-head center" data-a>${eyebrow(ch.eyebrow)}<h2>${hl(ch.title, ch.highlight)}</h2></div>
  <div class="cards-3 js-spot">${cItems.map((x, i) => `<div class="card" data-a style="--d:${i}"><div class="card-top"><div class="card-ico" aria-hidden="true">${ico(x.icon)}</div></div><h3>${e(x.t)}</h3><p>${rich(x.d, vg)}</p></div>`).join('')}</div>
  ${ch.ctaText ? `<div class="cta-center" data-a="zoom">${btn(ch.ctaText, 'meio')}</div>` : ''}
</div></section>` : '';

    const ft = c.fit || {};
    const fItems = (ft.items || []).filter(Boolean);
    const fit = ft.enabled !== false && (fItems.length || ft.badText || ft.goodText) ? `
<section class="band"><div class="w">
  <div class="sec-head" data-a>${eyebrow(ft.eyebrow)}<h2>${hl(ft.title, ft.highlight)}</h2></div>
  ${fItems.length ? `<ul class="fit-list">${fItems.map((x, i) => `<li data-a style="--d:${i}"><span class="fit-check" aria-hidden="true">✓</span><span>${rich(x, vg)}</span></li>`).join('')}</ul>` : ''}
  ${ft.badText || ft.goodText ? `<div class="vs-wrap">
    <div class="vs-card bad" data-a style="--d:0"><div class="vs-head"><span aria-hidden="true">✕</span><span>${e(ft.badTitle || 'Sem o método')}</span></div><p>${rich(ft.badText, vg)}</p></div>
    <div class="vs-card good" data-a style="--d:1"><div class="vs-head"><span aria-hidden="true">✓</span><span>${e(ft.goodTitle || 'Com o método')}</span></div><p>${rich(ft.goodText, vg)}</p></div>
  </div>` : ''}
</div></section>` : '';

    const ts = c.testimonials || {};
    const chats = (ts.chats || []).filter((x) => x && x.name && (x.messages || []).some((m) => m.text));
    const testimonials = ts.enabled !== false && chats.length ? `
<section><div class="w">
  <div class="sec-head center" data-a>${eyebrow(ts.eyebrow)}<h2>${hl(ts.title, ts.highlight)}</h2></div>
  <div class="chats-wrap" data-a>
    <div class="chats-track" id="chatTrack" aria-label="Depoimentos">${chats.map((x) => `<article class="chat">
      <div class="chat-top"><div class="avatar" aria-hidden="true">${e(String(x.name).trim().charAt(0).toUpperCase())}${x.online !== false && /online/i.test(x.status || 'online') ? '<span class="on-dot"></span>' : ''}</div><div class="who">${e(x.name)}<small>${e(x.status || 'online')}</small></div></div>
      <div class="chat-body">${x.messages.filter((m) => m.text).map((m) => `<div class="bub${m.me ? ' me' : ''}">${e(m.text)}<span class="bub-time">${e(m.time || '')}${m.me ? ' <i>✓✓</i>' : ''}</span></div>`).join('')}</div>
    </article>`).join('')}</div>
    <div class="chat-nav" aria-hidden="true"><div class="dots" id="chatDots"></div></div>
  </div>
</div></section>` : '';

    const offer = o.enabled !== false ? `
<section id="oferta"><div class="w"><div class="price-card" data-a="zoom">
  ${o.badge ? `<div class="price-badge"><span style="width:6px;height:6px;border-radius:50%;background:var(--accent-bright)"></span><span>${e(o.badge)}</span></div>` : ''}
  ${o.priceOld ? `<p class="price-old">De <s>${e(o.priceOld)}</s> por apenas</p>` : ''}
  <div class="price-big">${e(o.price || '')}</div>
  ${o.priceSub ? `<p class="price-sub">${rich(o.priceSub, vg)}</p>` : ''}
  ${vg ? `<div class="vacancy-box"><div class="vacancy-top"><span>Vagas restantes nesta oferta:</span><strong><span class="vg">${e(vg)}</span> de ${e(String(o.total || 100))}</strong></div><div class="meter" aria-hidden="true"><i id="mt"></i></div></div>` : ''}
  ${btn(o.ctaText || 'Quero garantir', 'oferta')}
  ${(o.trust || []).filter(Boolean).length ? `<div class="trust-row">${o.trust.filter(Boolean).map((x, i) => `<span>${i % 2 ? SVG(VENDAS_ICONS.raio, '2') : SVG('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '2')} ${e(x)}</span>`).join('')}</div>` : ''}
</div></div></section>` : '';

    const g = c.guarantee || {};
    const guarantee = g.enabled !== false && g.title ? `
<section class="band"><div class="w"><div class="guar-card" data-a="zoom">
  <div class="seal-wrap" role="img" aria-label="Selo de garantia de ${e(String(g.days || 7))} dias"><span class="s-num">${e(String(g.days || 7))}</span><span class="s-lbl">Dias de<br>Garantia</span></div>
  <div>${g.eyebrow ? `<div class="eyebrow" style="border-color:rgba(214,184,124,.28);background:rgba(214,184,124,.08);color:var(--champagne);margin-bottom:12px">${e(g.eyebrow)}</div>` : ''}<h2>${e(g.title)}</h2>${g.text ? `<p>${rich(g.text, vg)}</p>` : ''}</div>
</div></div></section>` : '';

    const fq = c.faq || {};
    const fqi = (fq.items || []).filter((x) => x && x.q);
    const faq = fq.enabled !== false && fqi.length ? `
<section class="faq"><div class="w">
  <div class="sec-head center" data-a>${eyebrow(fq.eyebrow)}<h2>${hl(fq.title || 'Perguntas', fq.highlight ?? 'frequentes')}</h2></div>
  <div class="faq-wrap">${fqi.map((x, i) => `<details data-a style="--d:${i}"><summary><span>${e(x.q)}</span><span class="faq-plus" aria-hidden="true">+</span></summary><div class="faq-ans">${rich(x.a, vg)}</div></details>`).join('')}</div>
</div></section>` : '';

    const fn = c.final || {};
    const final = fn.title ? `
<section class="final"><div class="w">
  <h2 data-a>${hl(fn.title, fn.highlight)}</h2>
  ${fn.text ? `<p class="sub-final" data-a>${rich(fn.text, vg)}</p>` : ''}
  <div class="final-cta" data-a="zoom">${btn(fn.ctaText || 'Quero agora', 'final')}${fn.note ? `<p class="note">${e(fn.note)}</p>` : ''}</div>
</div></section>` : '';

    const sk = c.sticky || {};
    const sticky = sk.enabled !== false ? `<div id="st" aria-label="Atalho de oferta"><div class="st-in"><span class="st-info">${sk.text ? rich(sk.text, vg) : `Só <b>${e(o.price || '')}</b>${vg ? ` · <b class="vg">${e(vg)}</b> vagas` : ''}`}</span>${btn(sk.ctaText || 'Quero agora', 'barra', 'btn js-checkout', false)}</div></div>` : '';
    const toast = (c.toast?.names || []).filter(Boolean).length ? `<div id="toast" role="status" aria-live="polite"><i>✓</i><div><div id="tt"></div><small>${e(c.toast.sub || 'Acesso liberado imediatamente')}</small></div></div>` : '';

    const body = offline
      ? `<main class="offline"><h1>${e(name)}</h1><p>Esta página está temporariamente indisponível.</p></main>`
      : `<div id="bar" aria-hidden="true"></div>${toast}${hero}${ticker(c.ticker1)}${pain}${method}${deliver}${changes}${fit}${testimonials}${ticker(c.ticker2)}${offer}${guarantee}${faq}${final}
<footer><div class="w">© ${new Date().getFullYear()} ${e(c.footer?.owner || name)}. Todos os direitos reservados.</div></footer>
${sticky}`;

    const lp = { vagas: vg === '' ? null : Number(vg), total: Number(o.total) || 100, buyers: (c.toast?.names || []).filter(Boolean), buyText: c.toast?.text || '' };
    const json = (x) => JSON.stringify(x).replace(/</g, '\\u003c');
    const ss = { slug: tenant.slug, preview, booking: false };
    const docTitle = c.brand?.title || name;
    const desc = c.brand?.description || h.subtitle || name;
    const og = safeUrl(c.brand?.ogImage) || photo;
    const acc = color(t.accent, '#10b981');
    const custom = acc.toLowerCase() !== '#10b981';
    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(docTitle)}</title>
<meta name="description" content="${e(desc)}">
<meta name="theme-color" content="${color(t.bg, '#090a0d')}">
<meta property="og:title" content="${e(c.brand?.ogTitle || docTitle)}">
<meta property="og:description" content="${e(c.brand?.ogDescription || desc)}">
<meta property="og:type" content="website">
${og ? `<meta property="og:image" content="${e(og)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${e(safeUrl(c.brand?.favicon) || FAVICON)}">
${preview ? '<meta name="robots" content="noindex">' : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
${photo ? `<link rel="preload" as="image" href="${e(photo)}" fetchpriority="high">` : ''}
<script>(function(){var n=navigator,d=document.documentElement;d.className="js";if((n.hardwareConcurrency&&n.hardwareConcurrency<=4)||(n.deviceMemory&&n.deviceMemory<=3)||(n.connection&&n.connection.saveData)){d.className+=" lite";}})();</script>
<link rel="stylesheet" href="/static/vendas/vendas.css">
<style>:root{--bg:${color(t.bg, '#090a0d')};--ink:${color(t.cream, '#f8fafc')};${custom ? `--accent:${acc};--accent-bright:${color(t.accent2, acc)};--accent-deep:${acc};` : ''}}${custom ? `.btn{background:linear-gradient(180deg,var(--accent-bright) 0%,var(--accent) 100%)}` : ''}</style>
</head>
<body class="${embed ? 'embed' : ''}">
${body}
<script>window.__SS=${json(ss)};window.__LP=${json(lp)}</script>
<script src="/static/page.js" defer></script>
<script src="/static/vendas/vendas.js" defer></script>
</body>
</html>`;
  }
  return { render };
}
