// Demonstração personalizada: o Erick digita o nome do negócio de um possível cliente e o sistema
// mostra uma página modelo (de uma das páginas dele) com esse nome, a agenda funcionando e uma faixa "Quero a minha".
// Nada é criado como página até a pessoa fechar ("Criar conta").

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const jsonStr = (s) => JSON.stringify(String(s)).slice(1, -1);
const replaceAll = (txt, from, to) => (from ? txt.split(from).join(to) : txt);
// Paletas para a cliente experimentar na prévia (mesmas variáveis de cor das páginas)
export const DEMO_THEMES = {
  rose: { name: 'Rosé', accent: '#C98A8F', accent2: '#E6B8B5', bg: '#17110F', cream: '#F6E9E2' },
  dourado: { name: 'Dourado', accent: '#C9A24A', accent2: '#E3C27A', bg: '#0E0C0A', cream: '#F1E6CF' },
  lilas: { name: 'Lilás', accent: '#A98BD6', accent2: '#CDB8F0', bg: '#120F18', cream: '#EEE8F8' },
  vermelho: { name: 'Vermelho', accent: '#D2394A', accent2: '#F08A94', bg: '#140C0D', cream: '#F7E6E7' },
  verde: { name: 'Verde', accent: '#4FAF8A', accent2: '#8FD6B8', bg: '#0C1311', cream: '#E5F3EC' },
  azul: { name: 'Azul', accent: '#5B8DEF', accent2: '#9CBBF7', bg: '#0C1018', cream: '#E6EDFB' },
  pink: { name: 'Pink', accent: '#E2459B', accent2: '#F39BCB', bg: '#150A11', cream: '#FBE7F2' },
};
export const demoSlug = (name) => String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30) || 'seunegocio';

/** Ao virar conta de verdade, uma página modelo protegida não leva as fotos de ninguém: tudo vira "Sua foto aqui". */
export function stripPhotos(c) {
  if (!c?.demo?.privacy) { if (c) delete c.demo; return c; }
  const PH = '/static/sua-foto.svg';
  const walk = (o) => {
    if (Array.isArray(o)) return o.map(walk);
    if (o && typeof o === 'object') { for (const k of Object.keys(o)) o[k] = walk(o[k]); return o; }
    if (typeof o === 'string' && /^(\/seed\/|\/m\/)/.test(o)) return /\.(mp4|webm|mov)$/i.test(o) ? '' : PH;
    return o;
  };
  walk(c);
  if (c.videos) c.videos.enabled = false;
  delete c.demo;
  return c;
}

