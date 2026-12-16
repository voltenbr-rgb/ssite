// Modelo "afiliado": ferramenta de uso próprio (gerador de listas de ofertas para afiliados).
// Tudo roda no navegador (React em /static/afiliado/app.js); os dados ficam no aparelho de quem usa.
// Fonte em tools/afiliado/. Não aparece na lista de modelos (hidden).
// Instalável (PWA): manifesto e ícones em /static/afiliado/ (o desenho do ícone está em tools/afiliado/icon.svg).

const V = 5; // aumente a cada nova geração de app.js / app.css

export function makeAfiliado(H) {
  const { e } = H;

  function render(tenant, c, { preview = false, offline = false } = {}) {
    const title = c?.brand?.title || 'Gerador de Listas de Ofertas & Curadoria de Links';
    const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
    return `<!doctype html>
<html lang="pt-BR" class="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${e(title)}</title>
<meta name="description" content="Organize links por nichos e subcategorias e sorteie listas diárias balanceadas sem repetição.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0b0d11">
<link rel="icon" href="/static/afiliado/icon-32.png?v=1" sizes="32x32">
<link rel="icon" href="/static/afiliado/icon.svg?v=1" type="image/svg+xml">
<link rel="manifest" href="/static/afiliado/manifest.json?v=1">
<link rel="apple-touch-icon" href="/static/afiliado/icon-180.png?v=1">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Afiliado">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="application-name" content="Afiliado">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/static/afiliado/app.css?v=${V}">
<script>(function(){try{if(localStorage.getItem('curadoria_ofertas_theme')==='light')document.documentElement.classList.remove('dark');}catch(e){}})();</script>
</head>
<body>
${offline ? `<main style="min-height:100vh;display:grid;place-content:center;text-align:center;padding:24px;font-family:system-ui"><h1 style="font-size:2rem">${e(tenant.business_name)}</h1><p>Esta página está temporariamente indisponível.</p></main>` : `<div id="root"></div>
<script>window.__SS=${json({ slug: tenant.slug, preview, booking: false })}</script>
<script src="/static/page.js" defer></script>
<script src="/static/afiliado/app.js?v=${V}" defer></script>`}
</body>
</html>`;
  }
  return { render };
}
