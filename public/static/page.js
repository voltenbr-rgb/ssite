/* Página pública: carrosséis arrastáveis, abas, fotos ampliadas, vídeos, métricas e agendamento. */
(function () {
  const SS = window.__SS || {};
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- métricas ---------- */
  function track(type, label) {
    if (SS.preview) return;
    try { if (window.self !== window.top) return; } catch (_) { return; }
    const body = JSON.stringify({ slug: SS.slug, type, label: label || '' });
    try {
      if (navigator.sendBeacon) navigator.sendBeacon('/api/t', new Blob([body], { type: 'application/json' }));
      else fetch('/api/t', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true });
    } catch (_) {}
  }
  track('view');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-track]');
    if (a) track(a.dataset.track, a.dataset.label || '');
  });

  /* ---------- carrosséis ---------- */
  document.querySelectorAll('.lane, .marquee').forEach((lane) => {
    const track = lane.querySelector('.track'); if (!track) return;
    const draggable = lane.classList.contains('lane');
    const dur = parseFloat(getComputedStyle(track).animationDuration) || 40;
    track.classList.add('js-drive');
    let half = track.scrollWidth / 2;
    const auto = reduce ? 0 : -(half / dur);
    let x = 0, v = auto, target = auto, last = performance.now(), hold = null, hovering = false;
    let down = false, dragged = false, startX = 0, startPos = 0, lastX = 0, lastT = 0;
    const wrap = () => { if (half > 0) { while (x <= -half) x += half; while (x > 0) x -= half; } };
    function frame(t) {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (!down) { v += (target - v) * Math.min(1, dt * (target === 0 ? 5 : 1.5)); x += v * dt; wrap(); }
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    window.addEventListener('resize', () => { half = track.scrollWidth / 2; });
    window.addEventListener('load', () => { half = track.scrollWidth / 2; });
    if (!draggable) return;
    const resume = (ms) => { clearTimeout(hold); hold = setTimeout(() => { if (!hovering) target = auto; }, ms); };
    lane.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      down = true; dragged = false; startX = lastX = e.clientX; startPos = x; lastT = performance.now(); v = 0; clearTimeout(hold);
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!dragged && Math.abs(dx) > 6) { dragged = true; lane.classList.add('dragging'); }
      lastT = performance.now();
      if (!dragged) return;
      const now = lastT, dt = (now - (lane._pt || now)) / 1000; lane._pt = now;
      if (dt > 0) v = (e.clientX - lastX) / dt;
      lastX = e.clientX;
      x = startPos + dx; wrap(); startPos = x - dx;
    });
    const up = () => {
      if (!down) return; down = false; lane.classList.remove('dragging'); lane._pt = 0;
      v = dragged ? Math.max(-2500, Math.min(2500, v)) : 0;
      target = 0; resume(1000);
    };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    window.addEventListener('touchend', up, { passive: true }); window.addEventListener('touchcancel', up, { passive: true });
    window.addEventListener('blur', up);
    window.addEventListener('scroll', () => { if (down && !dragged) up(); }, { passive: true });
    setInterval(() => { if (down && performance.now() - lastT > 1200) up(); }, 400);
    lane.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    lane.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovering = true; target = 0; } });
    lane.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hovering = false; if (!down) resume(1000); } });
  });

  /* ---------- abas ---------- */
  document.querySelectorAll('.tabbtn').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.tabbtn').forEach((x) => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
    document.querySelectorAll('.panel').forEach((p) => { p.hidden = p.id !== 'pn-' + b.dataset.tab; });
  }));

  /* ---------- vídeos ---------- */
  document.querySelectorAll('.snd').forEach((b) => b.addEventListener('click', () => {
    const v = b.parentElement.querySelector('video'); if (!v) return;
    v.muted = !v.muted; if (v.paused) v.play();
  }));
  const visible = new Set();
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { visible.add(v); if (v.preload === 'none') v.preload = 'auto'; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    else { visible.delete(v); v.pause(); }
  }), { threshold: 0.25 });
  document.querySelectorAll('video').forEach((v) => { v.muted = true; vio.observe(v); });
  setInterval(() => visible.forEach((v) => { if (v.paused && !document.hidden) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } }), 1500);

  /* ---------- fotos ampliadas ---------- */
  const lb = document.getElementById('lb'), lbImg = document.getElementById('lbImg');
  if (lb) {
    const closeLb = () => lb.classList.remove('open');
    document.querySelectorAll('.zoomable img').forEach((img) => img.addEventListener('click', () => {
      lbImg.src = img.src; lbImg.alt = img.alt; lb.classList.add('open');
    }));
    lb.addEventListener('click', (e) => { if (e.target !== lbImg) closeLb(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });
  }

  /* ---------- agendamento ---------- */
  const bk = document.getElementById('bk');
  const form = document.getElementById('bkForm');
  const waLink = (text) => 'https://wa.me/' + SS.wa + '?text=' + encodeURIComponent(text);
  const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  let lastFocus = null;

  // Horários livres: pergunta ao servidor quais horários ainda estão vagos no dia e serviço escolhidos
  let slotReq = 0;
  async function loadSlots() {
    if (!form) return;
    const sel = form.querySelector('select[data-slots]'); if (!sel) return;
    const info = form.querySelector('.bk-slot');
    const date = form.querySelector('[name=date]').value;
    const service = (form.querySelector('[name=service]') || {}).value || '';
    if (!date) return;
    const my = ++slotReq;
    const keep = sel.value;
    sel.disabled = true; info.textContent = 'Procurando horários livres…'; info.className = 'bk-slot';
    try {
      const r = await fetch('/api/slots?slug=' + encodeURIComponent(SS.slug) + '&date=' + date + '&service=' + encodeURIComponent(service));
      const d = await r.json();
      if (my !== slotReq) return;
      if (d.free) { sel.disabled = false; info.textContent = ''; return; }
      sel.textContent = '';
      if (d.closed || !d.times.length) {
        const o = document.createElement('option'); o.value = ''; o.textContent = d.closed ? 'Fechado' : 'Sem horários'; sel.append(o);
        info.textContent = d.closed ? (d.reason || 'Fechado neste dia') + '. Escolha outra data.' : 'Todos os horários deste dia já estão ocupados. Escolha outra data.';
        info.className = 'bk-slot warn';
        sel.disabled = true;
        return;
      }
      d.times.forEach((t) => { const o = document.createElement('option'); o.value = t; o.textContent = t; sel.append(o); });
      if (d.times.includes(keep)) sel.value = keep;
      sel.disabled = false;
      info.textContent = d.times.length === 1 ? 'Só 1 horário livre neste dia.' : d.times.length + ' horários livres' + (d.duration ? ' · duração de ' + (d.duration >= 60 ? (d.duration / 60).toString().replace('.', ',') + 'h' : d.duration + ' min') : '') + '.';
    } catch (_) {
      if (my === slotReq) { sel.disabled = false; info.textContent = ''; }
    }
  }
  if (form) {
    form.querySelector('[name=date]')?.addEventListener('change', loadSlots);
    form.querySelector('[name=service]')?.addEventListener('change', loadSlots);
  }

  function openBooking(service, note) {
    if (SS.cta) { track('whatsapp', service || 'botão'); if (!SS.preview) window.open(SS.cta, '_blank', 'noopener'); return; }
    if (!bk) {
      const text = SS.msg
        ? SS.msg.replace(/\{servi[cç]o\}/gi, service || 'um horário')
        : 'Olá! Vim pelo site e quero agendar' + (service ? ': ' + service : ' um horário') + '.';
      track('whatsapp', service || 'agendar');
      if (!SS.preview) window.open(waLink(text), '_blank', 'noopener');
      return;
    }
    // agendamento passo a passo (todas as páginas novas)
    if (bk.dataset.wizard !== undefined) { if (window.__BKW) window.__BKW.open(service, note); return; }
    track('booking_open', service || '');
    lastFocus = document.activeElement;
    { const fm = bk.querySelector('form'), dn = bk.querySelector('.bk-done'); if (fm) fm.hidden = false; if (dn) dn.hidden = true; }
    bk.hidden = false; document.body.style.overflow = 'hidden';
    const sel = form.querySelector('[name=service]');
    if (service && sel && sel.tagName === 'SELECT') sel.value = [...sel.options].some((o) => o.value === service) ? service : sel.value;
    const d = form.querySelector('[name=date]'); d.min = today(); if (!d.value) d.value = today();
    form.querySelector('[name=note]').value = note || '';
    form.querySelector('.bk-msg').textContent = ''; form.querySelector('.bk-msg').className = 'bk-msg';
    loadSlots();
    setTimeout(() => form.querySelector('[name=name]').focus(), 50);
  }
  function closeBooking() {
    if (!bk) return; bk.hidden = true; document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-book]');
    if (!a) return;
    e.preventDefault();
    openBooking(a.dataset.book, a.dataset.note);
  });
  if (bk && form) {
    bk.querySelector('.bk-x').addEventListener('click', closeBooking);
    bk.addEventListener('click', (e) => { if (e.target === bk) closeBooking(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !bk.hidden) closeBooking(); });
    // Confirmação para o modo "só no painel": o cliente fica sabendo que será chamado no WhatsApp que deixou
    function showDone(f, phone, dateBR) {
      const local = phone.length >= 11 ? phone.slice(-9, -4) + '-' + phone.slice(-4) : phone.slice(-8, -4) + '-' + phone.slice(-4);
      const ddd = phone.length >= 11 ? phone.slice(-11, -9) : phone.slice(-10, -8);
      let done = form.parentElement.querySelector('.bk-done');
      if (!done) {
        done = document.createElement('div');
        done.className = 'bk-card bk-done';
        done.setAttribute('role', 'status');
        done.innerHTML = '<div class="bk-ok" aria-hidden="true">✓</div><h3>Agendamento enviado!</h3><ul class="bk-sum"></ul><p class="bk-next"></p><button type="button" class="btn btn-main bk-close-done">Fechar</button>';
        form.after(done);
        done.querySelector('.bk-close-done').addEventListener('click', () => { closeBooking(); });
      }
      const ul = done.querySelector('.bk-sum'); ul.textContent = '';
      [['Nome', f.name.trim()], ['Serviço', f.service], ['Dia', dateBR + (f.time ? ' às ' + f.time : '')]].forEach(([k, v]) => {
        if (!v) return; const li = document.createElement('li'); const b = document.createElement('b'); b.textContent = k + ': '; li.append(b, document.createTextNode(v)); ul.append(li);
      });
      done.querySelector('.bk-next').textContent = (SS.name || 'O profissional') + ' vai entrar em contato com você pelo WhatsApp (' + ddd + ') ' + local + ' para confirmar o horário.';
      form.hidden = true; done.hidden = false;
      form.reset();
      done.querySelector('.bk-close-done').focus();
    }
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = form.querySelector('.bk-msg');
      const f = Object.fromEntries(new FormData(form));
      let bad = null;
      const phone = String(f.phone || '').replace(/\D/g, '');
      form.querySelectorAll('input').forEach((i) => i.removeAttribute('aria-invalid'));
      if (!f.name.trim()) bad = ['name', 'Digite seu nome.'];
      else if (phone.length < 10) bad = ['phone', 'Digite seu WhatsApp com DDD.'];
      else if (!f.date) bad = ['date', 'Escolha a data.'];
      else if (SS.closed && SS.closed.includes(new Date(f.date + 'T12:00:00').getDay())) bad = ['date', 'Não atendemos nesse dia da semana. Escolha outra data.'];
      else if (form.querySelector('select[data-slots]') && !f.time) bad = ['date', 'Não há horário livre nesse dia. Escolha outra data.'];
      if (bad) { const el = form.querySelector('[name=' + bad[0] + ']'); el.setAttribute('aria-invalid', 'true'); el.focus(); msg.textContent = bad[1]; return; }
      const btn = form.querySelector('.bk-send'); btn.disabled = true;
      const dateBR = f.date.split('-').reverse().join('/');
      const text = 'Olá! Vim pelo site e quero agendar.\n\n' +
        'Nome: ' + f.name.trim() + '\n' +
        (f.service ? 'Serviço: ' + f.service + '\n' : '') +
        'Data: ' + dateBR + (f.time ? ' às ' + f.time : '') + '\n' +
        (f.note ? 'Obs.: ' + f.note.trim() + '\n' : '');
      // abre a janela já no clique (celulares bloqueiam janelas abertas depois de esperar a rede)
      const win = SS.preview || SS.thenWa === false ? null : window.open('', '_blank');
      let saved = !!SS.preview;
      if (!SS.preview) {
        try {
          const r = await fetch('/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: SS.slug, ...f, phone }) });
          saved = r.ok;
          if (r.status === 409 || r.status === 429) {
            // horário ocupado ou limite: avisa e não segue
            const j = await r.json().catch(() => ({}));
            if (win) win.close();
            btn.disabled = false; msg.className = 'bk-msg'; msg.textContent = j.error || 'Esse horário não está mais livre. Escolha outro.';
            loadSlots();
            return;
          }
        } catch (_) { /* mesmo se falhar, segue para o WhatsApp */ }
      }
      if (SS.thenWa === false) {
        // Só no painel: o pedido precisa ter sido salvo; mostra a confirmação com o resumo
        btn.disabled = false;
        if (!saved) { msg.className = 'bk-msg'; msg.textContent = 'Não foi possível enviar agora. Verifique sua internet e tente de novo.'; return; }
        showDone(f, phone, dateBR);
        return;
      }
      msg.className = 'bk-msg ok';
      {
        msg.textContent = SS.preview ? 'Pré-visualização: na página real o WhatsApp abriria agora.' : 'Pedido enviado! Confirme a mensagem no WhatsApp.';
        if (win) win.location.href = waLink(text); else if (!SS.preview) location.href = waLink(text);
      }
      btn.disabled = false;
      setTimeout(() => { if (!SS.preview) { form.reset(); closeBooking(); } }, 2500);
    });
  }
})();
