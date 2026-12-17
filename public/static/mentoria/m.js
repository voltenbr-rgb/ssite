/* Modelo "mentoria": animações (base da página 1 + linha do tempo da página 2). */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Topo com borda ao rolar */
  var header = document.getElementById('header');
  function onHeader() { if (header) header.classList.toggle('scrolled', window.scrollY > 10); }

  /* Entrada suave ao rolar */
  var revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* Painel do topo: aparece na hora; só as barras e o gráfico crescem */
  var dashNow = document.querySelector('.dash-now');
  if (dashNow) requestAnimationFrame(function () { requestAnimationFrame(function () { dashNow.classList.add('in'); }); });

  /* Contador animado */
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduceMotion) { el.textContent = target.toLocaleString('pt-BR'); return; }
    var dur = 2000, t0 = null;
    function tick(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('pt-BR');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var counters = document.querySelectorAll('.count');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animateCount(entry.target); cio.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* Faixa de avisos do painel */
  var tickItems = document.querySelectorAll('.tick-item');
  if (tickItems.length) {
    tickItems[0].classList.add('active');
    if (!reduceMotion && tickItems.length > 1) {
      var ti = 0;
      setInterval(function () {
        tickItems[ti].classList.remove('active');
        ti = (ti + 1) % tickItems.length;
        tickItems[ti].classList.add('active');
      }, 3600);
    }
  }

  /* Perguntas frequentes (a primeira começa aberta) */
  var items = document.querySelectorAll('.faq-item');
  function setOpen(item, open) {
    var a = item.querySelector('.faq-a'), b = item.querySelector('.faq-q');
    item.classList.toggle('open', open);
    if (a) a.style.maxHeight = open ? a.scrollHeight + 'px' : null;
    if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  items.forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      items.forEach(function (other) { setOpen(other, false); });
      if (!isOpen) setOpen(item, true);
    });
  });
  if (items[0]) setOpen(items[0], true);

  /* Linha do tempo: linha entre o primeiro e o último círculo e progresso conforme a rolagem */
  var tl = document.getElementById('tl2');
  var track = document.getElementById('tl2-track');
  var prog = document.getElementById('tl2-prog');
  var steps = Array.prototype.slice.call(document.querySelectorAll('.step'));
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-week-link]'));
  function layoutTrack() {
    if (!tl || !track || steps.length < 2) { if (track) track.style.display = 'none'; return; }
    var f = steps[0], l = steps[steps.length - 1];
    var fn = f.querySelector('.step-node'), ln = l.querySelector('.step-node');
    if (!fn || !ln) return;
    var a = f.offsetTop + fn.offsetTop + fn.offsetHeight / 2;
    var b = l.offsetTop + ln.offsetTop + ln.offsetHeight / 2;
    track.style.top = a + 'px';
    track.style.bottom = 'auto';
    track.style.height = Math.max(0, b - a) + 'px';
  }
  function updateTrack() {
    if (!track || !prog || !steps.length) return;
    var r = track.getBoundingClientRect();
    var trigger = window.innerHeight * 0.58;
    var ratio = r.height > 0 ? (trigger - r.top) / r.height : 0;
    prog.style.height = (Math.max(0, Math.min(1, ratio)) * 100).toFixed(1) + '%';
    var activeId = steps[0].id;
    steps.forEach(function (st, i) {
      var node = st.querySelector('.step-node');
      if (!node) return;
      var c = node.getBoundingClientRect().top + node.offsetHeight / 2;
      var reached = i === 0 || c <= trigger;
      st.classList.toggle('is-active', reached);
      if (reached) activeId = st.id;
    });
    links.forEach(function (lk) { lk.classList.toggle('is-active', lk.getAttribute('data-week-link') === activeId); });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onHeader(); updateTrack(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', function () { layoutTrack(); updateTrack(); }, { passive: true });
  window.addEventListener('load', function () { layoutTrack(); updateTrack(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layoutTrack(); updateTrack(); });
  if (tl && 'ResizeObserver' in window) new ResizeObserver(function () { layoutTrack(); updateTrack(); }).observe(tl);
  layoutTrack(); onHeader(); updateTrack();

  /* Prints: toque abre ampliado */
  var lastBtn = null;
  function closeLb() {
    var lb = document.querySelector('.lb');
    if (!lb) return;
    lb.classList.remove('open');
    document.documentElement.style.overflow = '';
    setTimeout(function () { if (lb.parentNode) lb.parentNode.removeChild(lb); }, 250);
    if (lastBtn) lastBtn.focus();
  }
  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest && ev.target.closest('.shot-btn');
    if (!btn) return;
    lastBtn = btn;
    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Imagem ampliada');
    var img = document.createElement('img');
    img.src = btn.getAttribute('data-full');
    img.alt = btn.getAttribute('data-alt') || '';
    var x = document.createElement('button');
    x.type = 'button'; x.className = 'lb-x'; x.setAttribute('aria-label', 'Fechar'); x.textContent = '×';
    lb.appendChild(x); lb.appendChild(img);
    lb.addEventListener('click', closeLb);
    document.body.appendChild(lb);
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { lb.classList.add('open'); x.focus(); });
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeLb(); });

  /* Ano do rodapé */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
