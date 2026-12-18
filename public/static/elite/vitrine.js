/* Vitrine Membros Elite: o endereço da área de membros vem de window.ELITE_BASE (config da página). Veio pronta de outra ferramenta. */
const ELITE_BASE = String(window.ELITE_BASE || '');
/* ELITE Academy — cursos de exemplo (usados até o Master salvar o conteúdo no banco).
   Compartilhado pela área de membros (index.html) e pela vitrine (vitrine.html). */
const initialCourses = [
 {id:'minhas-metas',showInStore:false,name:'Minhas Metas',desc:'Defina suas metas diárias, registre o que fez e acompanhe sua constância.',tag:'ÁREA ABERTA',code:'MM',color:'green',locked:false,learn:[],modules:[{name:'Módulo 01 — Comece aqui',lessons:[]}]},
 {id:'mentoria-afiliado',coverUrl:'assets/covers/mentoria-do-afiliado.webp',name:'Mentoria do Afiliado',desc:'Mentoria para quem quer vender como afiliado com estratégia e consistência.',tag:'MENTORIA',code:'MA',color:'green',locked:false,learn:[],modules:[{name:'Módulo 01 — Comece aqui',lessons:[]}]},
 {id:'metodo-lp',coverUrl:'assets/covers/metodo-lp.webp',price:'197,00',featured:true,name:'Método LP',desc:'Aprenda a estruturar sua presença digital e transformar atenção em oportunidades.',color:'green',tag:'MÉTODO EXCLUSIVO',code:'LP',locked:false,
  learn:['Estruturar sua presença digital do zero','Criar uma oferta clara e atraente','Produzir conteúdo que gera conexão','Executar um plano de ação de 7 dias'],
  modules:[
  {name:'Módulo 01 — Fundamentos',lessons:[
   {title:'Boas-vindas ao Método LP',type:'video',min:8,url:'https://www.youtube.com/watch?v=ysz5S6PUM-U',body:'Uma visão geral da jornada, dos objetivos e de como aproveitar melhor o treinamento.'},
   {title:'Mentalidade e preparação',type:'text',min:6,body:'Antes de executar, defina seu objetivo, conheça seu público e organize uma rotina simples de aplicação. Anote suas metas e acompanhe sua evolução.'},
   {title:'Checklist de início rápido',type:'pdf',min:5,url:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',body:'Material demonstrativo para organizar os primeiros passos.'}
  ]},
  {name:'Módulo 02 — Estratégia',lessons:[
   {title:'Construindo uma oferta clara',type:'video',min:14,url:'https://www.youtube.com/watch?v=jfKfPfyJRdk',body:'Aprenda a apresentar valor de forma simples e objetiva.'},
   {title:'Conteúdo que gera conexão',type:'text',min:7,body:'Crie conteúdos que respondam dúvidas reais, demonstrem benefícios e conduzam o público para o próximo passo.'}
  ]},
  {name:'Módulo 03 — Aplicação prática',lessons:[
   {title:'Plano de ação de 7 dias',type:'text',min:10,body:'Dia 1: planejar.\nDias 2 e 3: produzir.\nDias 4 e 5: publicar e conversar.\nDias 6 e 7: analisar e ajustar.'}
  ]}
 ]},
 {id:'digital-scale',coverUrl:'assets/covers/digital-scale-pro.webp',price:'147,00',name:'Digital Scale Pro',desc:'Processos e estratégias para organizar e escalar negócios no digital.',color:'purple',tag:'ESCALA & PERFORMANCE',code:'DS',locked:false,
  learn:['Mapear os pilares da sua operação','Organizar processos e responsáveis','Acompanhar os indicadores que importam'],
  modules:[
  {name:'Módulo 01 — Estrutura',lessons:[{title:'O mapa da escala digital',type:'video',min:12,url:'https://www.youtube.com/watch?v=ysz5S6PUM-U',body:'Conheça os pilares de uma operação digital organizada.'},{title:'Organização de processos',type:'text',min:6,body:'Documente tarefas recorrentes, defina responsáveis e acompanhe indicadores simples.'}]},
  {name:'Módulo 02 — Crescimento',lessons:[{title:'Indicadores essenciais',type:'text',min:8,body:'Acompanhe aquisição, conversão, retenção e satisfação para decidir com clareza.'}]}
 ]},
 {id:'design-magnetico',coverUrl:'assets/covers/design-magnetico.webp',price:'97,00',name:'Design Magnético',desc:'Design, identidade visual e criativos que valorizam sua marca.',color:'blue',tag:'CRIATIVIDADE & MARCA',code:'DM',locked:false,
  learn:['Princípios de hierarquia e contraste','Montar um guia de identidade simples','Criar criativos para redes sociais'],
  modules:[
  {name:'Módulo 01 — Direção visual',lessons:[{title:'Princípios de um visual forte',type:'video',min:11,url:'https://www.youtube.com/watch?v=ysz5S6PUM-U',body:'Explore hierarquia, contraste, consistência e clareza visual.'},{title:'Guia de identidade',type:'pdf',min:4,url:'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',body:'Guia demonstrativo de identidade visual.'}]},
  {name:'Módulo 02 — Criativos',lessons:[{title:'Composição para redes sociais',type:'text',min:7,body:'Comece por uma mensagem principal, use poucos elementos e mantenha contraste suficiente para leitura.'}]}
 ]},
 {id:'trafego-elite',coverUrl:'assets/covers/trafego-elite.webp',price:'247,00',name:'Tráfego Elite',desc:'Fundamentos de campanhas, públicos e análise de resultados.',color:'orange',tag:'ACESSO PREMIUM',code:'TE',locked:true,
  learn:['Estruturar campanhas do zero','Definir e testar públicos','Ler os números e otimizar resultados'],modules:[]},
 {id:'copy-pro',coverUrl:'assets/covers/copywriting-pro.webp',price:'127,00',name:'Copywriting Pro',desc:'Escrita persuasiva, ofertas e comunicação que conecta.',color:'purple',tag:'ACESSO PREMIUM',code:'CP',locked:true,
  learn:['Escrever títulos que prendem a atenção','Estruturar páginas e mensagens de venda','Adaptar a comunicação a cada canal'],modules:[]},
 {id:'automacao',coverUrl:'assets/covers/automacao-inteligente.webp',price:'97,00',name:'Automação Inteligente',desc:'Ganhe tempo com fluxos e processos digitais.',color:'green',tag:'ACESSO PREMIUM',code:'AI',locked:true,
  learn:['Identificar tarefas que podem ser automatizadas','Montar fluxos simples de atendimento','Integrar ferramentas do dia a dia'],modules:[]}
];

/* Mentor (aparece nas boas-vindas, nas páginas dos cursos e na vitrine).
   Com o banco conectado, os dados vêm do Master (Perfil, salvo em /api/site);
   este objeto vale só para o modo demonstração. */
let SITE = {storeUrl: ''};
let MENTOR = {
  name: 'Erick Arruda',
  role: 'Afiliado no Mercado Livre e na Shopee',
  photo: 'assets/mentor/erick-quadrado.jpg',
  portrait: 'assets/mentor/erick-retrato.jpg',
  instagram: 'https://www.instagram.com/erick_arruda_swd/',
  handle: '@erick_arruda_swd',
  welcome: 'Seja bem-vindo à ELITE! Eu sou o Erick. Comecei como afiliado do zero e aqui vou te mostrar o caminho que eu percorri, sem os erros que eu cometi. Comece pelos 3 passos abaixo.',
  short: 'Comecei do zero como afiliado e ensino o caminho que percorri, sem os erros que cometi.',
  bio: 'Sou afiliado no Mercado Livre e na Shopee desde setembro de 2026. Comecei do absoluto zero e aqui ensino o caminho que eu percorri, sem os erros que eu cometi: do cadastro de afiliado à divulgação que traz resultado.',
  topics: ['Cadastro de afiliado', 'Links rastreados', 'Conteúdo com IA', 'Divulgação orgânica', 'Grupos de WhatsApp', 'Vitrine própria']
};

/* Área nova (banco vazio): começa só com Minhas Metas e um curso em branco */
function starterCourses(){
  const metas = initialCourses.find(c => c.id === 'minhas-metas');
  return [JSON.parse(JSON.stringify(metas)), {id: 'meu-primeiro-curso', name: 'Meu primeiro curso', desc: 'Edite este curso na Área Master: nome, capa, módulos e aulas.', tag: 'NOVO TREINAMENTO', code: 'MC', color: 'green', locked: false, learn: [], modules: [{name: 'Módulo 01 — Comece aqui', lessons: []}]}];
}



/* ==================================================================
   Membros Elite — vitrine pública (cursos à venda)
   Lê /api/vitrine (banco). Sem banco: usa o conteúdo deste navegador
   ou os cursos de exemplo (data.js).
   ================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let products = [];
// em outro domínio, o arquivo define ELITE_BASE = endereço do Membros Elite
const BASE = (typeof ELITE_BASE !== 'undefined' ? ELITE_BASE : '').replace(/\/$/, '');
const abs = u => !BASE || !u ? u : /^assets\//.test(u) ? `${BASE}/${u}` : /^\/api\/media\//.test(u) ? BASE + u : u;
let tagFilter = 'all';

function esc(s = ''){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function ic(name, cls = ''){ return `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`; }
function plural(n, one, many){ return `${n} ${n === 1 ? one : many}`; }
function cap(t = ''){ const s = String(t).toLocaleLowerCase('pt-BR'); return s.charAt(0).toLocaleUpperCase('pt-BR') + s.slice(1); }
function fmtMin(m){ m = Math.round(m || 0); if(!m) return ''; if(m < 60) return `${m} min`; const h = Math.floor(m / 60), r = m % 60; return r ? `${h}h ${String(r).padStart(2, '0')}min` : `${h}h`; }
function safeUrl(u){ u = String(u || '').trim(); if(!/^(https?:\/\/|assets\/|\/api\/media\/[a-f0-9]{24}\.(webp|jpg|png)$)/i.test(u)) return ''; return u.replace(/["'()\\\s<>]/g, encodeURIComponent); }
function embedUrl(url){
  const u = safeUrl(url); if(!u) return '';
  const yt = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([\w-]{6,})/);
  if(yt) return 'https://www.youtube-nocookie.com/embed/' + yt[1] + '?rel=0&modestbranding=1&playsinline=1';
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return vm ? 'https://player.vimeo.com/video/' + vm[1] : '';
}
// mesma capa padrão da área de membros (preto + verde, 16:9)
function art(c, mode = 'full'){
  const u = mode === 'plain' ? '' : safeUrl(abs(c.coverUrl));
  if(u) return `<div class="art art-img" style="background-image:url('${u}')"></div>`;
  const bg = '<div class="cv"></div>';
  if(mode === 'plain') return `<div class="art">${bg}</div>`;
  return `<div class="art">${bg}<div class="cv-txt"><span class="cv-label">ELITE ORIGINAL</span><span class="cv-name">${esc(c.name)}</span><span class="cv-line"></span></div></div>`;
}
function price(c){
  if(!c.price) return null;
  const [r, cts = '00'] = String(c.price).replace(/[^\d,]/g, '').split(',');
  return {r, c: cts.padEnd(2, '0').slice(0, 2)};
}
function priceHTML(c, cls = ''){
  const p = price(c);
  return p ? `<span class="p-price ${cls}"><small>R$</small>${esc(p.r)}<small>,${esc(p.c)}</small></span>` : `<span class="p-price p-soon ${cls}">Valor em breve</span>`;
}
// mesmo resumo que a API devolve
function summary(courses){
  return courses.filter(c => c.showInStore !== false).map(c => ({
    id: c.id, name: c.name, desc: c.desc || '', tag: c.tag || '', color: c.color || 'green', code: c.code || '',
    coverUrl: c.coverUrl || '', price: c.price || '', checkoutUrl: c.checkoutUrl || '', trailerUrl: c.trailerUrl || '',
    learn: c.learn || [], featured: !!c.featured,
    modules: (c.modules || []).map(m => ({name: m.name, lessons: (m.lessons || []).length, min: (m.lessons || []).reduce((a, l) => a + (+l.min || 0), 0)}))
  }));
}
function totals(c){ return {lessons: c.modules.reduce((a, m) => a + m.lessons, 0), min: c.modules.reduce((a, m) => a + m.min, 0)}; }
function buyButton(c, cls = ''){
  const u = safeUrl(c.checkoutUrl);
  return u ? `<a class="btn btn-primary ${cls}" href="${esc(u)}" target="_blank" rel="noopener">Comprar agora ${ic('arrow-right')}</a>`
    : `<span class="btn btn-ghost ${cls} is-disabled" aria-disabled="true">${ic('clock')} Vendas em breve</span>`;
}

/* ---------------- dados ---------------- */
async function loadProducts(){
  try {
    const opt = {credentials: BASE ? 'omit' : 'same-origin'};
    const [r, rs] = await Promise.all([fetch(BASE + '/api/vitrine', opt), fetch(BASE + '/api/site', opt).catch(() => null)]);
    if(r.ok && (r.headers.get('content-type') || '').includes('json')){
      const d = await r.json();
      // perfil do mentor vem do Master (sem perfil salvo, a seção do mentor não aparece)
      // sem perfil salvo na área de membros, não mostra mentor (nunca o mentor de exemplo do arquivo)
      try { MENTOR = rs && rs.ok ? (await rs.json()).site?.mentor || null : null; } catch(e) { MENTOR = null; }
      return d.courses || [];
    }
  } catch(e) {}
  // vitrine hospedada em outro domínio: sem resposta do servidor, não mostra cursos nem mentor de exemplo
  if(BASE){ MENTOR = null; return []; }
  let local = null; if(!BASE) try { local = JSON.parse(localStorage.getItem('eliteAcademyDemoV1'))?.courses; } catch(e) {}
  return summary(Array.isArray(local) && local.length ? local : initialCourses);
}

/* ---------------- página ---------------- */
function card(c){
  const t = totals(c);
  return `<button class="p-card" data-product="${esc(c.id)}" aria-label="Ver detalhes de ${esc(c.name)}">
    <div class="p-art">${art(c)}<span class="chip chip-glass p-tag">${esc(cap(c.tag || 'Treinamento'))}</span></div>
    <div class="p-body">
      <h3 class="display">${esc(c.name)}</h3>
      <p>${esc(c.desc)}</p>
      <div class="p-meta">${c.modules.length ? `<span>${ic('layers')} ${plural(c.modules.length, 'módulo', 'módulos')}</span>` : ''}${t.lessons ? `<span>${ic('courses')} ${plural(t.lessons, 'aula', 'aulas')}</span>` : ''}${t.min ? `<span>${ic('clock')} ${fmtMin(t.min)}</span>` : ''}${!c.modules.length ? `<span>${ic('star')} Lançamento</span>` : ''}</div>
      <div class="p-foot">${priceHTML(c)}<span class="p-cta">Ver detalhes ${ic('arrow-right')}</span></div>
    </div>
  </button>`;
}
function render(){
  const feat = products.find(p => p.featured) || products.find(p => safeUrl(p.checkoutUrl)) || products[0];
  const tags = [...new Set(products.map(p => cap(p.tag || 'Treinamento')))];
  const list = products.filter(p => tagFilter === 'all' || cap(p.tag || 'Treinamento') === tagFilter);
  const ft = feat ? totals(feat) : null;
  $('#store').innerHTML = `
    <section class="store-hero">
      <div class="store-hero-copy">
        <span class="kicker">Membros Elite</span>
        <h1 class="display">Treinamentos para quem <em>vai além.</em></h1>
        <p>Aulas em vídeo, materiais de apoio e certificado. Escolha o seu treinamento, estude no seu ritmo e acompanhe sua evolução na área de membros.</p>
        <div class="store-hero-actions"><a class="btn btn-primary btn-lg" href="#catalogo">Ver todos os cursos ${ic('arrow-right')}</a><a class="btn btn-ghost btn-lg" href="${BASE}/">Já sou aluno</a></div>
      </div>
      ${feat ? `<button class="feat" data-product="${esc(feat.id)}" aria-label="Destaque: ${esc(feat.name)}">
        <div class="feat-art">${art(feat)}<span class="chip chip-accent feat-badge">${ic('star')} Destaque</span></div>
        <div class="feat-info">
          <span class="kicker">${esc(cap(feat.tag || 'Treinamento'))}</span>
          <h2>${esc(feat.name)}</h2>
          <p>${esc(feat.desc)}</p>
          <div class="feat-foot">${priceHTML(feat, 'lg')}<span class="btn btn-primary">Conhecer ${ic('arrow-right')}</span></div>
        </div>
      </button>` : ''}
    </section>
    <section class="perks">
      <div>${ic('play')}<b>Aulas em vídeo</b><span>Assista no seu ritmo</span></div>
      <div>${ic('download')}<b>App no celular</b><span>Instale e acesse em um toque</span></div>
      <div>${ic('file')}<b>Materiais de apoio</b><span>Arquivos e links em cada aula</span></div>
      <div>${ic('award')}<b>Certificado</b><span>Ao concluir o curso</span></div>
    </section>
    <section class="sec" id="catalogo">
      <div class="sec-head"><div><h2>Todos os cursos</h2><p>${plural(products.length, 'treinamento disponível', 'treinamentos disponíveis')}</p></div></div>
      ${tags.length > 1 ? `<div class="filters store-filters">${['all', ...tags].map(t => `<button class="filter${tagFilter === t ? ' active' : ''}" data-tag="${esc(t)}">${t === 'all' ? 'Todos' : esc(t)}</button>`).join('')}</div>` : ''}
      <div class="p-grid">${list.map(card).join('') || '<div class="empty">Nenhum curso nesta categoria.</div>'}</div>
    </section>
    ${MENTOR ? `<section class="sec store-mentor">
      ${safeUrl(abs(MENTOR.portrait)) ? `<div class="sm-photo"><img src="${safeUrl(abs(MENTOR.portrait))}" alt="${esc(MENTOR.name)}" loading="lazy"></div>` : ''}
      <div class="sm-info">
        <span class="kicker">Quem vai te ensinar</span>
        <h2 class="display">${esc(MENTOR.name)}</h2>
        <p class="sm-role">${esc(MENTOR.role)}</p>
        <p class="sm-bio">${esc(MENTOR.bio)}</p>
        <div class="sm-topics">${(MENTOR.topics || []).map(t => `<span class="chip">${ic('check')} ${esc(t)}</span>`).join('')}</div>
        <div class="sm-actions"><a class="btn btn-primary btn-lg" href="#catalogo">Ver os cursos ${ic('arrow-right')}</a>${MENTOR.instagram ? `<a class="btn btn-ghost btn-lg insta-btn" href="${esc(MENTOR.instagram)}" target="_blank" rel="noopener">${ic('instagram')} ${esc(MENTOR.handle || 'Instagram')}</a>` : ''}</div>
      </div>
    </section>` : ''}
    <section class="store-cta">
      <div><h2 class="display">Já é aluno?</h2><p>Entre na área de membros para continuar de onde parou.</p></div>
      <a class="btn btn-primary btn-lg" href="${BASE}/">Entrar na área de membros ${ic('arrow-right')}</a>
    </section>`;
}

/* ---------------- detalhes do produto ---------------- */
function openProduct(id, push = true){
  const c = products.find(p => p.id === id); if(!c) return;
  const t = totals(c), emb = embedUrl(c.trailerUrl);
  $('#productBody').innerHTML = `
    <div class="pm-cover">${art(c)}</div>
    <div class="pm-hero"><div class="pm-hero-info"><span class="kicker">${esc(cap(c.tag || 'Treinamento'))}</span><h2 class="display" id="pmTitle">${esc(c.name)}</h2><p>${esc(c.desc)}</p></div></div>
    <div class="pm-grid">
      <div class="pm-main">
        ${emb ? `<div class="trailer"><iframe src="${esc(emb)}" title="Trailer de ${esc(c.name)}" allow="fullscreen; picture-in-picture; encrypted-media" allowfullscreen loading="lazy"></iframe></div>` : ''}
        ${c.learn.length ? `<h3 class="pm-h">O que você vai aprender</h3><ul class="learn">${c.learn.map(x => `<li>${ic('check')}<span>${esc(x)}</span></li>`).join('')}</ul>` : ''}
        ${c.modules.length ? `<h3 class="pm-h">Conteúdo do curso</h3><div class="locked-mods">${c.modules.map((m, i) => `<div><b>${String(i + 1).padStart(2, '0')}</b>${esc(m.name)}<span class="muted" style="margin-left:auto">${plural(m.lessons, 'aula', 'aulas')}${m.min ? ' · ' + fmtMin(m.min) : ''}</span></div>`).join('')}</div>` : `<h3 class="pm-h">Conteúdo do curso</h3><p class="muted">Os módulos deste lançamento serão apresentados em breve.</p>`}
      </div>
      <aside class="buy-card pm-buy">
        <span class="kicker">Acesso completo</span>
        ${priceHTML(c, 'xl')}
        <ul class="buy-list">
          ${t.lessons ? `<li>${ic('check')} ${plural(t.lessons, 'aula', 'aulas')}${t.min ? ' · ' + fmtMin(t.min) + ' de conteúdo' : ''}</li>` : ''}
          <li>${ic('check')} Assista no celular ou no computador</li>
          <li>${ic('check')} Materiais de apoio nas aulas</li>
          <li>${ic('check')} Certificado ao concluir</li>
        </ul>
        ${buyButton(c, 'btn-lg full')}
        <p class="legal-note">Pagamento seguro na plataforma de checkout. Ao comprar, você concorda com os <a href="${BASE}/termos" target="_blank" rel="noopener">Termos de uso</a> e a <a href="${BASE}/privacidade" target="_blank" rel="noopener">Política de privacidade</a>. Garantia de 7 dias.</p>
        <button class="btn btn-ghost full pm-share" data-share="${esc(c.id)}">${ic('copy')} Copiar link deste curso</button>
      </aside>
    </div>
    <div class="pm-sticky">${priceHTML(c)}${buyButton(c)}</div>`;
  $('#productModal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  if(push && location.hash !== '#p/' + id) history.pushState({p: id}, '', '#p/' + encodeURIComponent(id));
  $('#productModal .modal').scrollTop = 0;
}
function closeProduct(fromUser = true){
  if($('#productModal').classList.contains('hidden')) return;
  $('#productModal').classList.add('hidden'); $('#productBody').innerHTML = '';
  document.body.style.overflow = '';
  if(fromUser && location.hash.startsWith('#p/')){ if(history.state?.p) history.back(); else history.replaceState(null, '', location.pathname + location.search); }
}
function fromHash(){
  const m = location.hash.match(/^#p\/(.+)$/);
  if(m) openProduct(decodeURIComponent(m[1]), false); else closeProduct(false);
}
function toast(msg){
  let el = $('#toast'); if(!el){ el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2400);
}

document.addEventListener('click', e => {
  const t = e.target.closest('button, a'); if(!t) return;
  if(t.dataset.product){ openProduct(t.dataset.product); return; }
  if(t.dataset.tag){ tagFilter = t.dataset.tag; render(); $('#catalogo').scrollIntoView({block: 'start'}); return; }
  if(t.hasAttribute('data-close-product')){ closeProduct(); return; }
  if(t.dataset.share){
    const url = location.origin + location.pathname + '#p/' + encodeURIComponent(t.dataset.share);
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Link copiado!')).catch(() => toast(url));
  }
});
$('#productModal').addEventListener('click', e => { if(e.target.id === 'productModal') closeProduct(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape') closeProduct(); });
window.addEventListener('popstate', fromHash);
window.addEventListener('hashchange', fromHash);

(async () => {
  products = await loadProducts();
  render();
  fromHash();
})();
