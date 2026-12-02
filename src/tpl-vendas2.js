// Modelo "Vendas escuro": página de venda em React (grafite quase preto + verde), montada no servidor
// e ativada no navegador. Baseado na página do Método LP (versão React).
import { renderVendas2 } from './vendas2-ssr.js';

const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23080a09'/%3E%3Crect x='3' y='3' width='58' height='58' rx='12' fill='none' stroke='%2348d576' stroke-width='3'/%3E%3Ctext x='32' y='41' font-family='Arial,sans-serif' font-weight='800' font-size='26' text-anchor='middle' fill='%2348d576'%3ELP%3C/text%3E%3C/svg%3E";
const hexRgb = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return null; const n = parseInt(m[1], 16); return `${n >> 16} ${(n >> 8) & 255} ${n & 255}`; };

export function makeVendas2(H) {
  const { e, safeUrl, color } = H;
  // só deixa passar links seguros para dentro do React
  const clean = (c) => {
    const x = JSON.parse(JSON.stringify(c || {}));
    x.cta = { ...(x.cta || {}), url: safeUrl(x.cta?.url) || '#oferta' };
    if (x.hero) x.hero.photo = safeUrl(x.hero.photo) || '';
    if (x.method) { x.method.video = safeUrl(x.method.video) || ''; x.method.poster = safeUrl(x.method.poster) || ''; }
    if (x.footer) { x.footer.terms = safeUrl(x.footer.terms) || ''; x.footer.privacy = safeUrl(x.footer.privacy) || ''; }
    return x;
  };

  function render(tenant, c, { preview = false, offline = false, embed = false } = {}) {
    c = clean(c);
    if (!c.brand?.name) c.brand = { ...(c.brand || {}), name: tenant.business_name };
    const name = c.brand.name;
    const t = c.theme || {};
    const acc = color(t.accent, '#48d576');
    const vars = [`--color-bg:${color(t.bg, '#080a09')}`, `--color-ink:${color(t.cream, '#f4f6f4')}`];
    if (acc.toLowerCase() !== '#48d576') vars.push(`--color-accent:${acc}`, `--color-accent-soft:${color(t.accent2, acc)}`, `--accent-rgb:${hexRgb(acc) || '72 213 118'}`);
    const bgRgb = hexRgb(color(t.bg, '#080a09')); if (bgRgb) vars.push(`--bg-rgb:${bgRgb}`);
    let app = '';
    if (!offline) { try { app = renderVendas2(c); } catch (err) { app = ''; } }
    const docTitle = c.brand?.title || name;
    const desc = c.brand?.description || c.hero?.subtitle || name;
    const og = safeUrl(c.brand?.ogImage) || c.hero?.photo;
    const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
    return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>${e(docTitle)}</title>
<meta name="description" content="${e(desc)}">
<meta name="theme-color" content="${color(t.bg, '#080a09')}">
<meta name="color-scheme" content="dark">
<meta property="og:locale" content="pt_BR">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${e(name)}">
<meta property="og:title" content="${e(c.brand?.ogTitle || docTitle)}">
<meta property="og:description" content="${e(c.brand?.ogDescription || desc)}">
${og ? `<meta property="og:image" content="${e(og)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${e(safeUrl(c.brand?.favicon) || FAVICON)}">
${preview ? '<meta name="robots" content="noindex">' : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/static/vendas2/app.css">
<style>:root{${vars.join(';')}}body.embed .fixed.bottom-0,body.embed [role=status]{display:none!important}</style>
</head>
<body class="${embed ? 'embed' : ''}">
${offline ? `<main style="min-height:100vh;display:grid;place-content:center;text-align:center;padding:24px"><h1 style="font-size:2rem">${e(name)}</h1><p>Esta página está temporariamente indisponível.</p></main>` : `<div id="root">${app}</div>
<script>window.__LPC=${json(c)};window.__SS=${json({ slug: tenant.slug, preview, booking: false })}</script>
<script src="/static/page.js" defer></script>
<script src="/static/vendas2/app.js" defer></script>`}
</body>
</html>`;
  }
  return { render };
}
