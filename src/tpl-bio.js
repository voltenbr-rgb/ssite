// Modelo "bio": página de link na bio no estilo da Mentoria (escuro, verde, Manrope/Inter).
// Foto + nome + frase, redes sociais e uma lista de cartões editáveis no painel (cada cartão leva a um link
// ou ao WhatsApp com mensagem pronta). Arquivos em /static/bio/.

const S = (inner) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
export const BIO_ICONS = {
  mentoria: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5"/>',
  site: '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 18v3"/>',
  paginas: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
  curso: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  prompt: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  dinheiro: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  carrinho: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/>',
  grupo: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M21.5 20a6.5 6.5 0 0 0-4-6"/>',
  presente: '<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M12 8v13"/><path d="M3 12h18"/><path d="M12 8S10.5 3 8 3a2.5 2.5 0 0 0 0 5h4zM12 8s1.5-5 4-5a2.5 2.5 0 0 1 0 5h-4z"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  whatsapp: '<path d="M3 21l1.7-5A9 9 0 1 1 8 19.3z"/><path d="M9 9.5c.5 2 2.5 4 4.5 4.5l1.2-1.2 2 .8v1.6c-4 .8-8.6-3.8-7.8-7.8H10.5l.8 2z"/>',
};
const ARROW = S('<path d="M7 17 17 7"/><path d="M8 7h9v9"/>');
const IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
const V = 4; // aumente a cada mudança em /static/bio/

export const BIO_DEFAULT = {
  template: 'bio',
  brand: { name: '', title: '', description: '', ogImage: '', favicon: '', appleIcon: '' },
  look: 'verde',
  profile: { photo: '', name: '', badge: '', bio: '', medal: false },
  social: { instagram: '', handle: '', whatsapp: '' },
  cardsTitle: '',
  cards: [],
  footer: { text: '' },
};

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
function merge(d, c) {
  if (!isObj(c)) return c === undefined || c === null ? d : c;
  const out = { ...(isObj(d) ? d : {}) };
  for (const k of Object.keys(c)) out[k] = isObj(c[k]) && isObj(out[k]) ? merge(out[k], c[k]) : c[k] === undefined || c[k] === null ? out[k] : c[k];
  return out;
}

