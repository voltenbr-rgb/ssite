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

  /* Números das legendas: sobem até o valor quando aparecem */
  function fmt(v, dec) { return v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function runCnt(el) {
    var to = parseFloat(el.getAttribute('data-to')) || 0, dec = parseInt(el.getAttribute('data-dec'), 10) || 0;
    var pre = el.getAttribute('data-pre') || '', suf = el.getAttribute('data-suf') || '';
    if (reduceMotion) { el.textContent = pre + fmt(to, dec) + suf; return; }
    var dur = 1600, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      el.textContent = pre + fmt(to * (1 - Math.pow(1 - p, 3)), dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var cnts = Array.prototype.slice.call(document.querySelectorAll('.cnt'));
  if (!reduceMotion) cnts.forEach(function (el) { el.textContent = (el.getAttribute('data-pre') || '') + fmt(0, parseInt(el.getAttribute('data-dec'), 10) || 0) + (el.getAttribute('data-suf') || ''); });
  function frontCnts(card) { Array.prototype.forEach.call(card.querySelectorAll('.cnt'), runCnt); }
  var cntIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      cntIO.unobserve(en.target);
      var stack = en.target.closest('[data-stack]');
      if (stack) { var f = stack.querySelector('.shot[data-pos="0"]'); if (f) frontCnts(f); stack.setAttribute('data-seen', '1'); }
      else runCnt(en.target);
    });
  }, { threshold: 0.6 }) : null;
  cnts.forEach(function (el) {
    var stack = el.closest('[data-stack]');
    if (stack) { if (el.closest('.shot[data-pos="0"]') && cntIO) cntIO.observe(el); else if (!cntIO) runCnt(el); }
    else if (cntIO) cntIO.observe(el); else runCnt(el);
  });

  /* Prints empilhados: um na frente do outro; desliza, setas ou troca sozinho */
  Array.prototype.forEach.call(document.querySelectorAll('[data-stack]'), function (stack) {
    var cards = Array.prototype.slice.call(stack.querySelectorAll(':scope > .shot'));
    var nav = stack.nextElementSibling && stack.nextElementSibling.classList.contains('stack-nav') ? stack.nextElementSibling : null;
    var dots = nav ? nav.querySelectorAll('.stack-dots i') : [];
    var order = cards.map(function (_, i) { return i; }), busy = false, auto = null, touched = false;
    function paint() {
      order.forEach(function (ci, pos) { cards[ci].setAttribute('data-pos', pos); });
      Array.prototype.forEach.call(dots, function (d, i) { d.classList.toggle('on', i === order[0]); });
      cards.forEach(function (c, i) { var b = c.querySelector('.shot-btn'); if (b) b.tabIndex = i === order[0] ? 0 : -1; });
    }
    function go(dir) {
      if (busy || cards.length < 2) return;
      busy = true;
      if (dir > 0) {
        var front = cards[order[0]];
        front.classList.add('out');
        setTimeout(function () { front.classList.remove('out'); order.push(order.shift()); paint(); if (stack.getAttribute('data-seen')) frontCnts(cards[order[0]]); busy = false; }, reduceMotion ? 0 : 480);
      } else {
        order.unshift(order.pop()); paint();
        var nf = cards[order[0]]; nf.classList.add('out-back');
        setTimeout(function () { nf.classList.remove('out-back'); if (stack.getAttribute('data-seen')) frontCnts(nf); busy = false; }, reduceMotion ? 0 : 480);
      }
    }
    function user() { touched = true; if (auto) { clearInterval(auto); auto = null; } }
    if (nav) {
      nav.querySelector('.stack-next').addEventListener('click', function () { user(); go(1); });
      nav.querySelector('.stack-prev').addEventListener('click', function () { user(); go(-1); });
    }
    var sx = null, sy = null;
    stack.addEventListener('touchstart', function (ev) { sx = ev.touches[0].clientX; sy = ev.touches[0].clientY; }, { passive: true });
    stack.addEventListener('touchend', function (ev) {
      if (sx === null) return;
      var dx = ev.changedTouches[0].clientX - sx, dy = ev.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { user(); go(dx < 0 ? 1 : -1); }
    }, { passive: true });
    paint();
    if (!reduceMotion && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (touched) return;
          if (en.isIntersecting && !auto) auto = setInterval(function () { if (!document.querySelector('.lb')) go(1); }, (parseInt(stack.getAttribute('data-interval'), 10) || 5) * 1000);
          else if (!en.isIntersecting && auto) { clearInterval(auto); auto = null; }
        });
      }, { threshold: 0.5 }).observe(stack);
    }
  });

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

/* Gerador de prévia: abre a página com o nome da pessoa numa janela, sem sair da página */
(function () {
  var f = document.querySelector('[data-gen]');
  if (!f) return;
  var sec = f.closest('.gen'), modal = sec.querySelector('.gen-modal'), frame = modal.querySelector('.gen-frame'), ifr = frame.querySelector('iframe');
  var nameEl = modal.querySelector('[data-gen-name]'), waEl = modal.querySelector('[data-gen-wa]');
  var labels = {}; Array.prototype.forEach.call(f.area.options, function (o) { labels[o.value] = o.textContent; });
  var lastFocus = null;
  function close() {
    modal.classList.remove('on'); document.documentElement.style.overflow = '';
    setTimeout(function () { modal.hidden = true; ifr.removeAttribute('src'); frame.classList.remove('ok'); }, 300);
    if (lastFocus) lastFocus.focus();
  }
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var nome = f.nome.value.trim();
    if (nome.length < 2) { f.nome.classList.add('err'); f.nome.focus(); return; }
    f.nome.classList.remove('err');
    var area = f.area.value, neg = f.negocio.value.trim();
    var qs = new URLSearchParams({ de: f.dataset.de, nome: nome, area: area });
    if (neg) qs.set('negocio', neg);
    frame.classList.remove('ok');
    ifr.onload = function () { if (ifr.getAttribute('src')) frame.classList.add('ok'); };
    ifr.src = '/previa-livre?' + qs.toString();
    var first = nome.split(/\s+/)[0];
    nameEl.textContent = neg || first;
    var msg = (f.dataset.msg || '').replace('{nome}', first).replace('{negocio}', neg || ('de ' + labels[area].toLowerCase())).replace('{area}', labels[area].toLowerCase());
    if (f.dataset.wa) waEl.href = 'https://wa.me/' + f.dataset.wa + '?text=' + encodeURIComponent(msg);
    lastFocus = document.activeElement;
    modal.hidden = false; document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { modal.classList.add('on'); modal.querySelector('.gen-x').focus(); });
    try { var b = JSON.stringify({ type: 'service', slug: (window.__SS || {}).slug, label: 'Prévia gerada · ' + labels[area] }); navigator.sendBeacon ? navigator.sendBeacon('/api/t', new Blob([b], { type: 'application/json' })) : fetch('/api/t', { method: 'POST', body: b, headers: { 'Content-Type': 'application/json' } }); } catch (e) {}
  });
  modal.querySelector('.gen-x').addEventListener('click', close);
  modal.querySelector('.gen-again').addEventListener('click', function () { close(); setTimeout(function () { f.nome.focus(); f.nome.select(); }, 320); });
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
  waEl.addEventListener('click', function () { try { var b = JSON.stringify({ type: 'whatsapp', slug: (window.__SS || {}).slug, label: 'WhatsApp · prévia' }); navigator.sendBeacon('/api/t', new Blob([b], { type: 'application/json' })); } catch (e) {} });
})();