/** Config da página modelo com o nome (e a cidade) do possível cliente. */
export function demoConfig(baseCfg, baseTenant, demo, whatsapp) {
  const baseName = String(baseCfg?.brand?.name || baseTenant?.business_name || '').trim();
  const words = baseName.split(/\s+/);
  const newWords = String(demo.name).trim().split(/\s+/);
  let txt = JSON.stringify(baseCfg || {});
  txt = replaceAll(txt, jsonStr(baseName), jsonStr(demo.name));
  // "Prazer, Aurora" / "Enviar pra Aurora": troca o nome curto também (última palavra do nome)
  const shortOld = words.length > 1 ? words[words.length - 1] : '';
  const shortNew = String(demo.person || '').trim().split(/\s+/)[0] || (newWords.length > 1 ? newWords[newWords.length - 1] : demo.name);
  if (shortOld && shortOld.length >= 4 && !/^(studio|espaço|espaco|salão|salao|barbearia|ateliê|atelie)$/i.test(shortOld)) txt = txt.replace(new RegExp('\\b' + shortOld.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g'), jsonStr(shortNew));
  const c = JSON.parse(txt);
  c.brand = { ...(c.brand || {}), name: demo.name };
  // cidade: a que foi digitada, ou nenhuma (não deixa a cidade da página modelo)
  if (c.hero) c.hero.eyebrow = demo.city || '';
  if (c.contact) c.contact.address = demo.city || '';
  if (c.hero && c.hero.address) c.hero.address = demo.city || '';
  // contato da prévia vai para quem está vendendo (Erick)
  c.contact = { ...(c.contact || {}), whatsapp, instagram: '' };
  if (c.booking) { delete c.booking.whatsapp; if (c.booking.carta) delete c.booking.carta.theme; }
  delete c.domain;
  // página modelo protegida (copiada de uma cliente): foto da pessoa vira "Sua foto aqui"
  if (c.demo?.privacy) {
    const PH = '/static/sua-foto.svg';
    if (c.hero?.photo) c.hero.photo = PH;
    if (c.about?.photo) c.about.photo = PH;
    if (c.about?.photo2) c.about.photo2 = PH;
    if (c.brand) c.brand.ogImage = '';
  }
  const th = DEMO_THEMES[demo.theme];
  if (th) c.theme = { ...(c.theme || {}), accent: th.accent, accent2: th.accent2, bg: th.bg, cream: th.cream };
  return c;
}

/** Faixa no topo da prévia, aviso nas fotos ("aqui entram as suas fotos") e botão para experimentar cores. */
export function demoBanner(demo, root, whatsapp, seller, insta, privacy) {
  const addr = `${demo.slug || demoSlug(demo.name)}.${root}`;
  const msg = `Oi${seller ? ', ' + seller : ''}! Vi a prévia da página do ${demo.name} e quero a minha.`;
  const themes = Object.entries(DEMO_THEMES).map(([k, t]) => ({ k, ...t }));
  // a faixa fica escondida no começo (a pessoa vê só a página dela) e desce, pequena, quando ela começa a rolar
  return `<div class="ssdemo" role="note" aria-label="Prévia da página ${esc(demo.name)}">
<span class="ssd-t">Prévia · <b>${esc(demo.name)}</b><span class="ssd-addr"> · ${esc(addr)}</span></span>
${insta ? `<a class="ssd-ig" href="https://www.instagram.com/${esc(insta)}/" target="_blank" rel="noopener"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>Conheça o ${esc(seller || 'perfil')}</a>` : ''}
<a class="ssd-want" href="https://wa.me/${esc(whatsapp)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Quero a minha</a>
</div>
<div class="ssd-colors" id="ssdColors">
<button type="button" class="ssd-cbtn" aria-expanded="false" aria-controls="ssdPal"><span class="ssd-dots" aria-hidden="true">${themes.slice(0, 4).map((t) => `<i style="background:${t.accent}"></i>`).join('')}</span>Escolher cores</button>
<div class="ssd-pal" id="ssdPal" hidden><p>Toque para ver a página com outra cor:</p><div class="ssd-sw">${themes.map((t) => `<button type="button" data-k="${t.k}" data-a="${t.accent}" data-a2="${t.accent2}" data-bg="${t.bg}" data-c="${t.cream}" aria-pressed="${demo.theme === t.k}"><i style="background:linear-gradient(135deg,${t.accent} 50%,${t.bg} 50%)"></i>${esc(t.name)}</button>`).join('')}</div><small>A cor final você escolhe junto com o ${esc(seller || 'atendente')}, do jeito que quiser.</small></div>
</div>
<style>
.ssdemo{position:fixed;top:0;left:0;right:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;gap:8px;padding:6px 10px;padding-top:calc(6px + env(safe-area-inset-top));background:rgba(17,17,17,.88);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font:500 12px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25);transform:translateY(-110%);transition:transform .35s ease;pointer-events:none}
.ssdemo.on{transform:none;pointer-events:auto}
.ssdemo b{font-weight:700}.ssd-addr{color:#CDF56A}
.ssd-t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ssd-ig{flex:none;display:inline-flex;align-items:center;gap:5px;color:#fff!important;text-decoration:none;font-weight:700;white-space:nowrap;padding:5px 10px;border-radius:999px;background:linear-gradient(45deg,#F58529,#DD2A7B 45%,#8134AF 75%,#515BD4)}
.ssd-want{flex:none;background:#CDF56A;color:#111!important;border-radius:999px;padding:5px 10px;font-weight:700;text-decoration:none;white-space:nowrap}
@media (max-width:600px){.ssd-addr{display:none}}
@media (max-width:420px){.ssd-t{display:none}}
.ssd-colors{position:fixed;left:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147483001;font:500 13px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif}
.ssd-cbtn{display:flex;align-items:center;gap:8px;padding:9px 14px 9px 10px;border-radius:999px;border:0;background:#111;color:#fff;font:600 13px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);cursor:pointer}
.ssd-dots{display:flex}.ssd-dots i{width:14px;height:14px;border-radius:50%;border:2px solid #111;margin-left:-5px}.ssd-dots i:first-child{margin-left:0}
.ssd-pal{position:absolute;left:0;bottom:52px;width:min(300px,calc(100vw - 24px));background:#fff;color:#111;border-radius:18px;padding:14px;box-shadow:0 12px 40px rgba(0,0,0,.35)}
.ssd-pal p{margin:0 0 10px;font-weight:600}.ssd-pal small{display:block;margin-top:10px;color:#666;font-size:12px}
.ssd-sw{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.ssd-sw button{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;border:1.5px solid #e3e3e3;background:#fff;color:#111;font:600 13px system-ui,sans-serif;cursor:pointer;text-align:left}
.ssd-sw button[aria-pressed="true"]{border-color:#111;box-shadow:0 0 0 2px #CDF56A}
.ssd-sw i{width:22px;height:22px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
${privacy ? `img:not([src*="sua-foto"]),video{filter:blur(14px) saturate(.85) brightness(.85)!important}
.ssd-ph{overflow:hidden}
.ssd-photo.big{left:50%;top:50%;transform:translate(-50%,-50%);font-size:12.5px;padding:7px 12px;background:rgba(17,17,17,.72);white-space:nowrap;max-width:none}` : ''}
.ssd-photo{position:absolute;left:8px;top:8px;z-index:5;max-width:calc(100% - 16px);background:rgba(17,17,17,.78);color:#fff;font:600 11px/1.25 system-ui,-apple-system,"Segoe UI",sans-serif;padding:5px 9px;border-radius:999px;pointer-events:none;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
</style>
<script>
(function(){
  // aviso em cada foto grande: é demonstração
  function tag(){
    document.querySelectorAll('img,video').forEach(function(el){
      if (el.closest('.ssdemo,.ssd-colors,.bk,.bkw') || el.dataset.ssd) return;
      var r = el.getBoundingClientRect(); if (r.width < 140 || r.height < 110) return;
      var p = el.parentElement; if (!p) return;
      if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
      if (p.querySelector(':scope > .ssd-photo')) { el.dataset.ssd = 1; return; }
      if (${privacy ? 'true' : 'false'} && /sua-foto/.test(el.currentSrc || el.src || '')) { el.dataset.ssd = 1; return; }
      var b = document.createElement('span'); b.className = 'ssd-photo${privacy ? ' big' : ''}'; b.textContent = ${privacy ? "'Seu trabalho aqui'" : "'Foto de demonstração · aqui entram as suas fotos'"};
      ${privacy ? "p.classList.add('ssd-ph');" : ''}
      p.appendChild(b); el.dataset.ssd = 1;
    });
  }
  window.addEventListener('load', function(){ tag(); setTimeout(tag, 1500); });
  // faixa de cima: aparece só quando a pessoa começa a rolar
  var bar = document.querySelector('.ssdemo');
  function onScroll(){ if (bar) bar.classList.toggle('on', (window.scrollY || document.documentElement.scrollTop) > 140); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  // conta a abertura: só depois de 3 s com a página na tela, uma vez por aparelho (e não conta o aparelho do vendedor)
  (function(){
    var k = 'ss_pv_${esc(demo.code)}', seller = false;
    try { seller = localStorage.getItem('ss_seller') === '1' || /(?:^|; )ss_seller=1/.test(document.cookie); } catch (e) {}
    if (seller) return;
    var t = null;
    function go(){
      if (document.visibilityState !== 'visible' || t) return;
      t = setTimeout(function(){
        var last = 0; try { last = Number(localStorage.getItem(k)) || 0; } catch (e) {}
        if (last && Date.now() - last < 30 * 60 * 1000) return;
        try { localStorage.setItem(k, String(Date.now())); } catch (e) {}
        fetch('/api/previa/${esc(demo.code)}/visto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ first: !last }), keepalive: true }).catch(function(){});
      }, 3000);
    }
    go(); document.addEventListener('visibilitychange', go);
  })();
  // experimentar cores
  var box = document.getElementById('ssdColors'), btn = box.querySelector('.ssd-cbtn'), pal = box.querySelector('.ssd-pal');
  btn.addEventListener('click', function(){ pal.hidden = !pal.hidden; btn.setAttribute('aria-expanded', String(!pal.hidden)); });
  box.querySelectorAll('.ssd-sw button').forEach(function(b){
    b.addEventListener('click', function(){
      var s = document.documentElement.style;
      s.setProperty('--accent', b.dataset.a); s.setProperty('--accent2', b.dataset.a2); s.setProperty('--bg', b.dataset.bg); s.setProperty('--cream', b.dataset.c);
      var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = b.dataset.bg;
      box.querySelectorAll('.ssd-sw button').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
      try { navigator.sendBeacon('/api/previa/${esc(demo.code)}/cor', new Blob([JSON.stringify({ cor: b.dataset.k })], { type: 'application/json' })); } catch (e) {}
    });
  });
  document.addEventListener('click', function(e){ if (!box.contains(e.target)) { pal.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
  // cliques no Instagram e em "Quero a minha" (não conta o aparelho do vendedor)
  var isSeller = false; try { isSeller = localStorage.getItem('ss_seller') === '1' || /(?:^|; )ss_seller=1/.test(document.cookie); } catch (e) {}
  [['.ssd-ig', 'ig'], ['.ssd-want', 'quero']].forEach(function(x){
    var a = document.querySelector(x[0]); if (!a || isSeller) return;
    a.addEventListener('click', function(){ try { navigator.sendBeacon('/api/previa/${esc(demo.code)}/' + x[1], new Blob(['{}'], { type: 'application/json' })); } catch (e) {} });
  });
})();
</script>`;
}
