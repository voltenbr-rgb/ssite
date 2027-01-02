/* Modelo "produto": animações leves, galeria, vídeo, perguntas e botão fixo. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IO = 'IntersectionObserver' in window;

  /* título palavra por palavra (mantém o destaque verde) */
  var h1 = $('.h1[data-words]');
  if (h1 && !reduce) {
    var i = 0;
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = part; frag.appendChild(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) split(n);
      });
    })(h1);
    $$('.hero .rise').forEach(function (el, k) { el.style.setProperty('--rd', (i * 0.07 + 0.2 + k * 0.1).toFixed(2) + 's'); });
  }

  /* blocos surgindo ao rolar */
  var rv = $$('.reveal');
  if (IO && !reduce) {
    var ob = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); ob.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { ob.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* galeria da capa: arrastar + bolinhas */
  $$('[data-gal]').forEach(function (g) {
    var tr = $('.gal-track', g), dots = $$('.gal-dot', g);
    if (!tr || !dots.length) return;
    var cur = 0;
    function set(k) { cur = k; dots.forEach(function (d, j) { d.classList.toggle('on', j === k); d.setAttribute('aria-current', j === k ? 'true' : 'false'); }); }
    tr.addEventListener('scroll', function () { var k = Math.round(tr.scrollLeft / tr.clientWidth); if (k !== cur) set(k); }, { passive: true });
    dots.forEach(function (d, j) { d.addEventListener('click', function () { tr.scrollTo({ left: j * tr.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); }); });
    /* passa sozinha até a pessoa mexer; com data-gal-auto (opção do painel) volta a passar 1 s depois de soltar */
    var touched = false, again = g.hasAttribute('data-gal-auto'), rt = 0;
    var hold = function () { touched = true; clearTimeout(rt); };
    var free = function () { if (!again) return; clearTimeout(rt); rt = setTimeout(function () { touched = false; }, 1000); };
    ['pointerdown', 'touchstart'].forEach(function (n) { tr.addEventListener(n, hold, { passive: true }); });
    ['pointerup', 'pointercancel', 'touchend', 'touchcancel'].forEach(function (n) { tr.addEventListener(n, free, { passive: true }); });
    tr.addEventListener('wheel', function () { hold(); free(); }, { passive: true });
    dots.forEach(function (d) { d.addEventListener('click', function () { hold(); free(); }); });
    if (!reduce) setInterval(function () { if (touched || document.hidden) return; var r = tr.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; tr.scrollTo({ left: ((cur + 1) % dots.length) * tr.clientWidth, behavior: 'smooth' }); }, again ? 3000 : 3800);
  });

  /* vídeo: começa mudo quando aparece; tocar liga o som */
  var box = $('.vbox:not(.vbox-auto)');
  if (box) {
    var v = $('video', box), play = $('.v-play', box), snd = $('.v-snd', box);
    function withSound() { v.muted = false; snd.hidden = true; box.classList.add('playing'); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    play.addEventListener('click', function () { v.currentTime = 0; withSound(); });
    snd.addEventListener('click', function (ev) { ev.stopPropagation(); v.currentTime = 0; withSound(); });
    v.addEventListener('click', function () { if (v.muted) { v.currentTime = 0; withSound(); } else if (v.paused) v.play(); else v.pause(); });
    if (IO && !reduce) {
      new IntersectionObserver(function (en) {
        var vis = en[0].isIntersecting;
        if (vis && v.paused) {
          var p = v.play();
          if (p && p.then) p.then(function () { box.classList.add('playing'); if (v.muted) snd.hidden = false; }).catch(function () {});
        } else if (!vis && !v.paused) v.pause();
      }, { threshold: 0.5 }).observe(box);
    }
  }

  /* perguntas (abre uma por vez) */
  $$('.fq').forEach(function (it) {
    var b = $('.fq-q', it);
    b.addEventListener('click', function () {
      var open = !it.classList.contains('open');
      $$('.fq.open').forEach(function (o) { if (o !== it) { o.classList.remove('open'); $('.fq-q', o).setAttribute('aria-expanded', 'false'); } });
      it.classList.toggle('open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* botão fixo: aparece depois do botão da capa e some no fechamento */
  var st = $('.sticky'), heroBtn = $('.hero .btn-main'), fin = $('#final');
  if (st && heroBtn && IO) {
    var pastHero = false, atEnd = false;
    function upd() { var on = pastHero && !atEnd; st.classList.toggle('show', on); st.setAttribute('aria-hidden', on ? 'false' : 'true'); $$('a', st).forEach(function (a) { a.tabIndex = on ? 0 : -1; }); }
    new IntersectionObserver(function (en) { pastHero = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; upd(); }).observe(heroBtn);
    if (fin) new IntersectionObserver(function (en) { atEnd = en[0].isIntersecting; upd(); }, { threshold: 0.25 }).observe(fin);
    upd();
  }

  /* preço do Mercado Livre: quando a página abriu sem preço, busca agora (o servidor guarda por 30 min) */
  var pz = $$('[data-pz]');
  if (pz.length && window.fetch) {
    var lk = pz[0].getAttribute('data-pz-link');
    fetch('/api/preco?link=' + encodeURIComponent(lk)).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok || !j.preco) return;
      if (j.em && Date.now() - Date.parse(j.em) > 6 * 3600 * 1000) return; /* preço velho: não mostra */
      $$('[data-pz-btn]').forEach(function (b) { var s = b.querySelector('span'); if (s) s.textContent = b.getAttribute('data-pz-btn'); b.closest('.pcard') && b.closest('.pcard').classList.remove('pcard-nopz'); });
      var money = function (v) { v = String(v || '').trim(); return !v ? '' : /^r\$/i.test(v) ? v : 'R$ ' + v; };
      pz.forEach(function (el) {
        var de = el.querySelector('.pz-de'), off = el.querySelector('.pz-off'), v = el.querySelector('.pz-v');
        v.textContent = money(j.preco);
        if (de && j.de) { de.textContent = money(j.de); de.hidden = false; }
        if (off && j.desconto) { off.textContent = j.desconto + '% OFF'; off.hidden = false; }
        var fr = el.querySelector('.pz-frete'); if (fr) fr.hidden = j.frete_gratis !== true; /* só quando a API confirma */
        el.hidden = false;
      });
    }).catch(function () {});
  }

  /* grupo VIP: evento opcional para pixel/gtag (não quebra se não existirem) */
  document.querySelectorAll('[data-grupo]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { if (typeof window.fbq === 'function') window.fbq('trackCustom', 'GrupoVIPWhatsApp'); } catch (_) {}
      try { if (typeof window.gtag === 'function') window.gtag('event', 'join_group', { method: 'whatsapp' }); } catch (_) {}
    });
  });

  /* vídeos curtos sem som: tocam só quando aparecem na tela */
  var autos = $$('video[data-auto]');
  if (autos.length) {
    if (IO) {
      var vo = new IntersectionObserver(function (en) {
        en.forEach(function (x) {
          var v = x.target;
          if (x.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else v.pause();
        });
      }, { threshold: 0.35 });
      autos.forEach(function (v) { vo.observe(v); });
    }
  }

  /* outras opções: preço de cada produto buscado quando o carrossel chega perto da tela */
  var oc = $('[data-oc]');
  if (oc) {
    var tr2 = $('.oc-track', oc);
    var step = function (d) { var it = $('.oc-item', oc); if (it) tr2.scrollBy({ left: d * (it.getBoundingClientRect().width + 12), behavior: 'smooth' }); };
    var pv = $('.oc-prev', oc), nx = $('.oc-next', oc);
    if (pv) pv.addEventListener('click', function () { step(-1); });
    if (nx) nx.addEventListener('click', function () { step(1); });
    var money2 = function (v) { v = String(v || '').trim(); return !v ? '' : /^r\$/i.test(v) ? v : 'R$ ' + v; };
    var load = function () {
      $$('[data-oc-link]', oc).forEach(function (el) {
        if (!window.fetch) return;
        fetch('/api/preco?link=' + encodeURIComponent(el.getAttribute('data-oc-link'))).then(function (r) { return r.json(); }).then(function (j) {
          if (!j || !j.ok || !j.preco) return;
          if (j.em && Date.now() - Date.parse(j.em) > 6 * 3600 * 1000) return;
          el.querySelector('.oc-v').textContent = money2(j.preco);
          var de = el.querySelector('.oc-de');
          if (j.de) { de.textContent = money2(j.de); de.hidden = false; }
        }).catch(function () {});
      });
    };
    if (IO) { var oo = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { oo.disconnect(); load(); } }, { rootMargin: '600px 0px' }); oo.observe(oc); } else load();
    /* anda sozinho a cada 2 s; parado enquanto a pessoa segura com o dedo; volta 1 s depois de soltar; sem fim */
    var held = false, resumeT = 0, visible = false;
    var hold = function () { held = true; clearTimeout(resumeT); };
    var release = function () { clearTimeout(resumeT); resumeT = setTimeout(function () { held = false; }, 1000); };
    ['pointerdown', 'touchstart'].forEach(function (n) { tr2.addEventListener(n, hold, { passive: true }); });
    ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'mouseleave'].forEach(function (n) { tr2.addEventListener(n, release, { passive: true }); });
    tr2.addEventListener('wheel', function () { hold(); release(); }, { passive: true });
    [pv, nx].forEach(function (b) { if (b) b.addEventListener('click', function () { hold(); release(); }); });
    if (IO) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(oc); else visible = true;
    if (!reduce) setInterval(function () {
      if (held || !visible || document.hidden) return;
      var it = $('.oc-item', oc); if (!it) return;
      var w = it.getBoundingClientRect().width + 12;
      if (tr2.scrollLeft + tr2.clientWidth >= tr2.scrollWidth - 4) tr2.scrollTo({ left: 0, behavior: 'smooth' });
      else tr2.scrollBy({ left: w, behavior: 'smooth' });
    }, 2000);
  }
})();
