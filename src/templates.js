// Páginas do próprio SaaS: site de vendas, cadastro, login e o "casco" do painel/admin.
import { e } from './render.js';

const money = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const shell = (title, bodyHtml, { scripts = '', desc = '', headExtra = '', viewport = '' } = {}) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="${viewport || 'width=device-width, initial-scale=1, viewport-fit=cover'}">
<title>${e(title)}</title>
${desc ? `<meta name="description" content="${e(desc)}">` : ''}
<meta name="theme-color" content="#ECECEC">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/static/app.css">
<link rel="icon" href="/favicon.ico?v=3">
${headExtra}
</head>
<body>
${bodyHtml}
${scripts}
</body>
</html>`;

const logo = (brand) => `<a href="/" class="brand"><span class="brand-dot" aria-hidden="true">${e(brand.slice(0, 1).toUpperCase())}</span>${e(brand)}</a>`;
const I = {
  check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"></path></svg>',
  cal: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M3 10h18M8 3v4M16 3v4"></path></svg>',
  edit: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"></path><path d="M14 6l4 4"></path></svg>',
  chart: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"></path></svg>',
  phone: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"></rect><path d="M11 18h2"></path></svg>',
  chat: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z"></path></svg>',
  link: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"></path><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"></path></svg>',
};

const TPL_EXTRA = {
  glamour: { for: 'Cílios, unhas, estética e beleza', tone: 'Escuro e colorido' },
  atelie: { for: 'Cabelo, sobrancelha e maquiagem', tone: 'Escuro com dourado' },
  tatico: { for: 'Lojas, barbearias, tatuagem e airsoft', tone: 'Preto com neon' },
  vendas: { for: 'Cursos, mentorias e infoprodutos', tone: 'Claro, direto ao ponto' },
  vendas2: { for: 'Lançamentos e produtos digitais', tone: 'Escuro e moderno' },
};

export function landingPage({ brand, trialDays, demos = [], templates = [], support = '' }) {
  const year = new Date().getFullYear();
  const tplName = (id) => (id === 'mural' ? 'Mural de casamento' : (templates.find((t) => t.id === id) || {}).name || 'Página');
  const demoOf = (id) => demos.find((d) => d.tpl === id);
  const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const segs = ['Cílios', 'Unhas', 'Cabelo', 'Sobrancelha', 'Barbearia', 'Estética', 'Maquiagem', 'Tatuagem', 'Lojas', 'Cursos online', 'Mentorias', 'Infoprodutos', 'Casamentos', 'Eventos'];
  const features = [
    [I.cal, 'Agenda que não deixa marcar em cima', 'Cada serviço com sua duração, horário de almoço e feriados. O cliente só vê os horários que estão livres de verdade.'],
    [I.chat, 'Aviso na hora, com som', 'Chegou agendamento? Você recebe no WhatsApp e no app do painel, com aviso grande que não deixa passar.'],
    [I.edit, 'Você mesma edita, pelo celular', 'Troque fotos, vídeos, preços e textos vendo a prévia ao vivo. Sem esperar ninguém.'],
    [I.chart, 'Números que mostram o resultado', 'Visitas, cliques no WhatsApp, serviços mais procurados e agendamentos por dia, mês a mês.'],
    [I.phone, 'App do painel no celular', 'Instale na tela inicial e acompanhe tudo como um aplicativo, no celular ou no computador.'],
    [I.link, 'Seu nome no endereço', `seunegocio.${brand}.com.br — pronto para a bio do Instagram, o WhatsApp e o QR Code.`],
  ];
  const sales = ['Botão direto para o pagamento (Cakto, Hotmart, Kiwify…)', 'Vagas, preço e oferta que se atualizam sozinhos no texto', 'Pixel da Meta e códigos de anúncio (UTM) seguindo até a compra'];
  const faqs = [
    ['Preciso saber mexer com site?', 'Não. Você escolhe um modelo e troca as fotos e os textos em formulários simples, vendo a página mudar ao vivo. Se você usa Instagram, você consegue.'],
    ['Quanto tempo leva para ficar pronta?', 'O cadastro leva uns 2 minutos e a página já nasce pronta, com textos de exemplo. Depois é só colocar as suas fotos e os seus serviços.'],
    ['Como os clientes agendam?', 'Tocam em "Agendar", escolhem o serviço, o dia e um dos horários livres. O pedido chega no seu painel e no seu WhatsApp, com a mensagem pronta.'],
    ['Posso trocar de modelo depois?', 'Pode. Seus textos, fotos e serviços continuam lá; muda só o visual.'],
    ['Posso ter mais de uma página?', 'Sim. No plano Completo você tem até 3 páginas com um único login, e troca de uma para outra com um toque.'],
    ['Funciona para vender curso ou produto?', 'Sim. Os modelos de Vendas têm oferta com vagas, depoimentos, garantia, perguntas e o botão que leva direto para o pagamento.'],
    ['Meus dados e os dos meus clientes ficam seguros?', 'Sim. Suas fotos, vídeos, textos e os dados dos seus clientes são só seus. Não vendemos nem compartilhamos com ninguém.'],
  ];
  const muralCta = support
    ? `<a class="btn btn-main btn-sm" href="https://wa.me/${e(support)}?text=${encodeURIComponent('Olá! Quero o Mural de casamento para o meu evento.')}" target="_blank" rel="noopener">Contratar</a>`
    : '';
  const tplCards = (copy) => templates.map((t) => {
    const d = demoOf(t.id), x = TPL_EXTRA[t.id] || {}, ti = copy ? ' tabindex="-1"' : '';
    return `<article class="lp-tpl"${copy ? ' aria-hidden="true"' : ''}>
