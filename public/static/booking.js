/* Agendamento passo a passo: serviço → dia → horário → seus dados → confirmar.
   Usado pelo botão "Agendar" de todas as páginas (caixa) e pela página /agendar (direto na tela). */
(function () {
  'use strict';
  const root = document.getElementById('bkw');
  const dataEl = document.getElementById('bkData');
  if (!root || !dataEl) return;
  const SS = window.__SS || {};
  let D = {};
  try { D = JSON.parse(dataEl.textContent); } catch (_) {}
  const modal = document.getElementById('bk');
  const inline = !!D.inline;
  const SERV = D.services || [];
  const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const WD_FULL = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const STEPS = ['Serviço', 'Dia', 'Horário', 'Seus dados', 'Confirmar'];

  const pad = (n) => String(n).padStart(2, '0');
  const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const toMin = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const hFmt = (t) => { const [h, m] = String(t).split(':'); return Number(h) + 'h' + (m && m !== '00' ? m : ''); };
  const durFmt = (n) => n >= 60 ? (Math.floor(n / 60) + 'h' + (n % 60 ? pad(n % 60) : '')) : n + ' min';
  const addMin = (t, n) => { const x = toMin(t) + n; return pad(Math.floor(x / 60)) + ':' + pad(x % 60); };
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  const dayLong = (iso) => { const d = new Date(iso + 'T12:00:00'); return cap(WD_FULL[d.getDay()]) + ', ' + d.getDate() + ' de ' + MONTHS[d.getMonth()]; };
  const dateBR = (iso) => iso.split('-').reverse().join('/');
  const track = (type, label) => { if (SS.preview) return; try { navigator.sendBeacon('/api/t', new Blob([JSON.stringify({ slug: SS.slug, type, label: label || '' })], { type: 'application/json' })); } catch (_) {} };
  const waLink = (text) => 'https://wa.me/' + SS.wa + '?text=' + encodeURIComponent(text);

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
    return el;
  }
  const svg = (p, s) => h('span', { class: 'bkw-ic', 'aria-hidden': 'true', html: `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>` });
  const IC = {
    back: '<path d="M15 18l-6-6 6-6"/>', next: '<path d="M9 18l6-6-6-6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', fork: '<path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 0-3 2-3 5s1 4 3 4v9"/>',
    check: '<path d="M20 6L9 17l-5-5"/>', wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/>', cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  };

  // estado
  const S = { step: 0, service: '', duration: 0, date: '', time: '', name: '', phone: '', note: '', month: '', days: {}, slots: null, busy: false, done: null, err: '' };
  const hasServices = SERV.length > 0;
  const firstStep = () => (hasServices && !S.presetLocked ? 0 : 1);
  const findService = (name) => {
    if (!name) return null;
    const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const n = norm(name);
    return SERV.find((s) => s.name === name) || SERV.find((s) => norm(s.name) === n) || SERV.find((s) => norm(s.name).startsWith(n)) || null;
  };

  /* ---------- dados do servidor ---------- */
  const monthCache = {};
  async function loadMonth(month) {
    const key = month + '|' + S.service;
    S.month = month;
    if (monthCache[key]) { S.days = monthCache[key]; render(); return; }
    S.days = null; render();
    try {
      const r = await fetch('/api/days?slug=' + encodeURIComponent(SS.slug) + '&month=' + month + '&service=' + encodeURIComponent(S.service));
      const j = await r.json();
      const map = {}; (j.days || []).forEach((d) => { map[d.date] = d; });
      monthCache[key] = map;
      if (S.month === month) { S.days = map; render(); }
    } catch (_) { if (S.month === month) { S.days = {}; S.err = 'Sem internet? Não foi possível ver os dias livres.'; render(); } }
  }
  let slotReq = 0;
  async function loadSlots() {
    const my = ++slotReq;
    S.slots = null; render();
    try {
      const r = await fetch('/api/slots?slug=' + encodeURIComponent(SS.slug) + '&date=' + S.date + '&service=' + encodeURIComponent(S.service));
      const j = await r.json();
      if (my === slotReq) { S.slots = j; render(); }
    } catch (_) { if (my === slotReq) { S.slots = { closed: true, reason: 'Sem internet. Tente de novo.' }; render(); } }
  }

  /* ---------- navegação ---------- */
  function go(step) {
    S.err = '';
    S.step = step;
    if (step === 1) { const m = (S.date || todayISO()).slice(0, 7); if (!S.days || S.month !== m || !monthCache[m + '|' + S.service]) loadMonth(m); }
    if (step === 2) loadSlots();
    render();
    const top = root.querySelector('.bkw-body');
    if (top) top.scrollTop = 0;
    if (inline && S.started) root.scrollIntoView({ block: 'start', behavior: 'smooth' });
    S.started = true;
    setTimeout(() => { const f = root.querySelector('[data-focus]') || root.querySelector('.bkw-h2'); if (f) f.focus({ preventScroll: inline }); }, 30);
  }
  function back() { if (S.step > firstStep()) go(S.step - 1); else if (!inline) close(); }

  /* ---------- telas ---------- */
  function header() {
    const shown = hasServices ? STEPS : STEPS.slice(1);
    const cur = hasServices ? S.step : S.step - 1;
    return h('div', { class: 'bkw-head' },
      h('div', { class: 'bkw-bar' },
        S.step > firstStep() && !S.done ? h('button', { type: 'button', class: 'bkw-iconbtn', 'aria-label': 'Voltar', onclick: back }, svg(IC.back, 20)) : h('span', { class: 'bkw-iconbtn ghost' }),
        h('div', { class: 'bkw-title', id: 'bkwTitle' }, D.title || 'Agende seu horário'),
        inline ? h('span', { class: 'bkw-iconbtn ghost' }) : h('button', { type: 'button', class: 'bkw-iconbtn bk-x', 'aria-label': 'Fechar', onclick: close }, svg(IC.x, 20))),
      S.done ? null : h('ol', { class: 'bkw-steps', 'aria-label': 'Etapas' }, shown.map((n, i) => h('li', { class: i < cur ? 'done' : i === cur ? 'on' : '', 'aria-current': i === cur ? 'step' : null }, h('span', null, n)))));
  }
  function summaryChips() {
    const chips = [];
    if (S.service) chips.push(h('button', { type: 'button', class: 'bkw-chip', onclick: () => go(0), disabled: !hasServices || S.step === 0 ? true : null }, S.service));
    if (S.date && S.step > 1) chips.push(h('button', { type: 'button', class: 'bkw-chip', onclick: () => go(1) }, svg(IC.cal, 14), (() => { const d = new Date(S.date + 'T12:00:00'); return WD[d.getDay()] + ', ' + d.getDate() + '/' + pad(d.getMonth() + 1); })()));
    if (S.time && S.step > 2) chips.push(h('button', { type: 'button', class: 'bkw-chip', onclick: () => go(2) }, svg(IC.clock, 14), S.time + '–' + addMin(S.time, S.duration || 60)));
    return chips.length ? h('div', { class: 'bkw-chips' }, chips) : null;
  }

  function stepService() {
    return [h('h2', { class: 'bkw-h2', tabindex: '-1' }, 'Qual serviço?'),
      h('div', { class: 'bkw-svc' }, SERV.map((s) => h('button', {
        type: 'button', class: 'bkw-svc-item' + (S.service === s.name ? ' on' : ''),
        onclick: () => { S.service = s.name; S.duration = s.duration; S.time = ''; S.date = S.date && S.days && S.days[S.date] && S.days[S.date].s === 'open' ? S.date : ''; go(1); },
      }, h('span', { class: 'bkw-svc-n' }, s.name), h('span', { class: 'bkw-svc-m' }, svg(IC.clock, 14), durFmt(s.duration)), s.price ? h('span', { class: 'bkw-svc-p' }, 'R$ ' + s.price.replace(/^R\$\s*/i, '')) : null, svg(IC.next, 18))))];
  }

  function stepDay() {
    const [y, m] = S.month.split('-').map(Number);
    const first = new Date(y, m - 1, 1).getDay(), last = new Date(y, m, 0).getDate();
    const nowM = todayISO().slice(0, 7);
    const maxD = new Date(); maxD.setMonth(maxD.getMonth() + 3);
    const maxM = maxD.getFullYear() + '-' + pad(maxD.getMonth() + 1);
    const shift = (n) => { const d = new Date(y, m - 1 + n, 1); loadMonth(d.getFullYear() + '-' + pad(d.getMonth() + 1)); };
    const cells = [];
    for (let i = 0; i < first; i++) cells.push(h('span', { class: 'bkw-d empty', 'aria-hidden': 'true' }));
    let anyOpen = false;
    for (let d = 1; d <= last; d++) {
      const iso = S.month + '-' + pad(d);
      const info = S.days ? S.days[iso] : null;
      const st = info ? info.s : 'load';
      const ok = st === 'open';
      if (ok) anyOpen = true;
      const label = d + ' de ' + MONTHS[m - 1] + (st === 'full' ? ', lotado' : st === 'open' ? '' : st === 'load' ? '' : ', ' + (info.why || 'fechado'));
      cells.push(h('button', {
        type: 'button', class: 'bkw-d ' + st + (S.date === iso ? ' sel' : '') + (iso === todayISO() ? ' today' : ''),
        disabled: ok ? null : true, 'aria-label': label, 'aria-pressed': S.date === iso ? 'true' : 'false', title: info && info.why ? info.why : null,
        onclick: () => { S.date = iso; S.time = ''; go(2); },
      }, h('b', null, String(d)), st === 'full' ? h('small', null, 'lotado') : info && info.s === 'holiday' ? h('small', null, 'feriado') : info && info.s === 'blocked' ? h('small', null, 'fechado') : null));
    }
    return [h('h2', { class: 'bkw-h2', tabindex: '-1' }, 'Escolha o dia'),
      h('div', { class: 'bkw-cal' },
        h('div', { class: 'bkw-cal-top' },
          h('button', { type: 'button', class: 'bkw-iconbtn', 'aria-label': 'Mês anterior', disabled: S.month <= nowM ? true : null, onclick: () => shift(-1) }, svg(IC.back)),
          h('div', { class: 'bkw-cal-m', 'aria-live': 'polite' }, MONTHS[m - 1] + ' ' + y),
          h('button', { type: 'button', class: 'bkw-iconbtn', 'aria-label': 'Próximo mês', disabled: S.month >= maxM ? true : null, onclick: () => shift(1) }, svg(IC.next))),
        h('div', { class: 'bkw-wd', 'aria-hidden': 'true' }, WD.map((w) => h('span', null, w.charAt(0)))),
        h('div', { class: 'bkw-grid' + (S.days ? '' : ' loading') }, cells)),
      h('div', { class: 'bkw-legend' }, h('span', null, h('i', { class: 'lg open' }), 'Livre'), h('span', null, h('i', { class: 'lg full' }), 'Lotado'), h('span', null, h('i', { class: 'lg off' }), 'Fechado')),
      S.days && !anyOpen ? h('p', { class: 'bkw-note' }, 'Nenhum dia livre neste mês. Veja o próximo mês.') : null,
      S.err ? h('p', { class: 'bkw-err', role: 'alert' }, S.err) : null];
  }

  function stepTime() {
    const out = [h('h2', { class: 'bkw-h2', tabindex: '-1' }, 'Escolha o horário'), h('p', { class: 'bkw-sub' }, dayLong(S.date) + (S.duration ? ' · ' + durFmt(S.duration) : ''))];
    const sl = S.slots;
    if (!sl) { out.push(h('div', { class: 'bkw-loading' }, h('span', { class: 'bkw-spin' }), 'Procurando horários livres…')); return out; }
    if (sl.free) {
      out.push(h('label', { class: 'bkw-field' }, 'Horário que você prefere', h('input', { type: 'time', value: S.time, 'data-focus': '', oninput: (e) => { S.time = e.target.value; } })),
        h('button', { type: 'button', class: 'bkw-main', onclick: () => { if (!S.time) { S.err = 'Escolha um horário.'; render(); return; } go(3); } }, 'Continuar'));
      if (S.err) out.push(h('p', { class: 'bkw-err', role: 'alert' }, S.err));
      return out;
    }
    if (sl.closed || !sl.times.length) {
      out.push(h('div', { class: 'bkw-empty' }, sl.closed ? (sl.reason || 'Fechado neste dia') : 'Os horários deste dia acabaram de ser ocupados.'), h('button', { type: 'button', class: 'bkw-ghost', onclick: () => go(1) }, 'Escolher outro dia'));
      return out;
    }
    const lunch = sl.lunch;
    const cut = lunch ? toMin(lunch[0]) : 12 * 60;
    const morning = sl.times.filter((t) => toMin(t) < cut), afternoon = sl.times.filter((t) => toMin(t) >= cut);
    const btn = (t) => h('button', { type: 'button', class: 'bkw-t' + (S.time === t ? ' sel' : ''), 'aria-pressed': S.time === t ? 'true' : 'false', onclick: () => { S.time = t; go(3); } }, t);
    const group = (title, icon, list) => h('div', { class: 'bkw-tg' }, h('div', { class: 'bkw-tg-h' }, svg(icon, 16), title, h('small', null, list.length ? list.length + (list.length === 1 ? ' livre' : ' livres') : '')), list.length ? h('div', { class: 'bkw-times' }, list.map(btn)) : h('p', { class: 'bkw-none' }, 'Sem horários livres'));
    const hasM = morning.length || (lunch && sl.times.length);
    if (hasM || morning.length) out.push(group('Manhã', IC.sun, morning));
    if (lunch) out.push(h('div', { class: 'bkw-lunch' }, svg(IC.fork, 15), 'Almoço ' + hFmt(lunch[0]) + '–' + hFmt(lunch[1])));
    out.push(group('Tarde', IC.moon, afternoon));
    out.push(h('p', { class: 'bkw-note' }, 'Mostramos só os horários em que o serviço cabe inteiro.'));
    return out;
  }

  function stepData() {
    const msg = h('p', { class: 'bkw-err', role: 'alert' }, S.err || '');
    const name = h('input', { name: 'name', autocomplete: 'name', maxlength: '80', required: true, value: S.name, 'data-focus': '', oninput: (e) => { S.name = e.target.value; } });
    const phone = h('input', { name: 'phone', inputmode: 'tel', autocomplete: 'tel', placeholder: '(67) 99999-9999', maxlength: '20', required: true, value: S.phone, oninput: (e) => { S.phone = e.target.value; } });
    const note = h('textarea', { name: 'note', rows: '2', maxlength: '300', oninput: (e) => { S.note = e.target.value; } }); note.value = S.note;
    const hp = h('input', { name: 'website', class: 'hp', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    return [h('h2', { class: 'bkw-h2', tabindex: '-1' }, 'Seus dados'),
      h('form', { class: 'bkw-form', novalidate: true, onsubmit: (e) => {
        e.preventDefault();
        name.removeAttribute('aria-invalid'); phone.removeAttribute('aria-invalid');
        if (hp.value) S.bot = true;
        if (!S.name.trim()) { name.setAttribute('aria-invalid', 'true'); msg.textContent = 'Digite seu nome.'; name.focus(); return; }
        if (S.phone.replace(/\D/g, '').length < 10) { phone.setAttribute('aria-invalid', 'true'); msg.textContent = 'Digite seu WhatsApp com DDD.'; phone.focus(); return; }
        go(4);
      } },
      h('label', { class: 'bkw-field' }, 'Seu nome', name),
      h('label', { class: 'bkw-field' }, 'Seu WhatsApp', phone),
      h('label', { class: 'bkw-field' }, h('span', null, 'Observação ', h('em', null, '(opcional)')), note), hp,
      msg,
      h('button', { type: 'submit', class: 'bkw-main' }, 'Continuar'))];
  }

  function stepConfirm() {
    const thenWa = SS.thenWa !== false;
    const row = (k, v) => h('li', null, h('span', null, k), h('b', null, v));
    const ph = S.phone.replace(/\D/g, '');
    return [h('h2', { class: 'bkw-h2', tabindex: '-1' }, 'Confira e confirme'),
      h('ul', { class: 'bkw-sum' },
        S.service ? row('Serviço', S.service) : null,
        row('Dia', dayLong(S.date)),
        row('Horário', S.time + (S.duration ? ' – ' + addMin(S.time, S.duration) : '')),
        row('Nome', S.name.trim()),
        row('WhatsApp', ph.length >= 11 ? '(' + ph.slice(-11, -9) + ') ' + ph.slice(-9, -4) + '-' + ph.slice(-4) : ph),
        S.note.trim() ? row('Observação', S.note.trim()) : null),
      S.err ? h('p', { class: 'bkw-err', role: 'alert' }, S.err) : null,
      h('button', { type: 'button', class: 'bkw-main', 'data-focus': '', disabled: S.busy ? true : null, onclick: submit }, S.busy ? 'Enviando…' : thenWa ? [svg(IC.wa), 'Confirmar e abrir WhatsApp'] : [svg(IC.check), 'Confirmar agendamento']),
      h('p', { class: 'bkw-note' }, thenWa ? 'Vamos abrir o WhatsApp com a mensagem pronta. É só enviar.' : (SS.name || 'O profissional') + ' vai confirmar pelo seu WhatsApp.')];
  }

  function stepDone() {
    const d = S.done;
    return [h('div', { class: 'bkw-done', role: 'status' },
      h('div', { class: 'bkw-ok', 'aria-hidden': 'true' }, svg(IC.check, 30)),
      h('h2', { class: 'bkw-h2', tabindex: '-1', 'data-focus': '' }, 'Agendamento enviado!'),
      h('ul', { class: 'bkw-sum' }, d.service ? h('li', null, h('span', null, 'Serviço'), h('b', null, d.service)) : null, h('li', null, h('span', null, 'Quando'), h('b', null, dayLong(d.date) + ' às ' + d.time))),
      h('p', { class: 'bkw-sub' }, d.wa ? 'Envie a mensagem que abrimos no WhatsApp para garantir seu horário.' : (SS.name || 'O profissional') + ' vai falar com você pelo WhatsApp ' + d.phoneFmt + ' para confirmar.'),
      d.wa ? h('a', { class: 'bkw-main', href: d.wa, target: '_blank', rel: 'noopener' }, svg(IC.wa), 'Abrir o WhatsApp de novo') : null,
      inline ? h('button', { type: 'button', class: 'bkw-ghost', onclick: reset }, 'Fazer outro agendamento') : h('button', { type: 'button', class: 'bkw-ghost', onclick: close }, 'Fechar'))];
  }

  async function submit() {
    if (S.busy) return;
    const phone = S.phone.replace(/\D/g, '');
    const text = D.model === 'carta' ? cartaText().map((x) => x[1]).join('') : 'Olá! Vim pelo site e quero agendar.\n\n' + 'Nome: ' + S.name.trim() + '\n' + (S.service ? 'Serviço: ' + S.service + '\n' : '') + 'Data: ' + dateBR(S.date) + ' às ' + S.time + '\n' + (S.note.trim() ? 'Obs.: ' + S.note.trim() + '\n' : '');
    const thenWa = SS.thenWa !== false;
    // abre a janela já no toque (o celular bloqueia janelas abertas depois de esperar a internet)
    const win = SS.preview || !thenWa ? null : window.open('', '_blank');
    S.busy = true; S.err = ''; render();
    let saved = !!SS.preview;
    if (!SS.preview) {
      try {
        const r = await fetch('/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug: SS.slug, name: S.name.trim(), phone, service: S.service, date: S.date, time: S.time, note: S.note.trim(), website: S.bot ? 'x' : '', source: D.source || '' }) });
        saved = r.ok;
        if (r.status === 409 || r.status === 429 || r.status === 400) {
          const j = await r.json().catch(() => ({}));
          if (win) win.close();
          S.busy = false; S.err = j.error || 'Esse horário não está mais livre. Escolha outro.';
          if (r.status === 409) {
            S.time = '';
            if (D.model === 'carta' || D.model === 'rapido') { S.sheet = false; loadNext(); }
            else { delete monthCache[S.month + '|' + S.service]; go(2); }
            S.err = j.error || '';
          }
          render(); return;
        }
      } catch (_) { /* sem internet: no modo WhatsApp ainda segue para a conversa */ }
    }
    S.busy = false;
    if (!thenWa && !saved) { S.err = 'Não foi possível enviar agora. Verifique sua internet e tente de novo.'; render(); return; }
    const link = thenWa && SS.wa ? waLink(text) : '';
    if (link && !SS.preview) { if (win) win.location.href = link; else location.href = link; }
    S.done = { service: S.service, date: S.date, time: S.time, wa: link, phoneFmt: phone.length >= 11 ? '(' + phone.slice(-11, -9) + ') ' + phone.slice(-9, -4) + '-' + phone.slice(-4) : phone };
    Object.keys(monthCache).forEach((k) => delete monthCache[k]);
    render();
    setTimeout(() => { const f = root.querySelector('[data-focus]'); if (f) f.focus(); }, 30);
  }

  function render() {
    if (D.model === 'carta' && !S.done) return renderCarta();
    if (D.model === 'rapido' && !S.done) return renderRapido();
    if (D.model === 'carta' || D.model === 'rapido') { root.replaceChildren(h('div', { class: 'bkw-body' }, stepDone())); return; }
    const body = S.done ? stepDone() : [stepService, stepDay, stepTime, stepData, stepConfirm][S.step]();
    root.replaceChildren(header(), h('div', { class: 'bkw-body' }, S.done || S.step === 0 ? null : summaryChips(), body));
  }

  /* ---------- abrir / fechar ---------- */
  let lastFocus = null;
  function reset(service, note) {
    if (D.model === 'carta' || D.model === 'rapido') { Object.assign(S, { date: '', time: '', note: '', done: null, err: '', busy: false, sheet: false }); loadNext(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const pre = findService(service);
    Object.assign(S, { step: 0, service: '', duration: 0, date: '', time: '', note: note || '', done: null, err: '', busy: false, presetLocked: false });
    if (pre) { S.service = pre.name; S.duration = pre.duration; }
    else if (service && !hasServices) { S.service = String(service).slice(0, 80); }
    go(S.service ? 1 : firstStep());
  }
  function open(service, note) {
    if (!modal) return;
    track('booking_open', service || '');
    lastFocus = document.activeElement;
    modal.hidden = false; document.body.style.overflow = 'hidden';
    reset(service, note);
  }
  function close() {
    if (!modal) return;
    modal.hidden = true; document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (modal) {
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) close(); });
  }
  window.__BKW = { open, close };

  /* ---------- formatos de tela única (link de agendamento) ---------- */
  let nextReq = 0;
  async function loadNext(days) {
    const my = ++nextReq;
    S.next = null; render();
    try {
      const r = await fetch('/api/next?slug=' + encodeURIComponent(SS.slug) + '&days=' + (days || S.nDays || 21) + '&service=' + encodeURIComponent(S.service));
      const j = await r.json();
      if (my !== nextReq) return;
      S.next = j;
      if (S.date && !(j.days || []).some((d) => d.date === S.date && (j.free || d.times.includes(S.time)))) S.time = '';
      render();
    } catch (_) { if (my === nextReq) { S.next = { days: [], err: true }; render(); } }
  }
  const shortDay = (iso) => { const d = new Date(iso + 'T12:00:00'); return WD[d.getDay()] + ', ' + d.getDate() + '/' + pad(d.getMonth() + 1); };
  const relDay = (iso) => { const t = todayISO(); const tm = new Date(t + 'T12:00:00'); tm.setDate(tm.getDate() + 1); const tmr = tm.getFullYear() + '-' + pad(tm.getMonth() + 1) + '-' + pad(tm.getDate()); return iso === t ? 'Hoje' : iso === tmr ? 'Amanhã' : cap(WD_FULL[new Date(iso + 'T12:00:00').getDay()]); };
  function pickService(name) { const sv = findService(name); S.service = sv ? sv.name : name; S.duration = sv ? sv.duration : 0; S.err = ''; loadNext(); }
  function timeGroups(times, lunch, onPick) {
    const cut = lunch ? toMin(lunch[0]) : 12 * 60;
    const m = times.filter((t) => toMin(t) < cut), a = times.filter((t) => toMin(t) >= cut);
    const btn = (t) => h('button', { type: 'button', class: 'bkw-t' + (S.time === t ? ' sel' : ''), 'aria-pressed': S.time === t ? 'true' : 'false', onclick: () => onPick(t) }, t);
    const out = [];
    if (m.length) out.push(h('div', { class: 'bkw-tg-h' }, svg(IC.sun, 15), 'Manhã'), h('div', { class: 'bkw-times' }, m.map(btn)));
    if (lunch && m.length && a.length) out.push(h('div', { class: 'bkw-lunch' }, svg(IC.fork, 14), 'Almoço ' + hFmt(lunch[0]) + '–' + hFmt(lunch[1])));
    if (a.length) out.push(h('div', { class: 'bkw-tg-h' }, svg(IC.moon, 15), 'Tarde'), h('div', { class: 'bkw-times' }, a.map(btn)));
    return out;
  }
  const svcChips = (cls) => SERV.map((sv) => h('button', { type: 'button', class: cls + (S.service === sv.name ? ' on' : ''), 'aria-pressed': S.service === sv.name ? 'true' : 'false', onclick: () => pickService(sv.name) },
    h('span', { class: 'bkc-radio', 'aria-hidden': 'true' }), h('span', { class: 'bkc-svc-t' }, h('b', null, sv.name), D.plain ? null : h('small', null, durFmt(sv.duration) + (sv.price ? ' · R$\u00a0' + sv.price.replace(/^R\$\s*/i, '') : '')))));

  // Mensagem da Carta (com as partes que faltam em itálico na prévia)
  function cartaText() {
    const who = D.first || SS.name || '';
    const TX = D.texts || {};
    const low = (x) => (x && !/^[A-ZÀ-Ú]{2}/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x);
    if (TX.msg) {
      // mensagem escrita pelo dono: {nome} {servico} {dia} {hora} {obs}
      const vals = { nome: [S.name.trim(), 'seu nome'], servico: [low(S.service), 'o que você quer'], 'serviço': [low(S.service), 'o que você quer'], dia: [S.date ? dayLong(S.date).replace(/^./, (x) => x.toLowerCase()) : '', 'o dia que você prefere'], hora: [S.time, 'o horário que você prefere'], obs: [S.note.trim(), ''] };
      const out = [];
      let txt = TX.msg;
      if (!S.note.trim()) txt = txt.replace(/^.*\{obs\}.*\n?/m, '');
      txt.split(/(\{[a-zç]+\})/i).forEach((part) => {
        const m = /^\{([a-zç]+)\}$/i.exec(part);
        if (m && vals[m[1].toLowerCase()]) { const [v, ph] = vals[m[1].toLowerCase()]; out.push(v ? [0, v] : [1, ph]); } else if (part) out.push([0, part]);
      });
      return out;
    }
    const pend = (v, ph) => (v ? [0, v] : [1, ph]);
    const parts = [[0, 'Oi' + (who ? ', ' + who : '') + '! Tudo bem? Meu nome é '], pend(S.name.trim(), 'seu nome'), [0, '.\n']];
    parts.push([0, 'Queria marcar '], pend(S.service, 'o serviço que você quer'), [0, ' com você.\n']);
    parts.push([0, 'Pode ser no dia '], pend(S.date ? dayLong(S.date).replace(/^./, (x) => x.toLowerCase()) : '', 'o dia que você escolher'), [0, ', às '], pend(S.time, 'o horário'), [0, '?\n']);
    if (S.note.trim()) parts.push([0, S.note.trim() + '\n']);
    parts.push([0, 'Fico aguardando. Obrigado(a)!']);
    return parts;
  }
  function paintPreview() {
    const box = root.querySelector('.bkc-msg-t'); if (!box) return;
    box.replaceChildren(...cartaText().map(([ph, t]) => ph ? h('em', null, t) : document.createTextNode(t)));
  }
  function validate() {
    if (hasServices && !S.service) return ['svc', 'Escolha o serviço.'];
    if (!S.date) return ['day', 'Escolha o dia.'];
    if (!S.time) return ['day', 'Escolha o horário.'];
    if (!S.name.trim()) return ['name', 'Digite seu nome.'];
    if (S.phone.replace(/\D/g, '').length < 10) return ['phone', 'Digite seu WhatsApp com DDD.'];
    return null;
  }

  function renderCarta() {
    const nx = S.next;
    const q = (n, title, opt) => h('div', { class: 'bkc-q' }, h('span', { class: 'bkc-n' }, String(n)), h('h2', null, title), opt ? h('small', null, opt) : null);
    const days = nx && nx.days ? nx.days : [];
    const sel = days.find((d) => d.date === S.date);
    const dayStrip = h('div', { class: 'bkc-days', role: 'group', 'aria-label': 'Dias' }, !nx ? h('div', { class: 'bkw-loading' }, h('span', { class: 'bkw-spin' }), 'Procurando dias livres…')
      : days.map((d) => h('button', { type: 'button', class: 'bkc-day ' + d.s + (S.date === d.date ? ' sel' : ''), disabled: d.s === 'open' ? null : true, 'aria-pressed': S.date === d.date ? 'true' : 'false', title: d.why || null,
        onclick: () => { S.date = d.date; S.time = ''; S.err = ''; render(); const tp = root.querySelector('.bkc-times'); if (tp) tp.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } },
        h('small', null, relDay(d.date) === 'Hoje' || relDay(d.date) === 'Amanhã' ? relDay(d.date) : WD[new Date(d.date + 'T12:00:00').getDay()]), h('b', null, String(Number(d.date.slice(8)))), h('span', null, d.s === 'open' ? MONTHS[Number(d.date.slice(5, 7)) - 1].slice(0, 3) : d.s === 'full' ? 'lotado' : d.s === 'holiday' ? 'feriado' : 'fechado'))));
    const times = h('div', { class: 'bkc-times' }, !S.date ? h('p', { class: 'bkw-note left' }, 'Escolha um dia para ver os horários livres.')
      : nx && nx.free ? h('label', { class: 'bkw-field' }, h('span', { class: 'bkc-sub' }, 'Que horas?'), h('input', { type: 'time', value: S.time, oninput: (e) => { S.time = e.target.value; paintPreview(); } }))
      : sel ? [h('p', { class: 'bkc-lbl' }, 'Que horas? ', h('span', null, dayLong(S.date) + (nx.duration ? ' · ' + durFmt(nx.duration) : ''))), ...timeGroups(sel.times, sel.lunch, (t) => { S.time = t; S.err = ''; render(); })] : null);
    const TX = D.texts || {};
    const name = h('input', { name: 'name', autocomplete: 'name', maxlength: '80', placeholder: TX.q2ph || 'Seu nome', value: S.name, oninput: (e) => { S.name = e.target.value; paintPreview(); } });
    const phone = h('input', { name: 'phone', inputmode: 'tel', autocomplete: 'tel', maxlength: '20', placeholder: '(67) 99999-9999', value: S.phone, oninput: (e) => { S.phone = e.target.value; } });
    const note = h('textarea', { name: 'note', rows: '3', maxlength: '300', placeholder: TX.q4ph || 'Ex.: se esse horário não der, também posso no fim da tarde.', oninput: (e) => { S.note = e.target.value; paintPreview(); } }); note.value = S.note;
    const thenWa = SS.thenWa !== false;
    let n = 1;
    root.replaceChildren(h('div', { class: 'bkc-body' },
      hasServices ? h('section', { class: 'bkc-sec', 'data-k': 'svc' }, q(n++, TX.q1 || 'O que você quer fazer?'), h('div', { class: 'bkc-svc' + (D.plain ? ' plain' : '') }, svcChips('bkc-opt'))) : null,
      h('section', { class: 'bkc-sec', 'data-k': 'name' }, q(n++, TX.q2 || 'Como posso te chamar?'), h('label', { class: 'bkw-field' }, h('span', { class: 'sr' }, 'Seu nome'), name), h('label', { class: 'bkw-field', 'data-k': 'phone' }, h('span', { class: 'bkc-sub' }, 'Seu WhatsApp'), phone)),
      h('section', { class: 'bkc-sec', 'data-k': 'day' }, q(n++, TX.q3 || 'Qual dia fica melhor pra você?'), hasServices && !S.service ? h('p', { class: 'bkw-note left' }, 'Escolha primeiro ' + (D.plain ? 'o que você quer' : 'o serviço: assim mostramos só os horários em que ele cabe') + '.') : [nx && nx.free ? h('p', { class: 'bkc-sub' }, 'Que dia?') : null, dayStrip, times]),
      h('section', { class: 'bkc-sec' }, q(n++, TX.q4 || 'Quer contar mais alguma coisa?', '(se quiser)'), h('label', { class: 'bkw-field' }, h('span', { class: 'sr' }, 'Observação'), note)),
      h('div', { class: 'bkc-msg' }, h('p', { class: 'bkc-msg-h' }, thenWa ? (TX.msgHead || 'Olha como vai chegar pra mim') : 'Seu pedido'), h('p', { class: 'bkc-msg-t' })),
      S.err ? h('p', { class: 'bkw-err', role: 'alert' }, S.err) : null,
      h('button', { type: 'button', class: 'bkw-main bkc-send', disabled: S.busy ? true : null, onclick: () => {
        const bad = validate();
        if (bad) { S.err = bad[1]; render(); const el = root.querySelector('[data-k=' + bad[0] + ']'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); const inp = el && el.querySelector('input'); if (inp && (bad[0] === 'name' || bad[0] === 'phone')) setTimeout(() => inp.focus(), 300); return; }
        submit();
      } }, S.busy ? 'Enviando…' : thenWa ? [svg(IC.wa, 20), TX.button || 'Enviar pra ' + (D.first || 'mim') + ' no WhatsApp'] : [svg(IC.check, 20), TX.button || 'Enviar pedido de horário']),
      h('p', { class: 'bkw-note' }, TX.foot || (thenWa ? 'Assim que eu receber, te respondo no WhatsApp para confirmar seu horário.' : 'Vou te chamar no WhatsApp para confirmar seu horário.'))));
    paintPreview();
  }

  function renderRapido() {
    const nx = S.next;
    const out = [];
    if (hasServices) out.push(h('div', { class: 'bkr-svc', role: 'group', 'aria-label': 'Serviço' }, SERV.map((sv) => h('button', { type: 'button', class: 'bkr-chip' + (S.service === sv.name ? ' on' : ''), 'aria-pressed': S.service === sv.name ? 'true' : 'false', onclick: () => pickService(sv.name) }, sv.name, h('small', null, durFmt(sv.duration))))));
    if (!nx) out.push(h('div', { class: 'bkw-loading' }, h('span', { class: 'bkw-spin' }), 'Procurando horários livres…'));
    else if (nx.free) {
      out.push(h('p', { class: 'bkw-note' }, 'Escolha o dia e o horário que preferir.'), h('div', { class: 'bkr-form' }, h('label', { class: 'bkw-field' }, 'Dia', h('input', { type: 'date', min: todayISO(), value: S.date, oninput: (e) => { S.date = e.target.value; } })), h('label', { class: 'bkw-field' }, 'Horário', h('input', { type: 'time', value: S.time, oninput: (e) => { S.time = e.target.value; } })), h('button', { type: 'button', class: 'bkw-main', onclick: () => { if (S.date && S.time) { S.sheet = true; render(); } } }, 'Continuar')));
    } else {
      const open = (nx.days || []).filter((d) => d.s === 'open' && d.times.length);
      if (!open.length) out.push(h('div', { class: 'bkw-empty' }, 'Sem horários livres nos próximos dias. Fale pelo WhatsApp.'));
      open.forEach((d) => out.push(h('section', { class: 'bkr-day' }, h('h2', null, h('b', null, relDay(d.date)), h('span', null, shortDay(d.date).split(', ')[1]), h('small', null, d.times.length + (d.times.length > 1 ? ' livres' : ' livre'))),
        h('div', { class: 'bkw-times' }, d.times.map((t) => h('button', { type: 'button', class: 'bkw-t' + (S.date === d.date && S.time === t ? ' sel' : ''), onclick: () => { S.date = d.date; S.time = t; S.err = ''; S.sheet = true; render(); } }, t))))));
      if ((S.nDays || 21) < 31) out.push(h('button', { type: 'button', class: 'bkw-ghost', onclick: () => { S.nDays = 31; loadNext(31); } }, 'Ver mais dias'));
    }
    if (S.sheet && S.date && S.time) {
      const nm = h('input', { name: 'name', autocomplete: 'name', maxlength: '80', value: S.name, oninput: (e) => { S.name = e.target.value; } });
      const ph = h('input', { name: 'phone', inputmode: 'tel', autocomplete: 'tel', maxlength: '20', placeholder: '(67) 99999-9999', value: S.phone, oninput: (e) => { S.phone = e.target.value; } });
      const nt = h('textarea', { name: 'note', rows: '2', maxlength: '300', oninput: (e) => { S.note = e.target.value; } }); nt.value = S.note;
      const thenWa = SS.thenWa !== false;
      const closeSheet = () => { S.sheet = false; S.err = ''; render(); };
      out.push(h('div', { class: 'bkr-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Confirmar horário', onclick: (e) => { if (e.target.classList.contains('bkr-sheet')) closeSheet(); } },
        h('div', { class: 'bkr-sheet-c' },
          h('div', { class: 'bkr-sheet-h' }, h('div', null, h('b', null, relDay(S.date) + ', ' + shortDay(S.date).split(', ')[1] + ' às ' + S.time), S.service ? h('small', null, S.service + (S.duration ? ' · ' + durFmt(S.duration) : '')) : null), h('button', { type: 'button', class: 'bkw-iconbtn', 'aria-label': 'Fechar', onclick: closeSheet }, svg(IC.x, 20))),
          h('label', { class: 'bkw-field' }, 'Seu nome', nm), h('label', { class: 'bkw-field' }, 'Seu WhatsApp', ph), h('label', { class: 'bkw-field' }, h('span', null, 'Observação ', h('em', null, '(opcional)')), nt),
          S.err ? h('p', { class: 'bkw-err', role: 'alert' }, S.err) : null,
          h('button', { type: 'button', class: 'bkw-main', disabled: S.busy ? true : null, onclick: () => { const bad = validate(); if (bad) { S.err = bad[1]; render(); return; } submit(); } }, S.busy ? 'Enviando…' : thenWa ? [svg(IC.wa), 'Confirmar e abrir WhatsApp'] : [svg(IC.check), 'Confirmar horário']))));
    }
    root.replaceChildren(h('div', { class: 'bkr-body' }, out));
    if (S.sheet) { const f = root.querySelector('.bkr-sheet input'); if (f && !S.name) setTimeout(() => f.focus(), 60); }
  }

  if (inline && (D.model === 'carta' || D.model === 'rapido')) {
    track('booking_open', 'link ' + D.model + (D.preset ? ': ' + D.preset : ''));
    const pre = findService(D.preset);
    if (pre) { S.service = pre.name; S.duration = pre.duration; }
    else if (D.model === 'rapido' && SERV.length) { S.service = SERV[0].name; S.duration = SERV[0].duration; }
    if (!hasServices || S.service) loadNext(); else render();
  } else if (inline) {
    track('booking_open', D.preset ? 'link: ' + D.preset : 'link');
    const pre = findService(D.preset);
    if (pre) { S.service = pre.name; S.duration = pre.duration; S.presetLocked = false; }
    S.step = S.service ? 1 : firstStep();
    go(S.step);
  }
})();
