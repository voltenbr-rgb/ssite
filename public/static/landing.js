/* Página de apresentação: vitrine com notebook + celular mostrando páginas reais, ao vivo. */
(function () {
  // seções aparecem suavemente ao rolar (sem JS, tudo aparece normal)
  document.documentElement.classList.add('js');
  // Modo leve: aparelho com pouca memória, processador fraco ou "economia de dados".
  // Teste manual: ?leve=1 força o modo leve; ?completo=1 força o completo.
  var qs = location.search, nav = navigator, conn = nav.connection || {};
  var lite = /[?&]leve=1/.test(qs) || (!/[?&]completo=1/.test(qs) && ((nav.deviceMemory && nav.deviceMemory <= 4) || conn.saveData === true || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2)));
  if (lite) document.documentElement.classList.add('lite');
  // tudo que se mexe para quando sai da tela
  if ('IntersectionObserver' in window) {
    var pio = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('paused', !x.isIntersecting); }); });
    [].forEach.call(document.querySelectorAll('.lp-marquee,.lp-steps,.lp-bento,.lp-dark,.lp-sales2,.lp-stage'), function (el) { pio.observe(el); });
  }
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); rio.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    [].forEach.call(document.querySelectorAll('.rv'), function (el) { rio.observe(el); });
  } else [].forEach.call(document.querySelectorAll('.rv'), function (el) { el.classList.add('in'); });
  try { navigator.sendBeacon('/api/site-event', new Blob([JSON.stringify({ type: 'landing', label: document.referrer ? new URL(document.referrer).hostname : '' })], { type: 'application/json' })); } catch (_) {}

  // barra fixa "Criar minha página" no celular, depois que a capa sai da tela
  var sticky = document.querySelector('.lp-sticky'), heroCta = document.querySelector('.lp-copy .btn-main'), finalBox = document.querySelector('.lp-final');
  if (sticky && heroCta && 'IntersectionObserver' in window) {
    var seenHero = true, seenFinal = false;
    var upd = function () { var on = !seenHero && !seenFinal; sticky.classList.toggle('on', on); sticky.setAttribute('aria-hidden', on ? 'false' : 'true'); var a = sticky.querySelector('a'); if (a) a.tabIndex = on ? 0 : -1; };
    new IntersectionObserver(function (es) { seenHero = es[0].isIntersecting; upd(); }).observe(heroCta);
    if (finalBox) new IntersectionObserver(function (es) { seenFinal = es[0].isIntersecting; upd(); }).observe(finalBox);
  }

  // faixa de celulares: anda sozinha da direita para a esquerda; segurou, para (e dá para arrastar); soltou, continua
  var mq = document.querySelector('.lp-tpl-mq'), tr = mq && mq.querySelector('.lp-tpl-track');
  if (tr && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    tr.classList.add('js');
    var x = 0, half = 0, held = false, hover = false, sx = 0, ox = 0, last = 0, SPEED = 38, seen = true, running = false; // px por segundo
    var measure = function () { half = tr.scrollWidth / 2; };
    var wrap = function () { if (half) { while (x <= -half) x += half; while (x > 0) x -= half; } };
    var tick = function (t) {
      if (!seen) { running = false; last = 0; return; } // fora da tela: para de redesenhar
      var dt = last ? Math.min(64, t - last) : 0; last = t;
      if (!held && !hover && !document.hidden) x -= SPEED * dt / 1000;
      wrap(); tr.style.transform = 'translate3d(' + x + 'px,0,0)';
      requestAnimationFrame(tick);
    };
    mq.addEventListener('pointerdown', function (ev) { held = true; sx = ev.clientX; ox = x; mq.classList.add('drag'); try { mq.setPointerCapture(ev.pointerId); } catch (_) {} });
    mq.addEventListener('pointermove', function (ev) { if (held) { x = ox + (ev.clientX - sx); wrap(); } });
    var up = function () { held = false; mq.classList.remove('drag'); };
    mq.addEventListener('pointerup', up); mq.addEventListener('pointercancel', up); mq.addEventListener('lostpointercapture', up);
    mq.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') hover = true; });
    mq.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') hover = false; });
    measure(); addEventListener('resize', measure); addEventListener('load', measure);
    var start = function () { if (!running) { running = true; requestAnimationFrame(tick); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) start(); }, { rootMargin: '100px' }).observe(mq);
    start();
  }

  var demos = window.__DEMOS || [];
  var stage = document.getElementById('vitrine');
  if (!stage || !demos.length) return;
  var vps = [].slice.call(stage.querySelectorAll('.lp-vp'));
  var chips = [].slice.call(document.querySelectorAll('.lp-chip'));
  var chipBox = document.querySelector('.lp-chips');
  var live = stage.querySelector('.lp-live'), liveName = stage.querySelector('.lp-live-name'), liveTpl = stage.querySelector('.lp-live-tpl');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = 11000, cur = -1, timer = null, visible = true, hovering = false, frames = {};
  document.documentElement.style.setProperty('--dur', DUR / 1000 + 's');

  function fit(f, vp) {
    var w = +vp.dataset.w, k = vp.clientWidth / w;
    f.style.width = w + 'px';
    f.style.height = Math.ceil(vp.clientHeight / k) + 'px';
    f.style.transform = 'scale(' + k + ')';
  }
  function fitAll() { vps.forEach(function (vp) { [].forEach.call(vp.querySelectorAll('iframe'), function (f) { fit(f, vp); }); }); }
  // quando o topo sai da tela, as páginas ao vivo deixam de ser desenhadas
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { stage.classList.toggle('offscreen', !es[0].isIntersecting); }).observe(stage);

  // rola a página de exemplo devagar, para mostrar mais do que só a capa
  function glide(f) {
    if (reduce || lite || f.tagName !== 'IFRAME') return;
    var t0 = 0, from = 0, dist = 0, ms = DUR - 4600;
    function step(t) {
      if (!f.isConnected || !f.classList.contains('on')) return;
      try {
        var w = f.contentWindow, d = w.document, se = d.scrollingElement || d.documentElement;
        if (!t0) { t0 = t; from = se.scrollTop; dist = Math.min(se.scrollHeight - w.innerHeight, w.innerHeight * 2.6) - from; }
        var p = Math.min(1, (t - t0) / ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        w.scrollTo({ top: from + dist * e, behavior: 'instant' });
        if (p < 1) requestAnimationFrame(step);
      } catch (_) {}
    }
    setTimeout(function () { requestAnimationFrame(step); }, 3000);
  }

  // modo leve: imagem da tela inicial do modelo no lugar da página ao vivo
  function still(d, vp) {
    var box = document.createElement('div');
    box.className = 'lp-still' + (+vp.dataset.w > 500 ? ' wide' : '');
    box.style.background = d.bg || '#111';
    var im = new Image(); im.src = d.thumb; im.alt = ''; im.decoding = 'async';
    box.appendChild(im);
    box.dataset.ok = '1';
    vp.appendChild(box);
    return box;
  }
  function ensure(i) {
    if (frames[i]) return frames[i];
    var d = demos[i];
    if (lite && d.thumb) { frames[i] = vps.map(function (vp) { return still(d, vp); }); return frames[i]; }
    frames[i] = vps.map(function (vp) {
      var f = document.createElement('iframe');
      f.src = d.embed; f.title = d.name; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.loading = 'eager';
      f.addEventListener('load', function () {
        f.dataset.ok = '1';
        try { f.contentWindow.scrollTo(0, 0); } catch (_) {}
        if (cur === i) { f.classList.add('on'); glide(f); }
      });
      vp.appendChild(f); fit(f, vp);
      if (lite) f.loading = 'lazy';
      return f;
    });
    return frames[i];
  }
  // mantém carregadas só a página atual e a próxima (economiza internet e memória)
  function trim() {
    Object.keys(frames).forEach(function (k) {
      k = +k;
      if (k !== cur && (lite || k !== (cur + 1) % demos.length)) { frames[k].forEach(function (f) { f.remove(); }); delete frames[k]; }
    });
  }

  function go(i, user) {
    i = (i + demos.length) % demos.length;
    if (i === cur) return;
    cur = i;
    var d = demos[i];
    Object.keys(frames).forEach(function (k) { frames[k].forEach(function (f) { f.classList.remove('on'); }); });
    ensure(i).forEach(function (f) { if (f.dataset.ok) { f.classList.add('on'); try { f.contentWindow.scrollTo(0, 0); } catch (_) {} glide(f); } });
    if (live) live.href = d.url;
    if (liveName) liveName.textContent = d.name;
    if (liveTpl) liveTpl.textContent = d.tpl;
    var fh = stage.querySelector('.lp-fl-host'); if (fh) fh.textContent = d.host || '';
    chips.forEach(function (c, j) {
      var on = j === i;
      c.classList.toggle('on', on); c.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) { var b = c.querySelector('.lp-bar'); if (b) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; } }
    });
    var c = chips[i];
    if (c && chipBox) chipBox.scrollTo({ left: c.offsetLeft - chipBox.clientWidth / 2 + c.clientWidth / 2, behavior: user ? 'smooth' : 'auto' });
    schedule();
    if (lite) trim(); // modo leve: só a página atual
    else setTimeout(function () { if (cur === i && demos.length > 1) { ensure((i + 1) % demos.length); trim(); } }, 3500);
  }

  function schedule() {
    clearTimeout(timer);
    var paused = !visible || hovering || document.hidden || demos.length < 2;
    stage.parentElement.classList.toggle('lp-paused', paused);
    if (!paused) timer = setTimeout(function () { go(cur + 1); }, DUR);
  }

  chips.forEach(function (c) { c.addEventListener('click', function () { go(+c.dataset.i, true); }); });
  [].forEach.call(document.querySelectorAll('[data-show]'), function (b) {
    b.addEventListener('click', function () {
      var i = demos.findIndex(function (d) { return d.slug === b.dataset.show; });
      if (i < 0) return;
      go(i, true);
      stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
  });
  stage.addEventListener('mouseenter', function () { hovering = true; schedule(); });
  stage.addEventListener('mouseleave', function () { hovering = false; schedule(); });
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; schedule(); }, { threshold: .25 }).observe(stage);
  if (window.ResizeObserver) new ResizeObserver(fitAll).observe(stage); else addEventListener('resize', fitAll);

  go(0);
})();