<div class="lp-mini"><div class="lp-mini-phone"><span class="lp-mini-notch" aria-hidden="true"></span><img src="${e(t.thumb)}" alt="${copy ? '' : 'Modelo ' + e(t.name) + ' aberto no celular'}" loading="lazy"></div></div>
<div class="lp-tpl-body"><div class="lp-tpl-top"><h3>${e(t.name)}</h3>${x.tone ? `<span class="lp-tone">${e(x.tone)}</span>` : ''}</div>
<p class="lp-for">${e(x.for || (t.tags || []).join(', '))}</p>
<div class="lp-tpl-act"><a class="btn btn-main btn-sm" href="/cadastro?modelo=${e(t.id)}"${ti}>Usar este modelo</a>${d ? `<button type="button" class="btn btn-line btn-sm" data-show="${e(d.slug)}"${ti}>Ver ao vivo</button>` : ''}</div></div>
</article>`;
  }).join('');
  const mural = demoOf('mural');
  const muralCard = (copy) => `<article class="lp-tpl lp-tpl-mural"${copy ? ' aria-hidden="true"' : ''}>
<div class="lp-mini" aria-hidden="true"><div class="lp-mini-phone"><span class="lp-mini-notch"></span><div class="lp-mural-thumb"><span class="lp-mt-ring">C</span><small>Mural do casamento</small><b>Clarice</b><span class="lp-mt-msg">“Felicidades ao casal!” <i>— Tia Helena</i></span><span class="lp-mt-form"><i></i><i></i><em>Enviar mensagem</em></span></div></div></div>
<div class="lp-tpl-body"><div class="lp-tpl-top"><h3>Mural de casamento</h3><span class="lp-tone">Para eventos</span></div>
<p class="lp-for">Recados e fotos dos convidados no telão</p>
<div class="lp-tpl-act">${copy ? muralCta.replace('<a ', '<a tabindex="-1" ') : muralCta}${mural ? `<a class="btn btn-line btn-sm" href="${e(mural.url)}" target="_blank" rel="noopener"${copy ? ' tabindex="-1"' : ''}>Ver exemplo</a>` : ''}</div></div>
</article>`;
  const hero = demos.length ? `
