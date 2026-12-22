/* Modelo "mentoria" — efeitos extras (só com <html class="fx">). Carregado antes de m.js. */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('fx')) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lite = root.classList.contains('fx-lite'); // versão enxuta: só os efeitos recomendados
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* 1. Texto revelado: título palavra por palavra, depois o resto da capa */
  var h1 = $('.hero h1');
  if (h1 && !reduce) {
    var i = 0;
    function wrapText(txt, into) {
      txt.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { into.appendChild(document.createTextNode(' ')); return; }
        var line = document.createElement('span'); line.className = 'tr-line';
        var w = document.createElement('span'); w.className = 'tr-word'; w.textContent = part;
        w.style.setProperty('--td', (0.12 + i * 0.09).toFixed(2) + 's'); i++;
        line.appendChild(w); into.appendChild(line);
      });
    }
    Array.prototype.slice.call(h1.childNodes).forEach(function (n) {
      if (n.nodeType === 3) { var frag = document.createDocumentFragment(); wrapText(n.textContent, frag); h1.replaceChild(frag, n); }
      else if (n.nodeType === 1) { var t = n.textContent; n.textContent = ''; wrapText(t, n); }
    });
    var d = 0.2 + i * 0.09;
    ['.hero-badge', '.hero-sub', '.hero-author', '.hero .btn-primary', '.hero .micro', '.hero-checks', '.hero .shot-hero', '.hero .dash'].forEach(function (s, k) {
      var el = $(s);
      if (!el) return;
      el.classList.add('tr-fade');
      el.style.setProperty('--td', (s === '.hero-badge' ? 0 : d + k * 0.08).toFixed(2) + 's');
    });
  }

  /* 2. Botão principal da capa: brilho + magnético */
  var heroBtn = $('.hero .btn-primary');
  if (heroBtn) {
    heroBtn.classList.add('fx-shine');
    if (!lite) heroBtn.classList.add('fx-magnet');
    if (!lite && fine && !reduce) {
      var wrapH = heroBtn.parentElement;
      wrapH.addEventListener('pointermove', function (ev) {
        var r = heroBtn.getBoundingClientRect();
        var dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
        if (Math.abs(dx) > r.width || Math.abs(dy) > r.height * 2) { heroBtn.style.transform = ''; return; }
        heroBtn.style.transform = 'translate(' + (dx * 0.25).toFixed(1) + 'px,' + (dy * 0.35).toFixed(1) + 'px)';
      });
      wrapH.addEventListener('pointerleave', function () { heroBtn.style.transform = ''; });
    }
  }

  /* 3. Pulso no botão flutuante do WhatsApp */
  var fab = $('.fab');
  if (fab && !lite) fab.classList.add('fx-pulse');

  /* 4. Botão do preço: borda de luz + clique 3D + carregando → confirma */
  var buy = $('.price-card .btn-primary');
  if (buy && lite) buy.classList.add('fx-border');
  if (buy && !lite) {
    buy.classList.add('fx-border', 'fx-press', 'fx-confirm');
    var busy = false, original = buy.innerHTML;
    buy.addEventListener('pointerdown', function () { buy.classList.add('is-down'); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { buy.addEventListener(ev, function () { buy.classList.remove('is-down'); }); });
    buy.addEventListener('click', function (ev) {
      if (reduce) return;
      ev.preventDefault();
      if (busy) return;
      busy = true;
      var href = buy.getAttribute('href');
      buy.style.minWidth = buy.offsetWidth + 'px';
      buy.innerHTML = '<span class="fx-state"><span class="fx-spin" aria-hidden="true"></span>Abrindo o WhatsApp…</span>';
      setTimeout(function () {
        buy.innerHTML = '<span class="fx-state"><svg class="fx-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Tudo certo!</span>';
        setTimeout(function () {
          window.location.href = href;
          setTimeout(function () { buy.innerHTML = original; busy = false; }, 1800);
        }, 550);
      }, 950);
    });
  }

  /* 5. Preenchimento ao tocar: botão do WhatsApp do rodapé */
  if (!lite) $$('.f-wa').forEach(function (b) {
    b.classList.add('fx-fill');
    var ink = document.createElement('span'); ink.className = 'fx-ink'; ink.setAttribute('aria-hidden', 'true');
    b.insertBefore(ink, b.firstChild);
    function fill(ev) {
      var r = b.getBoundingClientRect();
      var x = (ev && ev.clientX != null ? ev.clientX : r.left + r.width / 2) - r.left;
      var y = (ev && ev.clientY != null ? ev.clientY : r.top + r.height / 2) - r.top;
      ink.style.left = x + 'px'; ink.style.top = y + 'px';
      var far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
      b.style.setProperty('--ink', Math.ceil(far / 5 + 2));
      b.classList.add('is-filled');
    }
    b.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') fill(ev); });
    b.addEventListener('pointerdown', fill);
    b.addEventListener('pointerleave', function () { b.classList.remove('is-filled'); });
    b.addEventListener('click', function () { setTimeout(function () { b.classList.remove('is-filled'); }, 900); });
  });

  /* 6. Card 3D interativo: quadro do preço inclina conforme o dedo/mouse; balança devagar sozinho */
  var card = $('.price-card');
  if (card && !reduce && !lite) {
    card.classList.add('fx-3d');
    var hint = document.createElement('span');
    hint.className = 'fx-3d-hint';
    hint.textContent = fine ? 'Passe o mouse sobre o quadro' : 'Toque e arraste sobre o quadro';
    card.parentElement.appendChild(hint);
    var touching = false, visible = false, t0 = performance.now(), raf = null;
    function tilt(cx, cy) {
      var r = card.getBoundingClientRect();
      var px = Math.min(1, Math.max(0, (cx - r.left) / r.width)), py = Math.min(1, Math.max(0, (cy - r.top) / r.height));
      card.style.setProperty('--ry', ((px - 0.5) * 16).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - py) * 12).toFixed(2) + 'deg');
      card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      card.style.setProperty('--go', '1');
    }
    function reset() { touching = false; card.classList.remove('is-tilting'); card.style.setProperty('--go', '0'); }
    card.addEventListener('pointermove', function (ev) { if (ev.pointerType === 'mouse') { touching = true; card.classList.add('is-tilting'); tilt(ev.clientX, ev.clientY); } });
    card.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') reset(); });
    card.addEventListener('touchstart', function (ev) { touching = true; card.classList.add('is-tilting'); tilt(ev.touches[0].clientX, ev.touches[0].clientY); }, { passive: true });
    card.addEventListener('touchmove', function (ev) { tilt(ev.touches[0].clientX, ev.touches[0].clientY); }, { passive: true });
    card.addEventListener('touchend', reset, { passive: true });
    function idle(now) {
      if (!visible) { raf = null; return; }
      if (!touching) {
        var s = (now - t0) / 1000;
        card.style.setProperty('--ry', (Math.sin(s * 0.9) * 5).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (Math.cos(s * 0.7) * 3).toFixed(2) + 'deg');
      }
      raf = requestAnimationFrame(idle);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(idle);
      }, { threshold: 0.2 }).observe(card);
    }
  }

  /* 7. Contador no preço: sobe até o valor (usa o contador verde de m.js) */
  var val = $('.price .val');
  if (val && /^\d+$/.test(val.textContent.trim())) {
    var v = val.textContent.trim();
    val.innerHTML = '<span class="cnt" data-to="' + v + '" data-dec="0" data-pre="" data-suf="">' + v + '</span>';
    val.firstChild.style.color = 'inherit';
  }

  /* 8. Carrossel infinito de provas: todos os prints de resultado passando sem parar */
  var shots = $$('.shot-hero .shot-btn, #quem .shot-btn, #resultados .shot-btn');
  if (shots.length >= 2) {
    var after = $('#resultados') || $('#quem');
    var strip = document.createElement('section');
    strip.className = 'fx-proofs';
    strip.setAttribute('aria-label', 'Prints de resultados');
    var label = document.createElement('span'); label.className = 'fx-proofs-label'; label.textContent = 'Prints reais · arraste para o lado · toque para ampliar';
    var track = document.createElement('div'); track.className = 'fx-proofs-track';
    var items = shots.map(function (b) {
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'shot-btn fx-proofs-item';
      btn.setAttribute('data-full', b.getAttribute('data-full'));
      btn.setAttribute('data-alt', b.getAttribute('data-alt') || '');
      btn.setAttribute('aria-label', b.getAttribute('aria-label') || 'Ampliar imagem');
      var img = document.createElement('img'); img.src = b.querySelector('img').getAttribute('src'); img.alt = ''; img.loading = 'lazy';
      btn.appendChild(img); return btn;
    });
    var reps = items.length < 4 ? 3 : 2;   // repete para preencher a tela
    var all = [];
    for (var k = 0; k < reps; k++) items.forEach(function (it) { all.push(it.cloneNode(true)); });
    all.concat(all.map(function (n) { var c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; return c; })).forEach(function (n) { track.appendChild(n); });
    track.style.setProperty('--dur', (items.length * reps * 7) + 's');
    strip.appendChild(label); strip.appendChild(track);
    if (after && after.parentNode) after.parentNode.insertBefore(strip, after.nextSibling);

    /* Carrossel controlado por JS: anda sozinho, dá para arrastar com o dedo/mouse
       (com embalo), segurar amplia o print, e volta a andar 1 s depois de soltar. */
    track.classList.add('js-rail');
    var speed = 0, loopW = 0, x = 0, v = 0, last = 0, raf = null, visible = false;
    var hold = false, hoverMouse = false, waitUntil = 0;
    var held = null, timer = null, longPress = false, moved = false;
    var ptr = null; // { id, type, x0, y0, lx, lt, drag }
    var dur = items.length * reps * 7;
    function measure() {
      var kids = track.children, half = kids.length / 2;
      if (!kids[half]) return;
      loopW = kids[half].offsetLeft - kids[0].offsetLeft;
      speed = loopW / dur;
    }
    function wrap() { if (loopW > 0) { x = x % loopW; if (x < 0) x += loopW; } }
    function frame(now) {
      if (!visible) { raf = null; last = 0; return; }
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      if (!loopW) measure();
      var dragging = ptr && ptr.drag;
      if (!dragging) {
        if (Math.abs(v) > 8) { x += v * dt; v *= Math.exp(-dt * 3.2); } else v = 0;
        var paused = hold || hoverMouse || now < waitUntil || v !== 0;
        if (!paused && !reduce) x += speed * dt;
      }
      wrap();
      track.style.transform = 'translate3d(' + (-x).toFixed(2) + 'px,0,0)';
      raf = requestAnimationFrame(frame);
    }
    function start() { if (visible && !raf) raf = requestAnimationFrame(frame); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; start(); }, { rootMargin: '100px' }).observe(strip);
    } else { visible = true; start(); }
    window.addEventListener('resize', function () { var r = loopW ? x / loopW : 0; measure(); x = r * loopW; });
    $$('img', track).forEach(function (im) { im.draggable = false; im.addEventListener('load', measure); });

    function zoom(it) {
      if (held === it) return;
      unzoom();
      var r = it.getBoundingClientRect(), vw = window.innerWidth, cx = r.left + r.width / 2;
      it.style.transformOrigin = cx < vw * 0.3 ? 'left center' : cx > vw * 0.7 ? 'right center' : 'center center';
      it.classList.add('is-zoom'); held = it;
    }
    function unzoom() { clearTimeout(timer); if (held) held.classList.remove('is-zoom'); held = null; }
    function release() { hold = false; waitUntil = performance.now() + 1000; } // espera 1 s e volta a andar

    $$('.fx-proofs-item', track).forEach(function (it) {
      it.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse' && !ptr) zoom(it); });
      it.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse' && !(ptr && ptr.drag)) unzoom(); });
      it.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    });
    strip.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') hoverMouse = true; });
    strip.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') { hoverMouse = false; waitUntil = 0; } });

    track.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      ptr = { id: ev.pointerId, type: ev.pointerType, x0: ev.clientX, y0: ev.clientY, lx: ev.clientX, lt: performance.now(), drag: false };
      hold = true; v = 0; longPress = false; moved = false;
      var it = ev.target.closest('.fx-proofs-item');
      if (it && ev.pointerType !== 'mouse') timer = setTimeout(function () { if (ptr && !ptr.drag) { longPress = true; zoom(it); } }, 160);
    });
    window.addEventListener('pointermove', function (ev) {
      if (!ptr || ev.pointerId !== ptr.id) return;
      var tx = ev.clientX - ptr.x0, ty = ev.clientY - ptr.y0;
      if (!ptr.drag) {
        if (Math.abs(tx) > 8 && Math.abs(tx) > Math.abs(ty)) {
          ptr.drag = true; moved = true; clearTimeout(timer); unzoom();
          strip.classList.add('is-dragging');
          try { track.setPointerCapture(ev.pointerId); } catch (e) {}
        } else return;
      }
      var now = performance.now(), dx = ev.clientX - ptr.lx, dt = Math.max(1, now - ptr.lt) / 1000;
      x -= dx; wrap();
      v = v * 0.6 + (-dx / dt) * 0.4;
      ptr.lx = ev.clientX; ptr.lt = now;
    });
    function end(ev) {
      if (!ptr || ev.pointerId !== ptr.id) return;
      var wasDrag = ptr.drag;
      if (wasDrag && performance.now() - ptr.lt > 90) v = 0; // parou antes de soltar: sem embalo
      if (!wasDrag) v = 0;
      v = Math.max(-2500, Math.min(2500, v));
      ptr = null; strip.classList.remove('is-dragging');
      if (ev.pointerType !== 'mouse') unzoom();
      release();
    }
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    window.addEventListener('scroll', function () { if (held && !hoverMouse) unzoom(); }, { passive: true });
    /* toque rápido abre o print em tela cheia; arrastar ou segurar não abre */
    track.addEventListener('click', function (ev) {
      if (longPress || moved) { ev.preventDefault(); ev.stopPropagation(); longPress = false; moved = false; }
    }, true);
  }
})();