export function makeBio(H) {
  const { e, safeUrl } = H;
  const rich = (s) => e(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/==(.+?)==/g, '<b class="g">$1</b>');
  const waLink = (num, msg) => {
    const n = String(num || '').replace(/\D/g, '');
    if (n.length < 10) return '';
    const full = n.length <= 11 ? '55' + n : n;
    return `https://wa.me/${full}${msg ? '?text=' + encodeURIComponent(msg) : ''}`;
  };

  function render(tenant, cfg, { preview = false, offline = false } = {}) {
    const c = merge(BIO_DEFAULT, cfg || {});
    const b = c.brand || {};
    const p = c.profile || {};
    const so = c.social || {};
    const name = p.name || b.name || tenant.business_name;
    const look = ['laranja', 'rosa'].includes(c.look) ? c.look : '';
    const photo = safeUrl(p.photo);
    const ig = safeUrl(so.instagram);
    const igHandle = so.handle || (ig ? '@' + ig.replace(/\/+$/, '').split('/').pop() : '');
    const waTop = waLink(so.whatsapp, '');
    const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

    const cards = (Array.isArray(c.cards) ? c.cards : []).filter((x) => x && x.title && x.enabled !== false);
    const cardHtml = cards.map((x, i) => {
      const href = safeUrl(x.url) || waLink(so.whatsapp, x.waMsg || `Oi! Vim pela sua bio e quero saber sobre: ${x.title}`);
      if (!href) return '';
      const isWa = /wa\.me|whatsapp/i.test(href);
      const img = safeUrl(x.image);
      const media = img ? `<span class="c-img"><img src="${e(img)}" alt="" loading="lazy" decoding="async"></span>` : `<span class="c-ic">${S(BIO_ICONS[x.icon] || BIO_ICONS.link)}</span>`;
      return `<a class="card${x.featured ? ' featured' : ''} reveal" style="--d:${(0.12 + i * 0.07).toFixed(2)}s;--ld:${(-i * 1.7).toFixed(1)}s" href="${e(href)}"${/^https?:/i.test(href) ? ' target="_blank" rel="noopener"' : ''} data-track="${isWa ? 'whatsapp' : 'service'}" data-label="${e('Bio · ' + x.title)}">
      ${media}
      <span class="c-txt"><span class="c-top"><strong>${e(x.title)}</strong>${x.tag ? `<em class="c-tag">${e(x.tag)}</em>` : ''}</span>${x.desc ? `<small>${rich(x.desc)}</small>` : ''}</span>
      <span class="c-go">${isWa ? WA : ARROW}</span>
    </a>`;
    }).join('');

    const socials = [
      ig ? `<a class="soc soc-ig" href="${e(ig)}" target="_blank" rel="noopener" data-track="instagram" data-label="Bio · Instagram" aria-label="Instagram ${e(igHandle)}">${IG}<span>${e(igHandle || 'Instagram')}</span></a>` : '',
      waTop ? `<a class="soc soc-wa" href="${e(waTop)}" target="_blank" rel="noopener" data-track="whatsapp" data-label="Bio · WhatsApp" aria-label="WhatsApp">${WA}<span>WhatsApp</span></a>` : '',
    ].filter(Boolean).join('');

    const body = offline
      ? `<main class="wrap" style="min-height:100vh;display:grid;place-content:center;text-align:center"><h1>${e(tenant.business_name)}</h1><p>Esta página está temporariamente indisponível.</p></main>`
      : `<main class="wrap${p.medal ? ' medal' : ''}">
  <header class="prof">
    <div class="ava reveal">
      <div class="ava-ring">${photo ? `<img src="${e(photo)}" alt="${e(name)}" width="168" height="168" fetchpriority="high">` : `<span class="ava-ini">${e(initials)}</span>`}</div>
      ${p.badge ? `<span class="ava-badge">${e(p.badge)}</span>` : ''}
    </div>
    <h1 class="reveal" style="--d:.06s">${e(name)}</h1>
    ${p.bio ? `<p class="bio reveal" style="--d:.1s">${rich(p.bio)}</p>` : ''}
    ${socials ? `<div class="socs reveal" style="--d:.14s">${socials}</div>` : ''}
  </header>
  ${c.cardsTitle ? `<p class="cards-title reveal" style="--d:.16s">${e(c.cardsTitle)}</p>` : ''}
  <nav class="cards" aria-label="Links">${cardHtml}</nav>
  <footer class="foot reveal" style="--d:.3s">${c.footer?.text ? `<p>${rich(c.footer.text)}</p>` : ''}<p class="copy">© ${new Date().getFullYear()} ${e(name)}</p></footer>
</main>
<script>window.__SS=${JSON.stringify({ slug: tenant.slug, preview, booking: false }).replace(/</g, '\\u003c')}</script>
<script src="/static/page.js" defer></script>
<script src="/static/bio/b.js?v=${V}" defer></script>`;

    const docTitle = b.title || name;
    const desc = b.description || p.bio?.replace(/\*\*|==/g, '') || name;
    const ogRel = safeUrl(b.ogImage) || photo;
    const og = ogRel && ogRel.startsWith('/') ? `https://${tenant.slug}.ssite.com.br${ogRel}` : ogRel;
    const fav = safeUrl(b.favicon) || photo;
    return `<!doctype html>
<html lang="pt-BR"${look ? ` class="look-${look}"` : ''}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${e(docTitle)}</title>
<meta name="description" content="${e(desc)}">
<meta name="theme-color" content="${look === 'rosa' ? '#FFF5F7' : '#0A0A0A'}">
<meta property="og:title" content="${e(docTitle)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:type" content="profile">
<meta property="og:url" content="https://${e(tenant.slug)}.ssite.com.br/">
<meta property="og:site_name" content="${e(name)}">
<meta property="og:locale" content="pt_BR">
${og ? `<meta property="og:image" content="${e(og)}">
<meta property="og:image:secure_url" content="${e(og)}">
<meta property="og:image:alt" content="${e(name)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:image" content="${e(og)}">` : ''}
${fav ? `<link rel="icon" href="${e(fav)}">` : ''}
${safeUrl(b.appleIcon) || photo ? `<link rel="apple-touch-icon" href="${e(safeUrl(b.appleIcon) || photo)}">` : ''}
${preview ? '<meta name="robots" content="noindex">' : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@500;600;700&display=swap" rel="stylesheet">
<script>document.documentElement.classList.add('js')</script>
<link rel="stylesheet" href="/static/bio/b.css?v=${V}">
</head>
<body>
<div class="glow" aria-hidden="true"></div>
${body}
</body>
</html>`;
  }
  return { render };
}