<div class="lp-stage" id="vitrine" aria-roledescription="carrossel" aria-label="Páginas reais feitas no ${e(brand)}">
<div class="lp-glow" aria-hidden="true"></div>
<div class="lp-laptop"><div class="lp-lap-screen"><span class="lp-cam" aria-hidden="true"></span><div class="lp-vp" data-w="1366"></div></div><div class="lp-lap-base" aria-hidden="true"></div></div>
<div class="lp-phone"><div class="lp-ph-screen"><span class="lp-notch" aria-hidden="true"></span><div class="lp-vp" data-w="390"></div></div></div>
<a class="lp-live" href="${e(demos[0].url)}" target="_blank" rel="noopener"><span class="lp-dot-live" aria-hidden="true"></span><span class="lp-live-name">${e(demos[0].name)}</span><span class="lp-live-tpl">${e(tplName(demos[0].tpl))}</span>${arrow}</a>
</div>
<div class="lp-chips" role="tablist" aria-label="Escolha uma página de exemplo">${demos.map((d, i) => `<button type="button" role="tab" class="lp-chip${i ? '' : ' on'}" data-i="${i}" aria-selected="${i ? 'false' : 'true'}"><b>${e(d.name)}</b><small>${e(tplName(d.tpl))}</small><span class="lp-bar" aria-hidden="true"></span></button>`).join('')}</div>` : '';

  return shell(`${brand} · Sua página profissional para vender e agendar`, `
<header class="topbar"><div class="wrap topbar-in">${logo(brand)}
<nav class="topnav"><a href="#modelos" class="hide-sm">Modelos</a><a href="#recursos" class="hide-sm">Recursos</a><a href="#planos">Planos</a><a href="/entrar" class="btn btn-line btn-sm">Entrar</a></nav></div></header>
<main>
<section class="wrap lp-hero">
<div class="lp-copy">
<p class="kicker">Páginas profissionais para quem atende e vende</p>
<h1>Sua página pronta para <span class="hl">vender</span>, agendar e encantar.</h1>
<p class="lead">Escolha um modelo, troque fotos e textos pelo celular e coloque o link na bio. Seu cliente vê seus trabalhos, escolhe um horário livre e já chega decidido.</p>
<div class="row"><a href="/cadastro" class="btn btn-main btn-lg">Criar minha página grátis ${arrow}</a><a href="#modelos" class="btn btn-line btn-lg">Ver modelos</a></div>
<ul class="lp-trust"><li>${I.check} ${trialDays} dias grátis</li><li>${I.check} Sem cartão de crédito</li><li>${I.check} Pronta em minutos</li></ul>
</div>
<div class="lp-show">${hero}</div>
</section>

<div class="lp-marquee" aria-label="Para quem é"><div class="lp-mq-track">${[...segs, ...segs].map((x, i) => `<span${i >= segs.length ? ' aria-hidden="true"' : ''}>${e(x)}</span>`).join('')}</div></div>

<section class="wrap sec lp-steps">
<div class="sec-head"><h2 class="h2">No ar em 3 passos</h2></div>
<ol class="lp-steps-list">
<li><span class="lp-n">1</span><h3>Escolha o modelo</h3><p class="muted">Cada um feito para um tipo de negócio, já com textos de exemplo.</p></li>
<li><span class="lp-n">2</span><h3>Deixe com a sua cara</h3><p class="muted">Suas fotos, vídeos, serviços, preços e horários, pelo celular, vendo a prévia ao vivo.</p></li>
<li><span class="lp-n">3</span><h3>Compartilhe e receba</h3><p class="muted">Link na bio, no WhatsApp e no QR Code. Os pedidos chegam no seu painel e no seu WhatsApp.</p></li>
</ol>
</section>

<section id="modelos" class="sec lp-models"><div class="wrap">
<div class="sec-head"><div><h2 class="h2">Modelos para cada negócio</h2><p class="muted" style="margin:8px 0 0">Todos com fotos em carrossel, vídeos, botão de WhatsApp e lindos no celular.</p></div><a href="/cadastro" class="btn btn-main btn-sm">Começar grátis</a></div>
</div>
<div class="lp-tpl-mq" role="region" aria-label="Modelos de página (passa sozinho; passe o mouse ou toque para parar)"><div class="lp-tpl-track">${tplCards(false)}${muralCard(false)}${tplCards(true)}${muralCard(true)}</div></div>
</section>

