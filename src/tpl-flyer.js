// Modelo "flyer": ferramenta de uso próprio (gerador de flyers de eventos em PNG).
// Tudo roda no navegador (/static/flyer/flyer.js + flyer.css); nada é salvo no banco.
// O rascunho fica só no aparelho de quem usa (localStorage). Não aparece na lista de modelos (hidden).

const V = 2; // aumente a cada mudança em flyer.css / flyer.js

export function makeFlyer(H) {
  const { e } = H;

  function render(tenant, c, { preview = false, offline = false } = {}) {
    const title = c?.brand?.title || 'Gerador de flyers';
    const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
    return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="Crie flyers de eventos para feed e story e baixe em PNG.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0A0A0A">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700;800&family=Montserrat:ital,wght@0,600;0,800;0,900;1,800;1,900&family=Playfair+Display:ital,wght@0,400;0,700;1,500;1,700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/static/flyer/flyer.css?v=${V}">
</head>
<body>
${offline ? `<main style="min-height:100vh;display:grid;place-content:center;text-align:center;padding:24px;font-family:system-ui"><h1 style="font-size:2rem">${e(tenant.business_name)}</h1><p>Esta página está temporariamente indisponível.</p></main>` : `
<div class="app">
<aside class="ed">
  <h1>Gerador de flyers</h1>
  <p class="sub">Preencha, ajuste a foto e baixe em PNG. Tudo fica salvo neste aparelho.</p>

  <div class="grp"><h2>Formato</h2>
    <div class="seg" id="fmt">
      <button type="button" data-v="feed">Feed 4:5<small>1080 × 1350</small></button>
      <button type="button" data-v="story">Story 9:16<small>1080 × 1920</small></button>
    </div>
  </div>

  <div class="grp"><h2>Modelo</h2><div class="tpls" id="tpls"></div></div>

  <div class="grp"><h2>Textos</h2>
    <label class="f"><span>Tag / categoria</span><input type="text" id="tag" maxlength="40"></label>
    <label class="f"><span>Nome do evento</span><input type="text" id="title" maxlength="60"></label>
    <label class="f"><span>Pessoa / artista / palestrante</span><input type="text" id="person" maxlength="50"></label>
    <label class="f"><span>Data</span><input type="text" id="date" maxlength="30"></label>
    <label class="f"><span>Dia da semana e horário</span><input type="text" id="when" maxlength="40"></label>
    <label class="f"><span>Local</span><input type="text" id="place" maxlength="60"></label>
    <label class="f"><span>Chamada / informações extras</span><input type="text" id="cta" maxlength="70"></label>
  </div>

  <div class="grp"><h2>Foto</h2>
    <div class="up">
      <label for="file">Enviar foto</label><input type="file" id="file" accept="image/*">
      <button type="button" id="nophoto">Usar exemplo</button>
    </div>
    <div class="rg"><span>Zoom</span><input type="range" id="zoom" min="0.5" max="3" step="0.01"><output id="zoomO"></output></div>
    <div class="rg"><span>Horizontal</span><input type="range" id="x" min="-100" max="100" step="1"><output id="xO"></output></div>
    <div class="rg"><span>Vertical</span><input type="range" id="y" min="-100" max="100" step="1"><output id="yO"></output></div>
    <h2 style="margin-top:12px">Moldura</h2>
    <div class="frames" id="frames">
      <button type="button" data-v="circle">Circular</button>
      <button type="button" data-v="round">Arredondada</button>
      <button type="button" data-v="full">Sem moldura</button>
    </div>
  </div>

  <div class="grp"><h2>Cor de destaque</h2>
    <div class="cols" id="cols"><input type="color" id="accent" aria-label="Escolher outra cor"><code id="accentO"></code></div>
  </div>
</aside>

<section class="st">
  <div class="stage" id="stage"><div class="wrap" id="wrap"></div></div>
  <p class="note">Textos e foto de exemplo são fictícios.</p>
  <div class="bar">
    <button type="button" class="pri" id="dl">Baixar PNG (Alta Qualidade)</button>
    <button type="button" class="sec" id="reset">Limpar / Resetar Exemplo</button>
    <div class="vid">
      <div class="dur" id="dur" role="group" aria-label="Duração do vídeo"><button type="button" data-v="5">5s</button><button type="button" data-v="10">10s</button><button type="button" data-v="15">15s</button></div>
      <button type="button" class="vbtn" id="dlv">Baixar vídeo (MP4)</button>
    </div>
    <p class="msg" id="msg" aria-live="polite"></p>
  </div>
</section>
</div>


<template id="flyTpl">
  <div class="fly">
    <div class="bg"><i></i><i></i></div>
    <div class="ct">
      <div class="shade"></div>
      <div class="tag"></div>
      <div class="ph"><div class="in"><img alt=""></div></div>
      <h2 class="title"></h2>
      <div class="person"></div>
      <div class="info">
        <div class="chip d"><b class="date"></b><span class="when"></span></div>
        <div class="chip l"><span class="place"></span></div>
      </div>
      <div class="cta"></div>
    </div>
  </div>
</template>
<div id="exporter" style="position:fixed;left:-30000px;top:0;width:1080px" aria-hidden="true"></div>

<div class="modal" id="modal" role="dialog" aria-label="Flyer pronto">
  <img id="modalImg" alt="Flyer gerado">
  <div id="modalCv"></div>
  <p id="modalTxt">Toque e segure (ou clique com o botão direito) na imagem para salvar.</p>
  <button type="button" id="modalX">Fechar</button>
</div>
<script>window.__SS=${json({ slug: tenant.slug, preview, booking: false })}</script>
<script src="/static/page.js" defer></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js" defer></script>
<script src="/static/flyer/flyer.js?v=${V}" defer></script>`}
</body>
</html>`;
  }
  return { render };
}