<section class="wrap sec">
<div class="lp-vs">
<div class="lp-vs-col lp-vs-bad"><h3>Só com Instagram e WhatsApp</h3><ul>
<li>Cliente pergunta preço no direct e some</li><li>Seus melhores trabalhos se perdem no feed</li><li>Agenda no caderno, horário marcado em dobro</li><li>Você não sabe quantas pessoas viram e não chamaram</li></ul></div>
<div class="lp-vs-col lp-vs-good"><h3>Com o ${e(brand)}</h3><ul>
<li>${I.check} Serviços e preços à vista, sem precisar perguntar</li><li>${I.check} Portfólio organizado em carrosséis e vídeos</li><li>${I.check} Cliente escolhe só entre horários livres</li><li>${I.check} Visitas e cliques medidos todo dia</li></ul>
<a href="/cadastro" class="btn btn-lime btn-lg">Quero a minha página ${arrow}</a></div>
</div>
</section>

<section id="recursos" class="wrap sec">
<div class="sec-head"><h2 class="h2">Feito para trazer cliente</h2><a href="/cadastro" class="btn btn-main btn-sm">Começar grátis</a></div>
<div class="grid3">${features.map(([ic, t, d]) => `<div class="feat-wrap"><div class="feat"><span class="feat-ic">${ic}</span><h3>${e(t)}</h3><p>${e(d)}</p></div><a class="corner" href="/cadastro" aria-label="Começar grátis: ${e(t)}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg></a></div>`).join('')}</div>
</section>

<section class="wrap sec">
<div class="lp-dark">
<div class="lp-dark-copy">
<p class="lp-eyebrow">Você acompanha tudo</p>
<h2 class="h2">Agendamento novo? Você fica sabendo na hora.</h2>
<p>O app do painel avisa com som e um alerta grande. O pedido também chega no seu WhatsApp, com nome, serviço, dia e horário.</p>
<ul class="lp-dark-list"><li>${I.check} Avisos no celular e no computador</li><li>${I.check} Visitas e cliques no WhatsApp, mês a mês</li><li>${I.check} Até 3 negócios num só login</li></ul>
</div>
<div class="lp-notif-wrap" aria-hidden="true">
<div class="lp-notif"><span class="lp-ni">S</span><div><b>Novo agendamento</b><span>Maria · Volume Russo</span><small>Sexta, 14:00</small></div><em>agora</em></div>
<div class="lp-notif lp-n2"><span class="lp-ni">S</span><div><b>Novo agendamento</b><span>Ana · Manutenção</span><small>Sábado, 09:00</small></div><em>2 min</em></div>
<div class="lp-stats"><div><b>1.284</b><small>visitas no mês</small></div><div><b>312</b><small>cliques no WhatsApp</small></div></div>
<p class="lp-ex">Exemplo ilustrativo</p>
</div>
</div>
</section>

<section class="wrap sec">
<div class="lp-sales">
<div><p class="lp-eyebrow" style="color:#111">Vende curso ou produto?</p><h2 class="h2">Página de vendas que leva direto ao pagamento</h2></div>
<ul class="incl">${sales.map((x) => `<li>${I.check} ${e(x)}</li>`).join('')}</ul>
<div class="row">${demoOf('vendas2') ? `<button type="button" class="btn btn-line btn-lg" data-show="${e(demoOf('vendas2').slug)}">Ver exemplo</button>` : ''}<a href="/cadastro?modelo=vendas2" class="btn btn-main btn-lg">Criar minha página de vendas</a></div>
</div>
</section>

<section id="planos" class="wrap sec">
<div class="sec-head"><h2 class="h2">Planos</h2><span class="muted">${trialDays} dias grátis em qualquer plano · sem cartão</span></div>
<div class="plans">
<div class="plan"><span class="plan-tag">Essencial</span><p class="plan-price"><small>R$</small>39,90<small>/mês</small></p><p class="muted">Para quem tem um negócio.</p><ul class="incl">${['1 página, com qualquer modelo', 'Agendamentos ilimitados', 'Avisos no app e no WhatsApp', 'Painel com métricas', 'Endereço com o seu nome'].map((x) => `<li>${I.check} ${e(x)}</li>`).join('')}</ul><a href="/cadastro" class="btn btn-line btn-lg">Começar grátis</a></div>
<div class="plan hot"><span class="plan-tag">Completo · mais escolhido</span><p class="plan-price"><small>R$</small>59,90<small>/mês</small></p><p class="muted">Para quem tem mais de um negócio.</p><ul class="incl">${['Até 3 páginas', 'Tudo do Essencial', 'Métricas de todas as páginas juntas', 'Troca de página com um toque'].map((x) => `<li>${I.check} ${e(x)}</li>`).join('')}</ul><a href="/cadastro" class="btn btn-main btn-lg">Começar grátis</a></div>
</div>
</section>

<section class="wrap sec faq">
<h2 class="h2" style="margin-bottom:18px">Perguntas frequentes</h2>
${faqs.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('\n')}
</section>

<section class="wrap sec">
<div class="lp-final">
<h2 class="h2">Seu próximo cliente está a um link de distância.</h2>
<p>Crie sua página agora e teste por ${trialDays} dias, sem cartão.</p>
<a href="/cadastro" class="btn btn-lime btn-lg">Criar minha página grátis ${arrow}</a>
</div>
</section>
</main>
<div class="lp-sticky" aria-hidden="true"><a href="/cadastro" class="btn btn-main btn-block" tabindex="-1">Criar minha página grátis</a></div>
<footer class="foot"><div class="wrap foot-in">
<div class="foot-l">${logo(brand)}<p class="muted small" style="margin:8px 0 0;max-width:460px">Seus dados, fotos e vídeos são protegidos e pertencem a você. Não vendemos nem compartilhamos as informações dos nossos clientes.</p></div>
<div class="foot-r"><span class="muted small">© ${year} ${e(brand)}. Todos os direitos reservados.</span><a href="/admin" class="master-link">Área master</a></div>
</div></footer>
<script>window.__DEMOS=${JSON.stringify(demos.map((d) => ({ name: d.name, tpl: tplName(d.tpl), embed: d.embed, url: d.url, slug: d.slug }))).replace(/</g, '\\u003c')}</script>
<script src="/static/landing.js?v=2" defer></script>`,
  { desc: 'Crie sua página profissional com agendamento, carrosséis de fotos, página de vendas e métricas. Escolha um modelo e comece grátis.', headExtra: '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap&text=Clarice"><link rel="stylesheet" href="/static/landing.css?v=6">' });
}

export function signupPage({ brand, segments, trialDays, root, templates = [] }) {
  const suffix = root ? `.${root}` : '';
  const year = new Date().getFullYear();
  return shell(`Criar conta · ${brand}`, `
<main class="auth">
<div class="auth-card">
${logo(brand)}
<div class="steps-head">
<p class="step-count" id="stepCount" aria-live="polite">Etapa 1 de 5</p>
<div class="step-bar" aria-hidden="true"><span id="stepBar" style="width:20%"></span></div>
</div>
<form id="signup" class="form" novalidate>

<fieldset class="step" data-step="1">
<legend><h1>Sobre o seu negócio</h1><p class="muted">${trialDays} dias grátis, com tudo liberado.</p></legend>
<label>Nome do negócio<input name="business_name" required maxlength="80" autocomplete="organization" placeholder="Ex.: Studio Vitória Lash"></label>
<label>Segmento<select name="segment">${segments.map((s) => `<option>${e(s)}</option>`).join('')}</select></label>
<label>Cidade <span class="opt">(opcional)</span><input name="city" maxlength="60" autocomplete="address-level2" placeholder="Ex.: Campo Grande · MS"></label>
</fieldset>

<fieldset class="step" data-step="2" hidden>
<legend><h1>Escolha o modelo</h1><p class="muted">Você pode trocar quando quiser, sem perder nada.</p></legend>
<div class="models">${templates.map((t, i) => `<label class="model"><input type="radio" name="template" value="${e(t.id)}"${i === 0 ? ' checked' : ''}><span class="model-card"><span class="model-img"><img src="${e(t.thumb)}" alt="" loading="lazy"></span><span class="model-txt"><b>${e(t.name)}</b><small>${e(t.desc)}</small></span><span class="model-ok" aria-hidden="true">${I.check}</span></span></label>`).join('')}</div>
<script>(function(){var m=new URLSearchParams(location.search).get('modelo');var r=m&&document.querySelector('input[name=template][value="'+m.replace(/[^a-z0-9]/g,'')+'"]');if(r)r.checked=true;})();</script>
</fieldset>

<fieldset class="step" data-step="3" hidden>
<legend><h1>O link da sua página</h1><p class="muted">É o endereço que você vai colocar na bio do Instagram.</p></legend>
<label>Link da sua página
<span class="slug-field"><input name="slug" required maxlength="30" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore placeholder="seunegocio"><span class="slug-suffix">${e(suffix || ' (link)')}</span></span>
<small id="slugMsg" class="hint" aria-live="polite">Só letras, números e hífen.</small></label>
<div class="url-card"><span class="muted small">Sua página vai ficar assim:</span><b id="slugPreview" data-root="${e(root)}">${root ? 'seunegocio.' + e(root) : 'seunegocio'}</b></div>
</fieldset>

<fieldset class="step" data-step="4" hidden>
<legend><h1>Seus dados</h1><p class="muted">Para os agendamentos chegarem até você.</p></legend>
<label>Seu nome<input name="owner_name" required maxlength="80" autocomplete="name"></label>
<label>WhatsApp<input name="whatsapp" required inputmode="tel" autocomplete="tel" placeholder="(67) 99999-9999"></label>
<label>E-mail<input name="email" type="email" required autocomplete="email"></label>
</fieldset>

<fieldset class="step" data-step="5" hidden>
<legend><h1>Crie sua senha</h1><p class="muted">Para entrar no painel com seu telefone ou e-mail.</p></legend>
<label>Senha<input name="password" type="password" required minlength="4" maxlength="8" autocomplete="new-password" aria-describedby="pwHint">
<span class="pw-meter" aria-hidden="true"><span id="pwBar"></span></span>
<small class="hint" id="pwHint" aria-live="polite">De 4 a 8 caracteres.</small></label>
<label>Repita a senha<input name="password2" type="password" required minlength="4" maxlength="8" autocomplete="new-password"></label>
</fieldset>

<p class="err" role="alert"></p>
<div class="step-nav">
<button class="btn btn-line btn-lg" type="button" id="stepBack" hidden>Voltar</button>
<button class="btn btn-main btn-lg" type="submit" id="stepNext">Continuar</button>
</div>
<p class="muted center small">Já tem conta? <a href="/entrar">Entrar</a></p>
</form>
</div>
<p class="auth-foot">© ${year} ${e(brand)}. Todos os direitos reservados.</p>
</main>`, { scripts: '<script src="/static/auth.js" defer></script>' });
}

export function loginPage({ brand }) {
  return shell(`Entrar · ${brand}`, `
<main class="auth">
<div class="auth-card">
${logo(brand)}
<h1>Entrar</h1>
<form id="login" class="form" novalidate>
<label>Telefone, e-mail ou usuário<input name="login" required autocapitalize="off" autocomplete="username" placeholder="Ex.: (67) 99999-9999"></label>
<label>Senha<input name="password" type="password" required autocomplete="current-password"></label>
<p class="err" role="alert"></p>
<button class="btn btn-main btn-block btn-lg" type="submit">Entrar</button>
<p class="muted center small">Ainda não tem conta? <a href="/cadastro">Começar grátis</a></p>
</form>
</div>
<p class="auth-foot">© ${new Date().getFullYear()} ${e(brand)}. Todos os direitos reservados.</p>
</main>`, { scripts: '<script src="/static/auth.js" defer></script>' });
}

export function appShell({ brand, kind }) {
  const isAdmin = kind === 'admin';
  const pwa = isAdmin ? '' : `<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icons/icon-180.png?v=3"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="${e(brand)}"><meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="mobile-web-app-capable" content="yes">`;
  return shell(`${isAdmin ? 'Admin' : 'Painel'} · ${brand}`, `<div id="app" data-brand="${e(brand)}"><p class="loading">Carregando…</p></div>`,
    { viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover', headExtra: `${pwa}<link rel="stylesheet" href="/static/panel.css">`, scripts: `<script src="/static/${isAdmin ? 'admin' : 'panel'}.js" defer></script>` });
}
