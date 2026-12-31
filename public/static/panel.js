/* Painel do assinante */
(function () {
  const $app = document.getElementById('app');
  const BRAND = $app.dataset.brand || 'ssite';
  const S = { me: null, cfg: null, saved: '', dirty: false, media: null, page: 'inicio', statDays: 30, bkFilter: '' };

  /* ---------- utilidades ---------- */
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'style') el.setAttribute('style', v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return el;
  };
  const icon = (d, size = 20) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = d; return s; };
  const IC = {
    spark: '<path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M19 15l.8 2 2 .8-2 .8L19 21l-.8-2.4-2-.8 2-.8z"/>',
    gauge: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z"/>',
    click: '<path d="M9 9l11 4-5 2-2 5z"/><path d="M5 3v3M3 5h3M7.5 7.5L5.5 5.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    down: '<path d="M12 5v14M5 12l7 7 7-7"/>',
    left: '<path d="M15 18l-6-6 6-6"/>',
    right: '<path d="M9 18l6-6-6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    desk: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    palette: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.2" fill="currentColor"/><circle cx="12" cy="7.5" r="1.2" fill="currentColor"/><circle cx="16" cy="10" r="1.2" fill="currentColor"/>',
    star: '<path d="M12 3l2.6 5.6 6.1.6-4.6 4.1 1.3 6L12 16.3 6.6 19.3l1.3-6L3.3 9.2l6.1-.6z"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    tag: '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    quote: '<path d="M7 7h4v6H5v-2a4 4 0 0 1 2-4zM15 7h4v6h-6v-2a4 4 0 0 1 2-4z"/>',
    pin: '<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    wave: '<path d="M2 12c3-4 5-4 8 0s5 4 8 0 3-2 4-2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/>',
    arrowUR: '<path d="M7 17L17 7M8 7h9v9"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1"/>',
  };
  const api = async (url, opts = {}) => {
    const r = await fetch(url, { ...opts, headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) } });
    if (r.status === 401) { location.href = '/entrar'; throw new Error('Sessão expirada'); }
    const ct = r.headers.get('Content-Type') || '';
    const data = ct.includes('json') ? await r.json() : await r.text();
    if (!r.ok) throw new Error((data && data.error) || 'Algo deu errado.');
    return data;
  };
  let toastT;
  const toast = (msg, bad) => {
    let t = document.querySelector('.toast'); if (!t) { t = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(t); }
    t.textContent = msg; t.className = 'toast show' + (bad ? ' bad' : '');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  };
  const fmtDate = (iso) => iso ? iso.slice(0, 10).split('-').reverse().join('/') : '';
  const phoneFmt = (p) => { p = String(p || '').replace(/\D/g, ''); if (p.startsWith('55') && p.length >= 12) p = p.slice(2); return p.length >= 10 ? `(${p.slice(0, 2)}) ${p.slice(2, p.length - 4)}-${p.slice(-4)}` : p; };
  const waNum = (p) => { p = String(p || '').replace(/\D/g, ''); return p.startsWith('55') ? p : '55' + p; };
  const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
  const set = (obj, path, val) => { const ks = path.split('.'); let o = obj; ks.slice(0, -1).forEach((k) => { if (o[k] == null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }); o[ks[ks.length - 1]] = val; };

  function pwStrength(v) {
    if (!v) return null;
    if (v.length < 4) return ['Muito curta', '#D64545', 15];
    let sc = 0;
    if (v.length >= 6) sc++; if (v.length >= 8) sc++;
    if (/[a-zA-Z]/.test(v) && /\d/.test(v)) sc++;
    if (/[^a-zA-Z0-9]/.test(v) || (/[a-z]/.test(v) && /[A-Z]/.test(v))) sc++;
    if (/^(\d)\1+$/.test(v) || /^(0123|1234|2345|3456|4567|5678|6789)/.test(v)) sc = 0;
    return sc <= 1 ? ['Senha fraca · misture letras e números', '#D64545', 33] : sc === 2 ? ['Senha média', '#D99A1E', 66] : ['Senha forte', '#2E9E5B', 100];
  }

  /* ---------- app instalável (PWA) ---------- */
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installEvt = null;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; document.querySelectorAll('[data-install]').forEach((b) => { b.hidden = false; }); });
  window.addEventListener('appinstalled', () => { installEvt = null; document.querySelectorAll('[data-install]').forEach((b) => { b.hidden = true; }); toast('App instalado! Procure o ícone na sua tela inicial.'); });
  async function installApp() {
    if (installEvt) {
      installEvt.prompt();
      const r = await installEvt.userChoice.catch(() => null);
      if (r && r.outcome === 'accepted') installEvt = null;
      return;
    }
    tutorial('install');
  }
  const installBtn = (cls = 'btn btn-sky btn-sm') => h('button', { type: 'button', class: cls, 'data-install': '', hidden: isStandalone(), onclick: installApp }, icon(IC.download, 16), 'Instalar app');

  /* ---------- estrutura ---------- */
  const NAV = [['inicio', 'Início', IC.home], ['agendamentos', 'Agendamentos', IC.cal], ['pagina', 'Editar página', IC.edit], ['midia', 'Fotos e vídeos', IC.img], ['conta', 'Minha conta', IC.user]];
  let pendingCount = 0;
  // a conta principal do S-Site (master) ganha a aba Prévias, para mostrar a página com o nome de quem ela quer conquistar
  const navItems = () => (S.me?.master ? [...NAV.slice(0, 3), ['previas', 'Prévias', IC.spark], ...NAV.slice(3)] : NAV);

  const brToday = () => new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
  const initialsOf = (n) => String(n || '?').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  // Bolinha com a foto da página (ou as iniciais, se ainda não tiver foto)
  const avatarBox = (src, text, cls, attrs = {}) => src
    ? h('span', { class: cls + ' has-img', 'aria-hidden': 'true', ...attrs }, h('img', { src, alt: '', loading: 'lazy', decoding: 'async' }))
    : h('span', { class: cls, 'aria-hidden': 'true', ...attrs }, text);
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

  /* ---------- várias páginas na mesma conta ---------- */
  async function loadPages() { try { S.pages = await api('/api/pages?days=' + S.statDays); } catch (_) { S.pages = null; } }
  async function switchPage(id) {
    if (S.dirty && !confirm('Você tem alterações não publicadas. Trocar de página mesmo assim?')) return;
    await api('/api/pages/switch', { method: 'POST', body: JSON.stringify({ id }) });
    S.cfg = null; S.saved = ''; S.dirty = false; S.media = null;
    await loadMe(); await loadPages();
    try { const b = await api('/api/bookings'); S.bk = b.bookings || []; pendingCount = (b.counts || {}).novo || 0; } catch (_) {}
    toast('Agora você está em: ' + S.me.business_name);
    route(true);
  }
  function pageSwitcher() {
    const P = S.pages;
    if (!P || (P.pages.length < 2 && P.max < 2)) return null;
    const cur = P.pages.find((x) => x.id === P.current) || P.pages[0];
    const menu = h('div', { class: 'pg-menu', role: 'menu' },
      P.pages.map((x) => h('button', { type: 'button', role: 'menuitemradio', 'aria-checked': String(x.id === P.current), class: 'pg-item', onclick: () => { det.open = false; if (x.id !== P.current) switchPage(x.id); } },
        avatarBox(x.avatar, initialsOf(x.business_name), 'av' + (x.id === P.current ? '' : ' dark')), h('span', { class: 'pg-t' }, h('b', {}, x.business_name), h('small', {}, x.slug)), x.pending ? h('span', { class: 'count-s' }, x.pending) : null)),
      h('button', { type: 'button', class: 'pg-add', role: 'menuitem', onclick: () => { det.open = false; addPageDialog(); } }, icon(IC.plus, 16), `Adicionar página (${P.pages.length}/${P.max})`));
    const det = h('details', { class: 'pg-sw' }, h('summary', { 'aria-label': 'Trocar de página' }, avatarBox(cur.avatar, initialsOf(cur.business_name), 'av'), h('span', { class: 'pg-cur' }, cur.business_name), icon(IC.chev, 16)), menu);
    document.addEventListener('click', (e) => { if (det.open && !det.contains(e.target)) det.open = false; });
    return det;
  }
  async function addPageDialog() {
    const P = S.pages || { pages: [], max: 1 };
    const close = () => { modal.remove(); document.removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    let body;
    if (P.pages.length >= P.max) {
      body = [h('p', { style: 'margin:0' }, P.max > 1 ? `Você já usa as ${P.max} páginas do seu plano.` : 'O plano Simples tem 1 página.'),
        h('p', { class: 'muted', style: 'margin:0' }, 'Para ter mais páginas na mesma conta, ative o plano Completo.'),
        h('div', { class: 'row', style: 'justify-content:flex-end;gap:8px' }, h('button', { class: 'btn btn-line', type: 'button', onclick: close }, 'Fechar'),
          S.support ? h('a', { class: 'btn btn-main', href: `https://wa.me/${S.support}?text=${encodeURIComponent('Olá! Quero o plano Completo para ter mais páginas na conta ' + S.me.account_username + '.')}`, target: '_blank', rel: 'noopener' }, 'Falar com o suporte') : null)];
    } else {
      if (!S.templates) { try { S.templates = (await api('/api/templates')).templates; } catch (_) { S.templates = []; } }
      const slugify = (v) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
      const nm = h('input', { id: 'np_name', type: 'text', maxlength: 80, placeholder: 'Ex.: Barbearia do Zé' });
      const sl = h('input', { id: 'np_slug', type: 'text', maxlength: 30, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
      const prev = h('b', {}, '—'), msg = h('small', { 'aria-live': 'polite' }), err = h('p', { class: 'err', role: 'alert', style: 'margin:0;color:var(--neg)' });
      let touched = false, t0, tpl = (S.templates[0] || {}).id;
      const show = () => { const v = slugify(sl.value) || 'seunegocio'; prev.textContent = S.root ? `${v}.${S.root}` : `${location.host}/s/${v}`; clearTimeout(t0); const q = slugify(sl.value); if (!q) { msg.textContent = ''; return; } t0 = setTimeout(async () => { const r = await fetch('/api/slug-check?s=' + encodeURIComponent(q)).then((x) => x.json()).catch(() => null); if (r) { msg.textContent = r.available ? 'Disponível!' : r.reason; msg.style.color = r.available ? 'var(--pos)' : 'var(--neg)'; } }, 250); };
      nm.addEventListener('input', () => { if (!touched) { sl.value = slugify(nm.value); show(); } });
      sl.addEventListener('input', () => { touched = true; show(); });
      const tplGrid = h('div', { class: 'tpl-grid', role: 'radiogroup', 'aria-label': 'Modelo' });
      const drawTpl = () => tplGrid.replaceChildren(...S.templates.map((x) => h('button', { type: 'button', class: 'tpl', role: 'radio', 'aria-checked': String(x.id === tpl), onclick: () => { tpl = x.id; drawTpl(); } }, h('span', { class: 'tpl-img' }, h('img', { src: x.thumb, alt: '' })), h('b', {}, x.name))));
      drawTpl();
      const create = h('button', { class: 'btn btn-main', type: 'button', onclick: async () => {
        err.textContent = '';
        if (!nm.value.trim()) { err.textContent = 'Digite o nome da página.'; nm.focus(); return; }
        create.disabled = true;
        try { await api('/api/pages', { method: 'POST', body: JSON.stringify({ business_name: nm.value, slug: slugify(sl.value || nm.value), template: tpl }) }); close(); S.cfg = null; S.media = null; await loadMe(); await loadPages(); toast('Página criada! Agora é só personalizar.'); location.hash = '#pagina'; route(true); }
        catch (x) { err.textContent = x.message; create.disabled = false; }
      } }, 'Criar página');
      body = [h('p', { class: 'muted', style: 'margin:0' }, `Página ${P.pages.length + 1} de ${P.max}. Ela usa o mesmo login, e você troca entre as páginas no topo do painel.`),
        h('div', { class: 'f' }, h('label', { for: 'np_name' }, 'Nome da nova página'), nm),
        h('div', { class: 'f' }, h('label', { for: 'np_slug' }, 'Link da página'), h('div', { class: 'slug-row' }, sl, S.root ? h('span', { class: 'slug-sfx' }, '.' + S.root) : null), h('span', { class: 'url-prev' }, 'Vai ficar: ', prev), msg),
        S.templates.length ? h('div', { class: 'f' }, h('span', {}, 'Modelo'), tplGrid) : null,
        err, h('div', { class: 'row', style: 'justify-content:flex-end;gap:8px' }, h('button', { class: 'btn btn-line', type: 'button', onclick: close }, 'Cancelar'), create)];
      setTimeout(() => nm.focus(), 50);
    }
    const modal = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'npT', onclick: (e) => { if (e.target === modal) close(); } },
      h('div', { class: 'modal-card', style: 'max-width:560px' }, h('div', { class: 'modal-h' }, h('h2', { id: 'npT' }, 'Adicionar página'), h('button', { class: 'tbtn', type: 'button', 'aria-label': 'Fechar', onclick: close }, icon(IC.x, 16))), ...body.filter(Boolean)));
    document.addEventListener('keydown', esc);
    document.body.append(modal);
  }

  function layout(content) {
    const today = brToday();
    const todays = (S.bk || []).filter((b) => b.date === today && b.status !== 'cancelado').sort((a, b) => String(a.time).localeCompare(String(b.time)));
    const [, mo, d] = today.split('-');
    const agenda = h('div', { class: 'agenda' },
      h('span', { class: 'agenda-t' }, 'Sua agenda'),
      h('span', { class: 'agenda-d' }, icon(IC.cal, 14), `${Number(d)} ${MESES[Number(mo) - 1]}`),
      todays.length
        ? h('div', { class: 'agenda-line', role: 'list', 'aria-label': 'Atendimentos de hoje' }, todays.map((b) => h('a', { href: '#agendamentos', role: 'listitem', class: 'slot' + (b.status === 'concluido' ? ' done' : '') }, h('span', { class: 'av', 'aria-hidden': 'true' }, initialsOf(b.client_name)), `${b.time || '--:--'} · ${b.client_name.split(' ')[0]}`)))
        : h('div', { class: 'agenda-line empty' }, 'Nenhum atendimento marcado para hoje'),
      h('a', { class: 'agenda-go', href: '#agendamentos', 'aria-label': 'Ver todos os agendamentos' }, icon(IC.right, 18)));
    const top = h('header', { class: 'ws-top' },
      h('a', { href: '#conta', class: 'ws-logo' + (S.me.avatar ? ' has-img' : ''), 'aria-label': 'Foto e dados da página', title: 'Trocar foto' }, S.me.avatar ? h('img', { src: S.me.avatar, alt: '' }) : BRAND.slice(0, 1).toUpperCase()),
      pageSwitcher(),
      agenda,
      h('div', { class: 'top-icons' },
        installBtn('btn btn-lime btn-sm install-top'),
        h('a', { href: '#agendamentos', class: 'circle', 'aria-label': pendingCount ? pendingCount + ' agendamentos novos' : 'Agendamentos', title: 'Agendamentos' }, icon(IC.bell, 19), pendingCount ? h('span', { class: 'dot' }) : null)));
    const side = h('nav', { class: 'side', 'aria-label': 'Menu do painel' },
      navItems().map(([id, label, ic]) => h('a', { href: '#' + id, class: 'navi', 'aria-label': label, 'aria-current': S.page === id ? 'page' : null }, icon(ic, 20), h('span', { class: 'lbl', 'aria-hidden': 'true' }, label), id === 'agendamentos' && pendingCount ? h('span', { class: 'count', 'aria-label': pendingCount + ' novos' }, pendingCount) : null)),
      h('div', { class: 'side-foot' },
        h('a', { href: S.me.url, target: '_blank', rel: 'noopener', class: 'navi', 'aria-label': 'Ver minha página' }, icon(IC.eye, 20), h('span', { class: 'lbl', 'aria-hidden': 'true' }, 'Ver minha página')),
        h('button', { class: 'navi', 'aria-label': 'Sair', onclick: logout }, icon(IC.out, 20), h('span', { class: 'lbl', 'aria-hidden': 'true' }, 'Sair'))));
    const main = h('main', { class: 'main', id: 'main' });
    const st = S.me.state;
    if (st === 'trial') {
      const left = Math.max(0, Math.ceil((new Date(S.me.trial_ends) - Date.now()) / 86400000));
      main.append(h('div', { class: 'banner info' }, h('span', {}, `Você está no teste grátis: falta${left === 1 ? '' : 'm'} ${left} dia${left === 1 ? '' : 's'}.`), h('a', { href: '#conta', class: 'btn btn-line btn-sm' }, 'Ver plano')));
    } else if (st === 'expired' || st === 'blocked') {
      main.append(h('div', { class: 'banner' }, h('span', {}, st === 'expired' ? 'Seu teste grátis terminou e sua página está fora do ar. Ative seu plano para voltar.' : 'Sua conta está bloqueada e a página está fora do ar. Fale com o suporte.'), h('a', { href: '#conta', class: 'btn btn-line btn-sm' }, 'Ativar plano')));
    }
    main.append(content);
    $app.replaceChildren(h('div', { class: 'app' }, top, side, main));
  }

  async function logout() { await api('/api/logout', { method: 'POST' }).catch(() => {}); location.href = '/'; }

  function topline(title, sub, ...right) {
    return h('div', { class: 'topline' }, h('div', {}, h('h1', {}, title), sub ? h('p', { class: 'sub' }, sub) : null), h('div', { class: 'topright' }, ...right));
  }

  /* ---------- Início (métricas) ---------- */
  // Páginas do tipo "mural de casamento": atalhos para o painel do mural, o telão e a página do convidado
  function muralCard() {
    const u = S.me.url;
    const tile = (href, ic, t, d, main) => h('a', { class: 'mural-tile' + (main ? ' mt-main' : ''), href, target: main ? null : '_blank', rel: 'noopener' }, h('span', { class: 'mt-ic' }, ic), h('b', {}, t), h('small', {}, d));
    return h('section', { class: 'card mural-card' },
      h('h2', {}, 'Mural do casamento'),
      h('p', { class: 'muted', style: 'margin:0 0 14px' }, 'Os convidados mandam recados e fotos pelo link (ou QR Code) e tudo aparece no telão da festa.'),
      h('div', { class: 'mural-tiles' },
        tile('/painel/mural', '💌', 'Painel do mural', 'Aprovar recados, efeitos do telão, QR Code e livro em PDF', true),
        tile(u + '/telao', '📺', 'Abrir telão', 'No notebook ligado à TV ou projetor'),
        tile(u, '📱', 'Página do convidado', u.replace(/^https?:\/\//, ''))));
  }

  // Páginas do tipo "telão de live": link do telão (transmissão) e link secreto do controle
  function liveCard() {
    const box = h('section', { class: 'card mural-card' },
      h('h2', {}, 'Telão da live'),
      h('p', { class: 'muted', style: 'margin:0 0 14px' }, 'O telão mostra o nome de quem mandou presente, com efeitos e emojis. Você (ou um ajudante) manda os nomes pelo controle, no celular.'));
    const tiles = h('div', { class: 'mural-tiles' }, h('p', { class: 'muted' }, 'Carregando…'));
    box.append(tiles);
    const copy = async (txt, msg) => { try { await navigator.clipboard.writeText(txt); toast(msg); } catch (_) { prompt('Copie o link:', txt); } };
    const draw = (u) => {
      const tile = (href, ic, t, d, main) => h('a', { class: 'mural-tile' + (main ? ' mt-main' : ''), href, target: '_blank', rel: 'noopener noreferrer' }, h('span', { class: 'mt-ic' }, ic), h('b', {}, t), h('small', {}, d));
      tiles.replaceChildren(
        tile(u.control, '🎮', 'Abrir controle', 'No celular: digite o nome e envie para o telão', true),
        tile(u.wall, '📺', 'Abrir telão', 'No computador da live (TikTok Live Studio ou OBS)'),
        h('div', { class: 'mural-tile' }, h('span', { class: 'mt-ic' }, '🔗'), h('b', {}, 'Links'),
          h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin-top:4px' },
            h('button', { class: 'btn btn-line btn-sm', type: 'button', onclick: () => copy(u.wall, 'Link do telão copiado!') }, 'Copiar telão'),
            h('button', { class: 'btn btn-line btn-sm', type: 'button', onclick: () => copy(u.control, 'Link do controle copiado! Mande só para quem vai ajudar.') }, 'Copiar controle'),
            h('button', { class: 'btn btn-line btn-sm', type: 'button', onclick: async () => {
              if (!confirm('Gerar um link novo de controle?\n\nO link antigo para de funcionar na hora (quem estiver com ele não consegue mais mandar nomes).')) return;
              try { draw(await api('/api/live/admin/key', { method: 'POST' })); toast('Link novo gerado. Abra o controle de novo.'); } catch (x) { toast(x.message, true); }
            } }, 'Gerar novo link'))));
    };
    api('/api/live/admin').then(draw).catch((x) => tiles.replaceChildren(h('p', { class: 'muted' }, x.message)));
    return box;
  }

  async function pageInicio() {
    const box = h('div');
    layout(box);
    const holder = h('p', { class: 'muted' }, 'Carregando…');
    box.append(holder);
    let st, bks;
    try { [st, bks] = await Promise.all([api('/api/stats?days=' + S.statDays), api('/api/bookings')]); } catch (e) { holder.textContent = e.message; return; }
    const prevLen = (S.bk || []).length;
    S.bk = bks.bookings || []; pendingCount = (bks.counts || {}).novo || 0;
    if (prevLen !== S.bk.length) { layout(box); }
    const T = st.totals || {};
    const views = T.view || 0, clicks = (T.whatsapp || 0) + (T.booking_open || 0), bk = T.booking || 0, svc = T.service || 0;
    const today = brToday();
    const todayOf = (type) => (st.daily || []).filter((r) => r.day === today && r.type === type).reduce((a, r) => a + r.n, 0);
    const stat = (n, label, sup) => h('div', { class: 'stat' }, h('b', {}, n.toLocaleString('pt-BR')), h('span', {}, label), sup ? h('sup', { class: 'up', title: 'hoje' }, '+' + sup) : null);
    const head = h('div', { class: 'ws-head' },
      h('h1', {}, 'Painel', h('span', { class: 'o', 'aria-hidden': 'true' })),
      h('a', { class: 'btn btn-main btn-sm', href: S.me.url, target: '_blank', rel: 'noopener' }, icon(IC.eye, 16), 'Ver página'),
      h('div', { class: 'stats', 'aria-label': `Últimos ${st.days} dias` }, stat(views, 'visitas', todayOf('view')), stat(clicks, 'cliques', todayOf('whatsapp') + todayOf('booking_open')), stat(bk, 'agendamentos', todayOf('booking'))));

    // ---- pedidos (cartões com canto recortado) ----
    S.homeFilter = S.homeFilter || 'todos';
    const FIL = { todos: ['Todos', () => true], novo: ['Novos', (b) => b.status === 'novo'], confirmado: ['Confirmados', (b) => b.status === 'confirmado'], hoje: ['Hoje', (b) => b.date === today] };
    const list = S.bk.filter(FIL[S.homeFilter][1]).slice(0, 12);
    const STL = { novo: 'Novo', confirmado: 'Confirmado', concluido: 'Concluído', cancelado: 'Cancelado' };
    const msgFor = (b) => `Olá, ${b.client_name.split(' ')[0]}! Aqui é ${S.me.owner_name.split(' ')[0]}, do ${S.me.business_name}. Confirmando seu horário${b.service ? ' de ' + b.service : ''}${b.date ? ' em ' + fmtDate(b.date) : ''}${b.time ? ' às ' + b.time : ''}.`;
    const lead = (b) => h('div', { class: 'lc notch' },
      h('div', { class: 'nb' },
        h('span', { class: 'av', 'aria-hidden': 'true' }, initialsOf(b.client_name)),
        h('h3', {}, b.client_name), h('p', { class: 'role', style: 'margin:0' }, b.service || 'Serviço a combinar'),
        h('div', { class: 'lead-meta' },
          h('div', {}, h('small', {}, 'Quando'), h('span', { class: 'tagp' }, b.date ? fmtDate(b.date).slice(0, 5) : 'sem data'), b.time ? h('span', { class: 'tagp' }, b.time) : null),
          h('div', { style: 'text-align:right' }, h('small', {}, STL[b.status]), h('span', { class: 'dots ' + b.status, 'aria-label': STL[b.status] }, h('i'), h('i'), h('i'), h('i'), h('i'))))),
      h('a', { class: 'corner', href: `https://wa.me/${waNum(b.client_phone)}?text=${encodeURIComponent(msgFor(b))}`, target: '_blank', rel: 'noopener', 'aria-label': 'Chamar ' + b.client_name + ' no WhatsApp' }, icon(IC.arrowUR, 16)));
    const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Filtrar pedidos' }, Object.entries(FIL).map(([k, [l]]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(S.homeFilter === k), onclick: () => { S.homeFilter = k; pageInicio(); } }, l)));
    const leads = h('section', {},
      h('div', { class: 'sec-t' }, h('h2', {}, 'Pedidos de agendamento'), h('a', { href: '#agendamentos', class: 'cnt' }, `${S.bk.length} pedido${S.bk.length === 1 ? '' : 's'}`), chips),
      list.length ? h('div', { class: 'hscroll' }, list.map(lead)) : h('div', { class: 'empty' }, icon(IC.cal, 34), h('p', { style: 'margin:0' }, S.bk.length ? 'Nada neste filtro.' : 'Os pedidos feitos pela sua página aparecem aqui.')));

    // ---- destaques ----
    const now = new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
    const next = S.bk.filter((b) => ['novo', 'confirmado'].includes(b.status) && b.date && `${b.date} ${b.time || '23:59'}` >= now).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0];
    const nextCard = next
      ? h('div', { class: 'task lime notch' }, h('div', { class: 'nb' },
          h('div', { class: 'task-who' }, h('span', { class: 'av dark', 'aria-hidden': 'true' }, initialsOf(next.client_name)), h('div', {}, h('small', {}, 'Próximo atendimento'), h('b', {}, next.client_name))),
          h('h3', {}, h('span', { class: 'ic' }, icon(IC.cal, 20)), next.service || 'Atendimento'),
          h('p', { class: 'when', style: 'margin:0' }, `${fmtDate(next.date)}${next.time ? ' às ' + next.time : ''}`),
          h('div', { class: 'task-foot' }, h('span', { class: 'status-pill' }, h('span', { class: 'av', style: 'width:24px;height:24px;font-size:10px;background:#111;color:var(--lime)' }, '✓'), STL[next.status]),
            h('a', { class: 'round-dark', href: `https://wa.me/${waNum(next.client_phone)}?text=${encodeURIComponent(msgFor(next))}`, target: '_blank', rel: 'noopener', 'aria-label': 'WhatsApp de ' + next.client_name }, icon(IC.chat, 17)))),
          h('a', { class: 'corner', href: '#agendamentos', 'aria-label': 'Ver agendamentos' }, icon(IC.arrowUR, 16)))
      : h('div', { class: 'task lime notch' }, h('div', { class: 'nb' },
          h('div', { class: 'task-who' }, h('span', { class: 'av dark', 'aria-hidden': 'true' }, initialsOf(S.me.owner_name)), h('div', {}, h('b', {}, 'Próximo atendimento'), h('small', {}, 'Nenhum marcado ainda'))),
          h('h3', {}, h('span', { class: 'ic' }, icon(IC.copy, 20)), 'Divulgue seu link'),
          h('p', { class: 'when', style: 'margin:0' }, 'Coloque na bio do Instagram e mande no WhatsApp.'),
          h('div', { class: 'task-foot' }, h('span', { class: 'status-pill' }, 'Agenda livre'), h('button', { class: 'round-dark', type: 'button', 'aria-label': 'Copiar link', onclick: () => navigator.clipboard.writeText(S.me.url).then(() => toast('Link copiado!')) }, icon(IC.copy, 17)))),
          h('a', { class: 'corner', href: S.me.url, target: '_blank', rel: 'noopener', 'aria-label': 'Abrir minha página' }, icon(IC.arrowUR, 16)));

    // gráfico de visitas
    const days = [];
    for (let i = st.days - 1; i >= 0; i--) days.push(new Date(Date.now() - 4 * 3600e3 - i * 86400e3).toISOString().slice(0, 10));
    const byDay = {}; (st.daily || []).forEach((r) => { if (r.type === 'view') byDay[r.day] = r.n; });
    const vals = days.map((d) => byDay[d] || 0), max = Math.max(1, ...vals), W = 600, H = 110, n = vals.length;
    const pts = vals.map((v, i) => [n === 1 ? W / 2 : (i / (n - 1)) * W, H - 6 - (v / max) * (H - 20)]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('class', 'chart-svg');
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', `Visitas por dia: ${views} em ${st.days} dias`);
    svg.innerHTML = `<path d="${line} L ${W} ${H} L 0 ${H} Z" fill="#CDF56A" opacity=".55"/><path d="${line}" fill="none" stroke="#111" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
    const tip = h('div', { class: 'tip' });
    svg.addEventListener('pointermove', (e) => { const r = svg.getBoundingClientRect(); const i = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))); tip.textContent = `${fmtDate(days[i]).slice(0, 5)} · ${vals[i]} visita${vals[i] === 1 ? '' : 's'}`; tip.style.left = (pts[i][0] / W) * r.width + 'px'; tip.style.top = (pts[i][1] / H) * r.height + 'px'; tip.style.opacity = 1; });
    svg.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
    const periods = h('div', { class: 'periods', role: 'group', 'aria-label': 'Período' }, [[7, '7D'], [30, '30D'], [90, '90D']].map(([d, l]) => h('button', { type: 'button', 'aria-pressed': String(S.statDays === d), onclick: () => { S.statDays = d; pageInicio(); } }, l)));
    const chartCard = h('div', { class: 'task notch' }, h('div', { class: 'nb' },
      h('div', { class: 'task-who' }, h('span', { class: 'ic', style: 'width:34px;height:34px;border-radius:50%;background:#F2F2F2;display:flex;align-items:center;justify-content:center' }, icon(IC.eye, 17)), h('div', {}, h('b', {}, 'Visitas'), h('small', {}, `Últimos ${st.days} dias`))),
      h('div', { class: 'big' }, views.toLocaleString('pt-BR')),
      h('div', { style: 'position:relative;margin-top:auto' }, svg, tip),
      periods),
      h('a', { class: 'corner', href: S.me.url, target: '_blank', rel: 'noopener', 'aria-label': 'Abrir minha página' }, icon(IC.arrowUR, 16)));
    const tops = st.top || []; const tmax = Math.max(1, ...tops.map((t) => t.n));
    const topCard = h('div', { class: 'task notch' }, h('div', { class: 'nb' },
      h('div', { class: 'task-who' }, h('span', { class: 'ic', style: 'width:34px;height:34px;border-radius:50%;background:#F2F2F2;display:flex;align-items:center;justify-content:center' }, icon(IC.click, 17)), h('div', {}, h('b', {}, 'Mais procurados'), h('small', {}, `${svc} cliques em serviços`))),
      tops.length ? h('ul', { class: 'top-list' }, tops.slice(0, 4).map((t) => h('li', {}, h('div', { class: 'tlr' }, h('span', {}, t.label), h('b', {}, t.n)), h('div', { class: 'meter' }, h('span', { style: `width:${(t.n / tmax) * 100}%` }))))) : h('p', { class: 'muted', style: 'margin:0' }, 'Ainda sem cliques em serviços neste período.')),
      h('a', { class: 'corner', href: '#pagina', 'aria-label': 'Editar serviços' }, icon(IC.arrowUR, 16)));
    const highlights = h('section', {}, h('div', { class: 'sec-t' }, h('h2', {}, 'Sua página hoje')), h('div', { class: 'tasks' }, nextCard, chartCard, topCard));

    // ---- cliques por destino (WhatsApp, Mercado Livre, Instagram…) e por botão ----
    const clickSec = (() => {
      const BTN = { capa: 'Botão da capa', final: 'Botão do final', fixo: 'Barra fixa (rodapé da tela)', 'dúvida': 'Link de dúvida', rodapé: 'Rodapé', topo: 'Topo', flutuante: 'Botão flutuante' };
      const nice = (x) => { const k = String(x || '').trim(); return BTN[k.toLowerCase()] || (k ? k.charAt(0).toUpperCase() + k.slice(1) : 'Botão sem nome'); };
      const dest = {};
      (st.clicks || []).forEach((r) => {
        const lb = String(r.label || '');
        const i = lb.indexOf(' · ');
        const d = i > 0 ? lb.slice(0, i).trim() : r.type === 'booking_open' ? 'Agendamento' : r.type === 'instagram' ? 'Instagram' : 'WhatsApp';
        const b = i > 0 ? lb.slice(i + 3) : (lb || (r.type === 'booking_open' ? 'Botão Agendar' : ''));
        const g = dest[d] = dest[d] || { name: d, n: 0, today: 0, btns: {} };
        g.n += r.n; g.today += r.today || 0;
        const key = nice(b);
        const x = g.btns[key] = g.btns[key] || { name: key, n: 0, today: 0 };
        x.n += r.n; x.today += r.today || 0;
      });
      const list = Object.values(dest).sort((a, b) => b.n - a.n);
      if (!list.length) return null;
      const total = list.reduce((a, g) => a + g.n, 0);
      const COL = { 'WhatsApp': '#25D366', 'Mercado Livre': '#FFE600', 'Instagram': '#E1306C', 'Agendamento': '#CDF56A' };
      const pct = (n) => Math.round((n / total) * 100) + '%';
      const bar = h('div', { class: 'ck-bar', role: 'img', 'aria-label': list.map((g) => `${g.name}: ${g.n} cliques (${pct(g.n)})`).join(', ') }, list.map((g) => h('span', { style: `width:${(g.n / total) * 100}%;background:${COL[g.name] || '#B9B9B9'}`, title: `${g.name}: ${g.n}` })));
      const cards = list.map((g) => {
        const btns = Object.values(g.btns).sort((a, b) => b.n - a.n), bm = Math.max(1, ...btns.map((x) => x.n));
        return h('div', { class: 'ck-card' },
          h('div', { class: 'ck-h' }, h('i', { style: `background:${COL[g.name] || '#B9B9B9'}`, 'aria-hidden': 'true' }), h('b', {}, g.name), h('span', { class: 'ck-n' }, g.n.toLocaleString('pt-BR'), h('small', {}, ' cliques · ' + pct(g.n))), g.today ? h('sup', { class: 'up', title: 'hoje' }, '+' + g.today + ' hoje') : null),
          h('ul', { class: 'top-list' }, btns.map((x) => h('li', {}, h('div', { class: 'tlr' }, h('span', {}, x.name), h('b', {}, x.n, x.today ? h('small', { class: 'ck-td' }, ' (+' + x.today + ' hoje)') : null)), h('div', { class: 'meter' }, h('span', { style: `width:${(x.n / bm) * 100}%` }))))));
      });
      return h('section', {}, h('div', { class: 'sec-t' }, h('h2', {}, 'Para onde foram os cliques'), h('span', { class: 'cnt' }, `${total.toLocaleString('pt-BR')} em ${st.days} dias`)),
        h('div', { class: 'ck' }, bar, h('div', { class: 'ck-grid' }, cards)));
    })();

    // ---- resumo escuro ----
    const conv = views ? ((bk / views) * 100).toFixed(1).replace('.', ',') + '%' : '—';
    const summary = h('aside', { class: 'summary', 'aria-label': 'Resumo' },
      h('h2', {}, 'Resumo', h('a', { href: S.me.url, target: '_blank', rel: 'noopener', class: 'circle', style: 'background:#222;color:#fff;width:40px;height:40px', 'aria-label': 'Abrir minha página' }, icon(IC.arrowUR, 16))),
      h('div', { class: 'sum-box' }, h('h3', {}, 'Seu link'),
        h('div', { class: 'linkbox' }, h('a', { href: S.me.url, target: '_blank', rel: 'noopener' }, S.me.url.replace(/^https?:\/\//, '')),
          h('button', { class: 'btn btn-lime btn-sm', type: 'button', onclick: () => navigator.clipboard.writeText(S.me.url).then(() => toast('Link copiado! Cole na bio do Instagram.')) }, 'Copiar'))),
      h('div', { class: 'sum-box' }, h('h3', {}, `Últimos ${st.days} dias`),
        h('ul', { class: 'timeline' },
          h('li', {}, 'Visitas', h('b', {}, views.toLocaleString('pt-BR'))),
          h('li', {}, 'Cliques nos botões', h('b', {}, clicks.toLocaleString('pt-BR'))),
          h('li', {}, 'Cliques em serviços', h('b', {}, svc.toLocaleString('pt-BR'))),
          h('li', {}, 'Agendamentos', h('b', {}, bk.toLocaleString('pt-BR'))),
          h('li', {}, 'Conversão', h('b', {}, conv)))),
      isStandalone() ? null : h('div', { class: 'sum-box' }, h('h3', {}, 'App do painel'), h('p', { style: 'margin:0;color:#aaa;font-size:14px' }, 'Abra com um toque, no celular ou no computador.'), installBtn('btn btn-lime')));

    await loadPages();
    const P = S.pages;
    let pagesSec = null;
    if (P && (P.pages.length > 1 || P.max > 1)) {
      const tot = P.pages.reduce((a, x) => ({ v: a.v + x.views, c: a.c + x.clicks, b: a.b + x.bookings_period }), { v: 0, c: 0, b: 0 });
      const card = (x) => h('div', { class: 'pg-card notch' + (x.id === P.current ? ' cur' : '') },
        h('button', { type: 'button', class: 'nb', onclick: () => { if (x.id !== P.current) switchPage(x.id); }, 'aria-label': (x.id === P.current ? 'Página atual: ' : 'Abrir ') + x.business_name },
          avatarBox(x.avatar, initialsOf(x.business_name), 'av' + (x.id === P.current ? ' dark' : '')),
          h('b', { class: 'pg-name' }, x.business_name), h('small', { class: 'pg-slug' }, x.slug + (x.id === P.current ? ' · aberta agora' : '')),
          h('span', { class: 'pg-nums' }, h('span', {}, h('b', {}, x.views), 'visitas'), h('span', {}, h('b', {}, x.clicks), 'cliques'), h('span', {}, h('b', {}, x.bookings_period), 'agend.')),
          x.pending ? h('span', { class: 'pg-pend' }, `${x.pending} pedido${x.pending > 1 ? 's' : ''} novo${x.pending > 1 ? 's' : ''}`) : null),
        h('a', { class: 'corner', href: x.url, target: '_blank', rel: 'noopener', 'aria-label': 'Abrir ' + x.business_name }, icon(IC.arrowUR, 16)));
      pagesSec = h('section', {},
        h('div', { class: 'sec-t' }, h('h2', {}, 'Suas páginas'), h('span', { class: 'cnt' }, `${P.pages.length} de ${P.max}`), h('span', { class: 'muted small' }, `Todas: ${tot.v} visitas · ${tot.c} cliques · ${tot.b} agendamentos`)),
        h('div', { class: 'hscroll pg-list' }, P.pages.map(card), h('button', { type: 'button', class: 'pg-new', onclick: addPageDialog }, icon(IC.plus, 22), P.pages.length >= P.max ? 'Liberar mais páginas' : 'Adicionar página')));
    }
    holder.replaceWith(
      head, S.me.template === 'mural' ? muralCard() : S.me.template === 'live' ? liveCard() : '',
      st.pending ? h('div', { class: 'banner info' }, h('span', {}, `Você tem ${st.pending} pedido${st.pending > 1 ? 's' : ''} novo${st.pending > 1 ? 's' : ''} para confirmar.`), h('a', { href: '#agendamentos', class: 'btn btn-main btn-sm' }, 'Ver agora')) : '',
      h('div', { class: 'ws-grid' }, h('div', { class: 'ws-col' }, pagesSec, leads, highlights, clickSec), summary));
  }

  /* ---------- Agendamentos: agenda em calendário (Dia / Semana / Mês) e lista ---------- */
  const AG_ST = { novo: 'Novo', confirmado: 'Confirmado', concluido: 'Concluído', cancelado: 'Cancelado' };
  const AG_WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const AG_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const agPad = (n) => String(n).padStart(2, '0');
  const agISO = (d) => d.getFullYear() + '-' + agPad(d.getMonth() + 1) + '-' + agPad(d.getDate());
  const agDate = (iso) => new Date(iso + 'T12:00:00');
  const agAdd = (iso, n) => { const d = agDate(iso); d.setDate(d.getDate() + n); return agISO(d); };
  const agMon = (iso) => { const d = agDate(iso); return agAdd(iso, -((d.getDay() + 6) % 7)); }; // segunda-feira da semana
  const agMin = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const agHM = (n) => agPad(Math.floor(n / 60)) + ':' + agPad(n % 60);
  const agH = (n) => Math.floor(n / 60) + 'h' + (n % 60 ? agPad(n % 60) : '');
  const agWide = () => window.matchMedia('(min-width: 900px)').matches;
  const agSlug = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const AGI = {
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4h-4"/>',
    print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  };

  function agModal(title, kids, { wide } = {}) {
    const close = () => { modal.remove(); document.removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    const id = 'agm' + Math.random().toString(36).slice(2, 7);
    const modal = h('div', { class: 'modal ag-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id, onclick: (e) => { if (e.target === modal) close(); } },
      h('div', { class: 'modal-card', style: `max-width:${wide === 'xl' ? 1040 : wide ? 620 : 480}px` },
        h('div', { class: 'modal-h' }, h('h2', { id }, title), h('button', { class: 'tbtn', type: 'button', 'aria-label': 'Fechar', onclick: close }, icon(IC.x, 20))),
        typeof kids === 'function' ? kids(close) : kids));
    document.addEventListener('keydown', esc);
    document.body.append(modal);
    setTimeout(() => { const f = modal.querySelector('[data-focus]') || modal.querySelector('.tbtn'); if (f) f.focus(); }, 40);
    return close;
  }

  async function pageAgendamentos() {
    const wide = agWide();
    if (!S.agView) S.agView = wide ? 'semana' : 'dia';
    if (S.agView === 'semana' && !wide) S.agView = 'dia';
    if (!S.agDate) S.agDate = brToday();
    const box = h('div', { class: 'ag' }); layout(box);
    box.append(topline('Agenda', null,
      h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: blockDialog }, icon(AGI.lock, 16), 'Bloquear dia'),
      h('button', { type: 'button', class: 'btn btn-main btn-sm', onclick: () => linkDialog() }, icon(AGI.link, 16), 'Link de agendamento')));
    const views = [['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês'], ['lista', 'Lista']].filter(([v]) => v !== 'semana' || wide);
    const tabs = h('div', { class: 'ag-tabs', role: 'tablist', 'aria-label': 'Como ver a agenda' }, views.map(([v, l]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(S.agView === v), class: 'ag-tab', onclick: () => { S.agView = v; pageAgendamentos(); } }, l)));
    if (S.agView === 'lista') { box.append(tabs); const holder = h('div'); box.append(holder); return agList(holder); }

    // período carregado: semana (Dia/Semana) ou o mês inteiro em semanas completas
    const v = S.agView;
    let from, to;
    if (v === 'mes') { const f = S.agDate.slice(0, 8) + '01'; from = agMon(f); const last = agDate(f); last.setMonth(last.getMonth() + 1, 0); to = agAdd(agMon(agISO(last)), 6); }
    else { from = agMon(S.agDate); to = agAdd(from, 6); }
    const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    const label = cap(v === 'mes' ? AG_MES[agDate(S.agDate).getMonth()] + ' ' + agDate(S.agDate).getFullYear()
      : v === 'dia' ? AG_WD[agDate(S.agDate).getDay()] + ', ' + agDate(S.agDate).getDate() + ' de ' + AG_MES[agDate(S.agDate).getMonth()]
      : (() => { const a = agDate(from), b = agDate(to); return a.getDate() + (a.getMonth() !== b.getMonth() ? ' ' + AG_MES[a.getMonth()].slice(0, 3) : '') + ' – ' + b.getDate() + ' ' + AG_MES[b.getMonth()].slice(0, 3) + ' ' + b.getFullYear(); })());
    const move = (n) => { S.agDate = v === 'mes' ? (() => { const d = agDate(S.agDate.slice(0, 8) + '01'); d.setMonth(d.getMonth() + n); return agISO(d); })() : agAdd(S.agDate, v === 'semana' ? 7 * n : n); pageAgendamentos(); };
    const isToday = v === 'mes' ? S.agDate.slice(0, 7) === brToday().slice(0, 7) : v === 'semana' ? agMon(brToday()) === from : S.agDate === brToday();
    const bar = h('div', { class: 'ag-bar' },
      h('div', { class: 'ag-nav' },
        h('button', { type: 'button', class: 'circle ag-arrow', 'aria-label': 'Anterior', onclick: () => move(-1) }, icon(IC.left, 18)),
        h('b', { class: 'ag-label', 'aria-live': 'polite' }, label),
        h('button', { type: 'button', class: 'circle ag-arrow', 'aria-label': 'Próximo', onclick: () => move(1) }, icon(IC.right, 18)),
        h('button', { type: 'button', class: 'btn btn-line btn-sm ag-today', disabled: isToday ? true : null, onclick: () => { S.agDate = brToday(); pageAgendamentos(); } }, 'Hoje')),
      tabs);
    const summary = h('div', { class: 'ag-sum', 'aria-live': 'polite' });
    const stage = h('div', { class: 'ag-stage' }, h('p', { class: 'muted' }, 'Carregando…'));
    const side = h('aside', { class: 'ag-side' });
    box.append(bar, h('div', { class: 'ag-wrap' }, side, h('div', { class: 'ag-main' }, summary, stage)));

    let data;
    try { data = await api(`/api/agenda?from=${from}&to=${to}`); } catch (e) { stage.replaceChildren(h('p', {}, e.message)); return; }
    if (from <= brToday() && to >= brToday()) S.bk = data.bookings;
    S.agServices = data.services;
    S.agBookingOn = data.bookingOn;
    pendingCount = data.bookings.filter((b) => b.status === 'novo' && b.date >= brToday()).length || pendingCount;
    const blockOf = (iso) => data.blocks.find((b) => b.start_date <= iso && b.end_date >= iso) || null;
    const byDay = {};
    data.bookings.forEach((b) => { (byDay[b.date] = byDay[b.date] || []).push(b); });

    agSide(side, data, blockOf);
    // resumo do período mostrado (dia, semana ou mês)
    {
      const inView = data.bookings.filter((b) => (v === 'dia' ? b.date === S.agDate : v === 'mes' ? b.date.slice(0, 7) === S.agDate.slice(0, 7) : true));
      const cnt = (st) => inView.filter((b) => b.status === st).length;
      const act = inView.filter((b) => b.status !== 'cancelado').length;
      const what = v === 'dia' ? (S.agDate === brToday() ? 'hoje' : 'neste dia') : v === 'mes' ? 'neste mês' : 'nesta semana';
      summary.replaceChildren(h('b', {}, act ? `${act} agendamento${act > 1 ? 's' : ''} ${what}` : `Nenhum agendamento ${what}`),
        ...['novo', 'confirmado', 'concluido', 'cancelado'].map((st) => cnt(st) ? h('span', { class: 'ag-sum-i st-' + st }, h('i'), cnt(st) + ' ' + AG_ST[st].toLowerCase() + (cnt(st) > 1 ? 's' : '')) : null).filter(Boolean));
    }
    if (!data.bookingOn) stage.before(h('div', { class: 'banner info ag-off' }, h('span', {}, 'O agendamento pela página está desligado. Os clientes só conseguem marcar quando você ligar em Editar página › Como os clientes falam com você.'), h('a', { href: '#pagina', class: 'btn btn-line btn-sm' }, 'Ligar')));

    if (v === 'mes') stage.replaceChildren(agMonth(from, to, data, byDay, blockOf));
    else {
      const days = v === 'dia' ? [S.agDate] : Array.from({ length: 7 }, (_, i) => agAdd(from, i));
      const strip = v === 'dia' ? h('div', { class: 'ag-strip', role: 'tablist', 'aria-label': 'Dias da semana' }, Array.from({ length: 7 }, (_, i) => {
        const iso = agAdd(from, i), dd = data.days[iso] || {}, n = (byDay[iso] || []).filter((b) => b.status !== 'cancelado').length;
        const off = dd.closed || blockOf(iso);
        return h('button', { type: 'button', role: 'tab', class: 'ag-sd' + (iso === S.agDate ? ' on' : '') + (off ? ' off' : '') + (iso === brToday() ? ' today' : ''), 'aria-selected': String(iso === S.agDate), 'aria-label': `${AG_WD[agDate(iso).getDay()]} ${agDate(iso).getDate()}${n ? ', ' + n + ' agendamento' + (n > 1 ? 's' : '') : ''}`, onclick: () => { S.agDate = iso; pageAgendamentos(); } },
          h('small', {}, AG_WD[agDate(iso).getDay()]), h('b', {}, agDate(iso).getDate()), h('span', { class: 'ag-sd-n' }, n ? String(n) : ''));
      })) : null;
      stage.replaceChildren(...[strip, agGrid(days, data, byDay, blockOf)].filter(Boolean));
    }
  }

  // Grade de horários (Dia ou Semana): cinza = fora do atendimento; cartões coloridos = agendamentos
  function agGrid(days, data, byDay, blockOf) {
    const PX = days.length === 1 ? 1.8 : 1.3; // pixels por minuto
    let g0 = 24 * 60, g1 = 0;
    days.forEach((iso) => {
      const d = data.days[iso] || {};
      if (d.start != null) { g0 = Math.min(g0, d.start); g1 = Math.max(g1, d.end); }
      (byDay[iso] || []).forEach((b) => { const s = agMin(b.time); if (s != null) { g0 = Math.min(g0, s); g1 = Math.max(g1, s + (b.duration || 60)); } });
    });
    if (g1 <= g0) { g0 = 8 * 60; g1 = 19 * 60; }
    g0 = Math.max(0, Math.floor(g0 / 60) * 60); g1 = Math.min(24 * 60, Math.ceil(g1 / 60) * 60);
    const H = (g1 - g0) * PX;
    const y = (m) => (m - g0) * PX;
    const hours = [];
    for (let m = g0; m < g1; m += 60) hours.push(m);
    const head = days.length > 1 ? h('div', { class: 'ag-head' }, h('span', { class: 'ag-gut' }), days.map((iso) => {
      const n = (byDay[iso] || []).filter((b) => b.status !== 'cancelado').length;
      const dd = data.days[iso] || {}, blk = blockOf(iso);
      const tag = blk ? (blk.reason || 'Bloqueado') : dd.kind === 'holiday' ? dd.holiday : dd.closed ? 'Fechado' : dd.holiday || '';
      return h('button', { type: 'button', class: 'ag-hd' + (iso === brToday() ? ' today' : ''), onclick: () => { S.agDate = iso; S.agView = 'dia'; pageAgendamentos(); }, 'aria-label': 'Abrir o dia ' + fmtDate(iso) },
        h('small', {}, AG_WD[agDate(iso).getDay()]), h('b', {}, agDate(iso).getDate()), tag && !n ? h('span', { class: 'ag-hd-n off' }, tag) : n ? h('span', { class: 'ag-hd-n' }, n + ' agend.') : null);
    })) : null;
    const gut = h('div', { class: 'ag-gut', style: `height:${H}px` }, hours.map((m) => h('span', { style: `top:${y(m)}px` }, agHM(m))));
    const cols = days.map((iso) => {
      const d = data.days[iso] || {}, blk = blockOf(iso);
      const col = h('div', { class: 'ag-col' + (iso === brToday() ? ' today' : ''), style: `height:${H}px` });
      hours.forEach((m) => col.append(h('i', { class: 'ag-line', style: `top:${y(m)}px` })));
      const gray = (a, b, txt, cls) => { if (b <= a) return; col.append(h('div', { class: 'ag-off ' + (cls || ''), style: `top:${y(Math.max(a, g0))}px;height:${(Math.min(b, g1) - Math.max(a, g0)) * PX}px` }, txt ? h('span', {}, txt) : null)); };
      if (blk) gray(g0, g1, 'Bloqueado' + (blk.reason ? ': ' + blk.reason : ''), 'full blk');
      else if (d.closed) gray(g0, g1, d.kind === 'holiday' ? 'Feriado: ' + d.holiday : 'Fechado', 'full');
      else if (!d.free && d.start != null) {
        gray(g0, d.start, ''); gray(d.end, g1, '');
        if (d.lunch) gray(d.lunch[0], d.lunch[1], 'Almoço', 'lunch');
      }
      if (d.holiday && !d.closed && !blk) col.append(h('div', { class: 'ag-holtag' }, d.holiday));
      // cartões lado a lado quando se sobrepõem
      const list = (byDay[iso] || []).filter((b) => agMin(b.time) != null).map((b) => ({ b, s: agMin(b.time), e: agMin(b.time) + (b.duration || 60) })).sort((a, b) => a.s - b.s || a.e - b.e);
      let group = [], gEnd = -1;
      const flush = () => { const lanes = []; group.forEach((x) => { let l = lanes.findIndex((end) => end <= x.s); if (l < 0) { l = lanes.length; lanes.push(0); } lanes[l] = x.e; x.lane = l; }); group.forEach((x) => { x.n = lanes.length; }); group = []; };
      list.forEach((x) => { if (x.s >= gEnd) { flush(); gEnd = x.e; } else gEnd = Math.max(gEnd, x.e); group.push(x); });
      flush();
      list.forEach((x) => {
        const b = x.b, hgt = Math.max((x.e - x.s) * PX - 2, 24);
        const size = hgt >= 58 ? 'lg' : hgt >= 38 ? 'md' : 'sm';
        col.append(h('button', {
          type: 'button', class: 'ag-card st-' + b.status + ' ' + size, onclick: () => bookingSheet(b),
          style: `top:${y(x.s) + 1}px;height:${hgt}px;left:calc(${(x.lane / x.n) * 100}% + 2px);width:calc(${100 / x.n}% - 4px)`,
          'aria-label': `${b.time} às ${agHM(x.e)}, ${b.client_name}${b.service ? ', ' + b.service : ''}, ${AG_ST[b.status]}`,
        }, h('span', { class: 'ag-c-t' }, size === 'lg' ? b.time + '–' + agHM(x.e) : b.time, b.source === 'link' ? h('span', { class: 'ag-c-link', title: 'Veio pelo link de agendamento' }, icon(AGI.link, 11)) : null),
          h('b', {}, b.client_name), b.service && (size === 'lg' || (size === 'md' && days.length === 1)) ? h('small', {}, b.service) : null));
      });
      if (iso === brToday()) { const nb = new Date(Date.now() - 4 * 3600e3), nm = nb.getUTCHours() * 60 + nb.getUTCMinutes(); if (nm > g0 && nm < g1) col.append(h('div', { class: 'ag-now', style: `top:${y(nm)}px` })); }
      return col;
    });
    return h('div', { class: 'card ag-grid' + (days.length > 1 ? ' ag-week' : ' ag-day') },
      head, h('div', { class: 'ag-body' }, gut, h('div', { class: 'ag-cols', style: `grid-template-columns:repeat(${days.length},minmax(0,1fr))` }, cols)));
  }

  function agMonth(from, to, data, byDay, blockOf) {
    const cur = S.agDate.slice(0, 7);
    const cells = [];
    for (let iso = from; iso <= to; iso = agAdd(iso, 1)) {
      const d = data.days[iso] || {}, blk = blockOf(iso);
      const list = (byDay[iso] || []).slice().sort((a, b) => String(a.time).localeCompare(String(b.time)));
      const act = list.filter((b) => b.status !== 'cancelado');
      const off = blk || d.closed;
      cells.push(h('button', { type: 'button', class: 'ag-mc' + (iso.slice(0, 7) !== cur ? ' other' : '') + (off ? ' off' : '') + (iso === brToday() ? ' today' : ''), onclick: () => { S.agDate = iso; S.agView = 'dia'; pageAgendamentos(); }, 'aria-label': `${fmtDate(iso)}: ${act.length ? act.length + ' agendamento' + (act.length > 1 ? 's' : '') : 'sem agendamentos'}${blk ? ', bloqueado' : d.closed ? ', fechado' : ''}` },
        h('b', { class: 'ag-mc-d' }, agDate(iso).getDate()),
        blk ? h('small', { class: 'ag-mc-off' }, blk.reason || 'Bloqueado') : d.kind === 'holiday' ? h('small', { class: 'ag-mc-off' }, d.holiday) : null,
        h('span', { class: 'ag-mc-list' }, list.slice(0, 3).map((b) => h('span', { class: 'ag-mc-i st-' + b.status }, h('i', {}), (b.time || '') + ' ' + b.client_name.split(' ')[0]))),
        list.length > 3 ? h('small', { class: 'ag-mc-more' }, '+' + (list.length - 3) + ' mais') : null,
        act.length ? h('span', { class: 'ag-mc-dot', 'aria-hidden': 'true' }, String(act.length)) : null));
    }
    return h('div', { class: 'card ag-month' }, h('div', { class: 'ag-mw' }, ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((w) => h('span', {}, w))), h('div', { class: 'ag-mg' }, cells));
  }

  // Lateral: mini calendário do mês (com marcação nos dias com agendamento), legenda e dias bloqueados
  async function agSide(side, data) {
    if (!S.agMini) S.agMini = S.agDate.slice(0, 7);
    if (S.agMini !== S.agDate.slice(0, 7) && !S.agMiniFree) S.agMini = S.agDate.slice(0, 7);
    S.agMiniFree = false;
    const mini = h('div', { class: 'card ag-mini' });
    const legend = h('div', { class: 'card ag-legend' }, h('b', {}, 'Cores'), ...Object.entries(AG_ST).map(([k, l]) => h('span', { class: 'st-' + k }, h('i'), l)), h('span', { class: 'off' }, h('i'), 'Fora do atendimento'));
    const blocks = h('div', { class: 'card ag-blocks' });
    const wide = agWide();
    const toggle = !wide ? h('button', { type: 'button', class: 'btn btn-line btn-sm ag-mini-tg', 'aria-expanded': String(!!S.agMiniOpen), onclick: () => { S.agMiniOpen = !S.agMiniOpen; mini.hidden = !S.agMiniOpen; toggle.setAttribute('aria-expanded', String(S.agMiniOpen)); } }, icon(IC.cal, 16), 'Escolher data') : null;
    mini.hidden = !wide && !S.agMiniOpen;
    side.replaceChildren(...[toggle, mini, wide ? legend : null, blocks].filter(Boolean));
    const drawMini = async () => {
      const [yy, mm] = S.agMini.split('-').map(Number);
      mini.replaceChildren(h('p', { class: 'muted small' }, '…'));
      let mk = { marks: {}, blocks: [] };
      try { mk = await api('/api/agenda/marks?month=' + S.agMini); } catch (_) {}
      const first = agISO(new Date(yy, mm - 1, 1)), start = agMon(first);
      const cells = [];
      for (let i = 0; i < 42; i++) {
        const iso = agAdd(start, i);
        if (i >= 35 && iso.slice(0, 7) !== S.agMini) break;
        const n = mk.marks[iso] || 0, blk = mk.blocks.some((b) => b.start_date <= iso && b.end_date >= iso);
        cells.push(h('button', { type: 'button', class: 'ag-md' + (iso.slice(0, 7) !== S.agMini ? ' other' : '') + (iso === S.agDate ? ' on' : '') + (iso === brToday() ? ' today' : '') + (blk ? ' blk' : ''), 'aria-label': fmtDate(iso) + (n ? `, ${n} agendamento${n > 1 ? 's' : ''}` : '') + (blk ? ', bloqueado' : ''), onclick: () => { S.agDate = iso; if (S.agView === 'mes' || S.agView === 'lista') S.agView = agWide() ? 'semana' : 'dia'; S.agMiniOpen = false; pageAgendamentos(); } },
          h('span', {}, agDate(iso).getDate()), n ? h('i', { class: 'ag-md-dot', 'aria-hidden': 'true' }) : null));
      }
      const shift = (k) => { const d = new Date(yy, mm - 1 + k, 1); S.agMini = d.getFullYear() + '-' + agPad(d.getMonth() + 1); drawMini(); };
      mini.replaceChildren(
        h('div', { class: 'ag-mini-h' }, h('button', { type: 'button', class: 'tbtn', 'aria-label': 'Mês anterior', onclick: () => shift(-1) }, icon(IC.left, 16)), h('b', {}, AG_MES[mm - 1] + ' ' + yy), h('button', { type: 'button', class: 'tbtn', 'aria-label': 'Próximo mês', onclick: () => shift(1) }, icon(IC.right, 16))),
        h('div', { class: 'ag-mini-w', 'aria-hidden': 'true' }, ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((w) => h('span', {}, w))),
        h('div', { class: 'ag-mini-g' }, cells));
    };
    drawMini();
    // dias bloqueados daqui para frente
    try {
      const r = await api('/api/blocks');
      blocks.replaceChildren(h('div', { class: 'ag-bl-h' }, h('b', {}, 'Dias bloqueados'), h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: blockDialog }, icon(IC.plus, 14), 'Bloquear')),
        r.blocks.length ? h('ul', { class: 'ag-bl' }, r.blocks.map((b) => h('li', {}, h('span', {}, h('b', {}, b.start_date === b.end_date ? fmtDate(b.start_date) : fmtDate(b.start_date).slice(0, 5) + ' a ' + fmtDate(b.end_date)), b.reason ? h('small', {}, b.reason) : null),
          h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: async () => { try { await api('/api/blocks/' + b.id, { method: 'DELETE' }); toast('Dia desbloqueado. Já aparece para os clientes.'); pageAgendamentos(); } catch (e) { toast(e.message, true); } } }, 'Desbloquear'))))
          : h('p', { class: 'muted small', style: 'margin:6px 0 0' }, 'Nenhum. Use para folga, férias ou um dia que você não vai atender.'));
    } catch (_) { blocks.remove(); }
  }

  // Detalhes de um agendamento (abre ao tocar no cartão)
  function bookingSheet(b) {
    const end = agMin(b.time) != null ? agHM(agMin(b.time) + (b.duration || 60)) : '';
    const setStatus = async (s, close) => { try { await api('/api/bookings/' + b.id, { method: 'PATCH', body: JSON.stringify({ status: s }) }); toast('Agendamento ' + AG_ST[s].toLowerCase() + '.'); close(); pageAgendamentos(); } catch (e) { toast(e.message, true); } };
    const msg = `Olá, ${b.client_name.split(' ')[0]}! Aqui é ${S.me.owner_name.split(' ')[0]}, do ${S.me.business_name}. ` + (b.status === 'cancelado' ? 'Sobre o seu pedido de agendamento' : `Confirmando seu horário${b.service ? ' de ' + b.service : ''}${b.date ? ' em ' + fmtDate(b.date) : ''}${b.time ? ' às ' + b.time : ''}.`);
    const row = (k, v) => v ? h('li', {}, h('span', {}, k), h('b', {}, v)) : null;
    agModal(b.client_name, (close) => [
      h('div', { class: 'ag-sh-top' }, h('span', { class: 'pill ' + b.status }, AG_ST[b.status]), b.source === 'link' ? h('span', { class: 'ag-from' }, icon(AGI.link, 13), 'Veio pelo link') : null),
      h('ul', { class: 'ag-sh' },
        row('Serviço', b.service), row('Dia', b.date ? AG_WD[agDate(b.date).getDay()] + ', ' + fmtDate(b.date) : ''), row('Horário', b.time ? b.time + (end ? ' às ' + end : '') : ''),
        row('WhatsApp', phoneFmt(b.client_phone)), row('Observação', b.note), row('Pedido em', fmtDate(b.created_at) + ' ' + (b.created_at || '').slice(11, 16) + ' (UTC)')),
      h('div', { class: 'ag-sh-act' },
        h('a', { class: 'btn btn-wa btn-ic', href: `https://wa.me/${waNum(b.client_phone)}?text=${encodeURIComponent(msg)}`, target: '_blank', rel: 'noopener', 'data-focus': '' }, icon(IC.chat, 16), 'WhatsApp'),
        b.status === 'novo' ? h('button', { class: 'btn btn-main btn-ic', onclick: () => setStatus('confirmado', close) }, 'Confirmar') : null,
        b.status === 'confirmado' ? h('button', { class: 'btn btn-main btn-ic', onclick: () => setStatus('concluido', close) }, 'Concluir') : null,
        b.status !== 'cancelado' && b.status !== 'concluido' ? h('button', { class: 'btn btn-line btn-ic', onclick: () => setStatus('cancelado', close) }, 'Cancelar') : null,
        h('button', { class: 'btn btn-danger btn-ic', 'aria-label': 'Excluir agendamento de ' + b.client_name, onclick: async () => { if (!confirm('Excluir este agendamento?')) return; try { await api('/api/bookings/' + b.id, { method: 'DELETE' }); toast('Excluído.'); close(); pageAgendamentos(); } catch (e) { toast(e.message, true); } } }, icon(IC.trash, 16), 'Excluir')),
    ]);
  }

  // Bloquear dia: um dia ou um período, com motivo opcional
  function blockDialog() {
    let mode = 'dia';
    const d1 = h('input', { type: 'date', id: 'blk1', value: S.agDate && S.agDate >= brToday() ? S.agDate : brToday(), min: brToday(), 'data-focus': '' });
    const d2 = h('input', { type: 'date', id: 'blk2', value: d1.value, min: brToday() });
    const reason = h('input', { type: 'text', id: 'blkR', maxlength: 80, placeholder: 'Ex.: Folga, Férias, Curso' });
    const err = h('p', { class: 'err', role: 'alert', style: 'margin:0;color:var(--neg)' });
    const f2 = h('div', { class: 'f', hidden: true }, h('label', { for: 'blk2' }, 'Até'), d2);
    const l1 = h('label', { for: 'blk1' }, 'Dia');
    d1.addEventListener('change', () => { if (d2.value < d1.value) d2.value = d1.value; d2.min = d1.value; });
    const modes = h('div', { class: 'ag-tabs', role: 'group', 'aria-label': 'Tipo de bloqueio' }, [['dia', 'Um dia'], ['periodo', 'Período (férias)']].map(([v, l]) => h('button', { type: 'button', class: 'ag-tab', 'aria-pressed': String(v === mode), onclick: (e) => { mode = v; modes.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === e.currentTarget))); f2.hidden = v === 'dia'; l1.textContent = v === 'dia' ? 'Dia' : 'De'; } }, l)));
    const sugg = h('div', { class: 'chips' }, ['Folga', 'Férias', 'Curso', 'Compromisso'].map((t) => h('button', { type: 'button', class: 'chip sm', onclick: () => { reason.value = t; } }, t)));
    agModal('Bloquear dia', (close) => [
      h('p', { class: 'muted', style: 'margin:0' }, 'Dia bloqueado não aparece para o cliente agendar e fica cinza na sua agenda. Dá para desbloquear quando quiser.'),
      modes,
      h('div', { class: 'formgrid' }, h('div', { class: 'f' }, l1, d1), f2),
      h('div', { class: 'f' }, h('label', { for: 'blkR' }, 'Motivo ', h('span', { class: 'muted' }, '(opcional)')), reason, sugg),
      err,
      h('div', { class: 'row', style: 'justify-content:flex-end;gap:8px' }, h('button', { class: 'btn btn-line', type: 'button', onclick: close }, 'Cancelar'),
        h('button', { class: 'btn btn-main', type: 'button', onclick: async (e) => {
          err.textContent = '';
          const from = d1.value, to = mode === 'dia' ? d1.value : d2.value;
          const btn = e.currentTarget;
          if (!from || !to) { err.textContent = 'Escolha a data.'; return; }
          btn.disabled = true;
          try {
            const r = await api('/api/blocks', { method: 'POST', body: JSON.stringify({ from, to, reason: reason.value }) });
            close();
            toast(r.clash ? `Bloqueado. Atenção: já existe${r.clash > 1 ? 'm' : ''} ${r.clash} agendamento${r.clash > 1 ? 's' : ''} nesse período. Avise o cliente.` : 'Bloqueado. O cliente não consegue mais marcar nesse período.', !!r.clash);
            pageAgendamentos();
          } catch (x) { err.textContent = x.message; btn.disabled = false; }
        } }, icon(AGI.lock, 16), 'Bloquear')),
    ]);
  }

  // Link de agendamento: formato (3 modelos), cores, serviço, copiar, WhatsApp e QR Code
  const LK_MODELS = [
    ['passos', 'Passo a passo', 'Uma pergunta por vez: serviço, dia, horário e dados.', '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M8 11h5"/><circle cx="9" cy="16" r="1"/><circle cx="12" cy="16" r="1"/><circle cx="15" cy="16" r="1"/>'],
    ['carta', 'Carta', 'Tudo numa tela, com a mensagem pronta. Bem pessoal.', '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h8M9 10h6M8 14h8M8 17h5"/>'],
    ['rapido', 'Horários livres', 'Mostra os horários vagos. O cliente toca e marca.', '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8 7h3M13 7h3M8 11h3M13 11h3M8 15h3"/>'],
  ];
  const LK_COLORS = ['C9A24A', 'D98BA5', 'E5484D', 'F08C2E', '2E9E5B', '2F6FEB', '7C5CFF', '111111'];
  async function linkDialog() {
    if (!S.agServices) { try { S.agServices = (await api(`/api/agenda?from=${brToday()}&to=${brToday()}`)).services; } catch (_) { S.agServices = []; } }
    const base = S.me.url.replace(/\/$/, '') + '/agendar';
    const key = 'ss-link-' + S.me.slug;
    let st = { modelo: 'passos', tema: '', cor: '', svc: '' };
    try { Object.assign(st, JSON.parse(localStorage.getItem(key) || '{}')); } catch (_) {}
    const linkOf = (extra) => {
      const q = new URLSearchParams();
      if (st.svc) q.set('servico', agSlug(st.svc));
      if (st.modelo !== 'passos') q.set('modelo', st.modelo);
      if (st.tema) q.set('tema', st.tema);
      if (st.cor) q.set('cor', st.cor);
      if (extra) q.set(extra, '1');
      const qs = q.toString();
      return base + (qs ? '?' + qs : '');
    };
    // formato
    const models = h('div', { class: 'lk-models', role: 'radiogroup', 'aria-label': 'Formato' });
    const drawModels = () => models.replaceChildren(...LK_MODELS.map(([v, t, d, ic]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(st.modelo === v), class: 'lk-model', onclick: () => { st.modelo = v; update(); } }, h('span', { class: 'lk-ic' }, icon(ic, 26)), h('b', {}, t), h('small', {}, d))));
    // cores
    const temas = h('div', { class: 'ag-tabs lk-temas', role: 'radiogroup', 'aria-label': 'Fundo' });
    const drawTemas = () => temas.replaceChildren(...[['', 'Da minha página'], ['claro', 'Claro'], ['escuro', 'Escuro']].map(([v, l]) => h('button', { type: 'button', role: 'radio', class: 'ag-tab', 'aria-checked': String(st.tema === v), 'aria-pressed': String(st.tema === v), onclick: () => { st.tema = v; update(); } }, l)));
    const picker = h('input', { type: 'color', 'aria-label': 'Escolher outra cor', value: '#' + (st.cor || 'C9A24A') });
    picker.addEventListener('input', () => { st.cor = picker.value.slice(1).toUpperCase(); update(true); });
    const sw = h('div', { class: 'lk-sw', role: 'radiogroup', 'aria-label': 'Cor de destaque' });
    const drawSw = () => sw.replaceChildren(
      h('button', { type: 'button', role: 'radio', class: 'lk-c lk-c-page', 'aria-checked': String(!st.cor), title: 'Cor da minha página', 'aria-label': 'Cor da minha página', onclick: () => { st.cor = ''; update(); } }, 'Aa'),
      ...LK_COLORS.map((c) => h('button', { type: 'button', role: 'radio', class: 'lk-c', style: `background:#${c}`, 'aria-checked': String(st.cor === c), 'aria-label': 'Cor #' + c, onclick: () => { st.cor = c; update(); } })),
      h('label', { class: 'lk-c lk-c-custom' + (st.cor && !LK_COLORS.includes(st.cor) ? ' on' : ''), title: 'Outra cor', style: st.cor && !LK_COLORS.includes(st.cor) ? `background:#${st.cor}` : '' }, picker, '+'));
    const sel = h('select', { id: 'lkS' }, h('option', { value: '' }, 'Todos os serviços (o cliente escolhe)'), S.agServices.map((x) => h('option', { value: x.name, selected: st.svc === x.name }, x.name)));
    sel.addEventListener('change', () => { st.svc = sel.value; update(); });
    const out = h('input', { type: 'text', readonly: true, class: 'ag-lk-url', 'aria-label': 'Link de agendamento', onclick: (e) => e.target.select() });
    const defMsg = () => `Oi! Marque seu horário${st.svc ? ' de ' + st.svc : ''} por aqui: ${linkOf()}`;
    const msg = h('textarea', { id: 'lkM', rows: 3, maxlength: 600 });
    let edited = false;
    msg.addEventListener('input', () => { edited = true; });
    const qrBox = h('div', { class: 'ag-qr', role: 'img' });
    const frame = h('iframe', { class: 'lk-frame', title: 'Prévia do link de agendamento', loading: 'lazy' });
    const canvasOf = (scale) => {
      const m = window.ssQR(linkOf()), n = m.length, q = 4, size = (n + q * 2) * scale;
      const c = document.createElement('canvas'); c.width = c.height = size;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, size, size); x.fillStyle = '#111';
      m.forEach((row, r) => row.forEach((on, k) => { if (on) x.fillRect((k + q) * scale, (r + q) * scale, scale, scale); }));
      return c;
    };
    let ft;
    function update(fromPicker) {
      try { localStorage.setItem(key, JSON.stringify(st)); } catch (_) {}
      drawModels(); drawTemas(); if (!fromPicker) drawSw(); else sw.querySelectorAll('.lk-c').forEach((b) => b.setAttribute('aria-checked', 'false'));
      out.value = linkOf();
      if (!edited) msg.value = defMsg(); else msg.value = msg.value.replace(/https?:\/\/\S+\/agendar\S*/g, linkOf());
      qrBox.setAttribute('aria-label', 'QR Code do link ' + linkOf());
      if (window.ssQR) { const c = canvasOf(6); c.style.width = c.style.height = '168px'; qrBox.replaceChildren(c); }
      clearTimeout(ft); ft = setTimeout(() => { frame.src = linkOf('previa'); }, fromPicker ? 400 : 60);
    }
    if (!window.ssQR) { const sc = document.createElement('script'); sc.src = '/static/qr.js?v=1'; sc.onload = () => update(); document.head.append(sc); }
    const download = () => {
      const c = canvasOf(16), a = document.createElement('a');
      a.href = c.toDataURL('image/png'); a.download = 'qrcode-agendar-' + S.me.slug + (st.svc ? '-' + agSlug(st.svc) : '') + '.png'; document.body.append(a); a.click(); a.remove();
    };
    const print = () => {
      const img = canvasOf(14).toDataURL('image/png');
      const w = window.open('', '_blank'); if (!w) { toast('Permita janelas para imprimir.', true); return; }
      const esc = (x) => String(x).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
      w.document.write(`<!doctype html><meta charset="utf-8"><title>QR Code · ${esc(S.me.business_name)}</title><style>body{font-family:system-ui,sans-serif;text-align:center;padding:40px;color:#111}h1{font-size:30px;margin:0 0 6px}p{font-size:18px;margin:0 0 24px;color:#444}img{width:320px;height:320px}small{display:block;margin-top:18px;font-size:14px;color:#555;word-break:break-all}</style><h1>${esc(S.me.business_name)}</h1><p>Aponte a câmera e agende seu horário${st.svc ? ' de ' + esc(st.svc) : ''}</p><img src="${img}" alt=""><small>${esc(linkOf())}</small><script>onload=function(){setTimeout(function(){print()},250)}<\/script>`);
      w.document.close();
    };
    const sec = (n, t, ...kids) => h('section', { class: 'lk-sec' }, h('h3', {}, h('span', {}, n), t), ...kids);
    agModal('Link de agendamento', [
      h('div', { class: 'lk' },
        h('div', { class: 'lk-ctrl' },
          h('p', { class: 'muted', style: 'margin:0' }, 'Um endereço que abre direto no agendamento. Os pedidos chegam igual aos da página e aparecem com a marca "Veio pelo link".'),
          S.agBookingOn === false ? h('div', { class: 'banner info', style: 'margin:0' }, h('span', {}, 'Atenção: o agendamento pela página está desligado. Ligue em Editar página para o link funcionar.')) : null,
          sec('1', 'Formato', models),
          sec('2', 'Cores', temas, h('p', { class: 'muted small', style: 'margin:10px 0 6px' }, 'Cor de destaque'), sw),
          sec('3', 'Serviço ', sel, h('p', { class: 'muted small', style: 'margin:6px 0 0' }, 'Opcional: o link já abre com esse serviço escolhido.')),
          sec('4', 'Enviar',
            h('div', { class: 'ag-lk' }, out, h('button', { type: 'button', class: 'btn btn-main btn-sm', onclick: async () => { try { await navigator.clipboard.writeText(linkOf()); } catch (_) { out.select(); document.execCommand('copy'); } toast('Link copiado!'); } }, icon(IC.copy, 15), 'Copiar')),
            h('label', { for: 'lkM', class: 'f-l', style: 'display:block;margin:12px 0 6px;font-weight:600;font-size:14px' }, 'Mensagem para o WhatsApp'), msg,
            h('div', { class: 'row', style: 'gap:8px;margin-top:8px' }, h('button', { type: 'button', class: 'btn btn-wa btn-sm', onclick: () => window.open('https://wa.me/?text=' + encodeURIComponent(msg.value), '_blank', 'noopener') }, icon(IC.chat, 15), 'Enviar pelo WhatsApp'),
              h('a', { class: 'btn btn-line btn-sm', href: linkOf(), target: '_blank', rel: 'noopener', onclick: (e) => { e.currentTarget.href = linkOf(); } }, icon(IC.arrowUR, 15), 'Abrir o link'))),
          h('div', { class: 'ag-qr-row' }, qrBox, h('div', {}, h('b', {}, 'QR Code'), h('p', { class: 'muted small', style: 'margin:4px 0 10px' }, 'Para o balcão, o espelho ou o cartão. O cliente aponta a câmera e já agenda.'),
            h('div', { class: 'row', style: 'gap:8px' }, h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: download }, icon(IC.download, 15), 'Baixar'), h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: print }, icon(AGI.print, 15), 'Imprimir'))))),
        h('div', { class: 'lk-prev' }, h('div', { class: 'lk-phone' }, frame), h('small', { class: 'muted' }, 'Prévia: é assim que o cliente vê. Nada é enviado daqui.'))),
    ], { wide: 'xl' });
    update();
  }

  // Lista (a visão antiga, com filtros)
  async function agList(holder) {
    const list = h('div', { class: 'bks' }, h('p', { class: 'muted' }, 'Carregando…'));
    const chipsEl = h('div', { class: 'chips', role: 'group', 'aria-label': 'Filtrar' });
    holder.append(chipsEl, list);
    let data;
    try { data = await api('/api/bookings' + (S.bkFilter ? '?status=' + S.bkFilter : '')); } catch (e) { list.replaceChildren(h('p', {}, e.message)); return; }
    const c = data.counts || {};
    const all = Object.values(c).reduce((a, b) => a + b, 0);
    pendingCount = c.novo || 0;
    if (!S.bkFilter) S.bk = data.bookings;
    [['', 'Todos', all], ['novo', 'Novos', c.novo || 0], ['confirmado', 'Confirmados', c.confirmado || 0], ['concluido', 'Concluídos', c.concluido || 0], ['cancelado', 'Cancelados', c.cancelado || 0]]
      .forEach(([k, l, n]) => chipsEl.append(h('button', { type: 'button', class: 'chip', 'aria-pressed': String(S.bkFilter === k), onclick: () => { S.bkFilter = k; pageAgendamentos(); } }, `${l} (${n})`)));
    if (!data.bookings.length) {
      list.replaceChildren(h('div', { class: 'card empty' }, icon(IC.cal, 40), h('p', {}, S.bkFilter ? 'Nada por aqui neste filtro.' : 'Ainda não há agendamentos. Compartilhe o link da sua página!')));
      return;
    }
    const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    list.replaceChildren(...data.bookings.map((b) => {
      const [, mo, d] = (b.date || '').split('-');
      return h('div', { class: 'card bk-item' },
        h('div', { class: 'bk-date', 'aria-hidden': 'true' }, h('b', {}, d || '—'), h('small', {}, mo ? MES[Number(mo) - 1] : '')),
        h('div', { class: 'bk-main' },
          h('h3', {}, b.client_name, h('span', { class: 'pill ' + b.status }, AG_ST[b.status]), b.source === 'link' ? h('span', { class: 'ag-from' }, icon(AGI.link, 12), 'Veio pelo link') : null),
          h('p', {}, [b.service, b.date ? fmtDate(b.date) + (b.time ? ' às ' + b.time : '') : null, phoneFmt(b.client_phone)].filter(Boolean).join(' · ')),
          b.note ? h('p', {}, 'Obs.: ' + b.note) : null,
          h('p', { style: 'font-size:12px' }, 'Pedido em ' + fmtDate(b.created_at) + ' ' + (b.created_at || '').slice(11, 16) + ' (UTC)')),
        h('div', { class: 'bk-actions' }, h('button', { class: 'btn btn-line btn-ic', onclick: () => bookingSheet(b) }, 'Abrir')));
    }));
  }

  /* ---------- Mídia ---------- */
  async function loadMedia(force) {
    if (!S.media || force) S.media = (await api('/api/media')).media;
    return S.media;
  }
  function resizeImage(file, max = 1600) {
    return new Promise((resolve) => {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return resolve(file);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        if (k === 1 && file.size < 1.5e6) return resolve(file);
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((b) => resolve(b ? new File([b], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }) : file), 'image/jpeg', 0.85);
        URL.revokeObjectURL(img.src);
      };
      img.onerror = () => resolve(file);
      img.src = URL.createObjectURL(file);
    });
  }
  async function uploadFiles(files, onProgress) {
    const out = [];
    let i = 0;
    for (let f of files) {
      i++;
      if (f.type.startsWith('image/')) f = await resizeImage(f);
      else if (!/^video\/(mp4|webm|quicktime)$/.test(f.type)) { toast('Formato não aceito: ' + f.name, true); continue; }
      if (f.type.startsWith('video/') && f.size > 24 * 1024 * 1024) { toast('Vídeo acima de 24 MB: ' + f.name, true); continue; }
      onProgress && onProgress(i, files.length);
      try {
        const r = await fetch('/api/media', { method: 'POST', headers: { 'Content-Type': f.type, 'X-File-Name': encodeURIComponent(f.name) }, body: f });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        out.push(j.media);
      } catch (e) { toast(e.message || 'Falha ao enviar ' + f.name, true); }
    }
    await loadMedia(true);
    return out;
  }
  function uploader(accept, onDone) {
    const input = h('input', { type: 'file', accept, multiple: true, hidden: true });
    const bar = h('span');
    const prog = h('div', { class: 'progress', hidden: true }, bar);
    const status = h('p', { class: 'muted', 'aria-live': 'polite', style: 'margin:6px 0 0' });
    const run = async (files) => {
      if (!files.length) return;
      prog.hidden = false;
      const res = await uploadFiles([...files], (i, n) => { bar.style.width = ((i - 1) / n) * 100 + '%'; status.textContent = `Enviando ${i} de ${n}…`; });
      bar.style.width = '100%'; status.textContent = res.length ? `${res.length} arquivo${res.length > 1 ? 's' : ''} enviado${res.length > 1 ? 's' : ''}.` : '';
      setTimeout(() => { prog.hidden = true; bar.style.width = '0'; }, 800);
      onDone(res);
    };
    input.addEventListener('change', () => run(input.files));
    const zone = h('div', { class: 'dropzone' },
      h('p', { style: 'margin:0 0 10px' }, 'Arraste aqui ou escolha do celular/computador'),
      h('button', { type: 'button', class: 'btn btn-main', onclick: () => input.click() }, icon(IC.plus, 18), 'Enviar arquivos'),
      h('p', { class: 'muted small', style: 'margin:10px 0 0' }, 'Fotos JPG/PNG/WEBP (reduzimos automaticamente) · Vídeos MP4 até 24 MB'),
      input, prog, status);
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
    zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('drag'); run(e.dataTransfer.files); });
    return zone;
  }
  const mediaTile = (m, extra) => h('div', { class: 'media-item' }, m.kind === 'video' ? h('video', { src: m.url, muted: true, preload: 'metadata' }) : h('img', { src: m.url, alt: m.name || '', loading: 'lazy' }), h('span', { class: 'kind' }, m.kind === 'video' ? 'Vídeo' : 'Foto'), extra);

  async function pageMidia() {
    const box = h('div'); layout(box);
    box.append(topline('Fotos e vídeos', 'Tudo que você enviar fica aqui para usar na página.'));
    const grid = h('div', { class: 'media-grid' });
    box.append(uploader('image/*,video/mp4,video/webm,video/quicktime', () => draw()), grid);
    async function draw() {
      const list = await loadMedia();
      if (!list.length) { grid.replaceChildren(h('p', { class: 'muted' }, 'Nenhum arquivo ainda.')); return; }
      grid.replaceChildren(...list.map((m) => mediaTile(m, h('div', { class: 'tb' }, h('button', { class: 'tbtn', type: 'button', 'aria-label': 'Apagar ' + (m.name || 'arquivo'), onclick: async () => {
        if (!confirm('Apagar este arquivo? Se ele estiver na página, vai sumir de lá.')) return;
        await api('/api/media/' + m.id, { method: 'DELETE' }); await loadMedia(true); draw(); toast('Arquivo apagado.');
      } }, icon(IC.trash, 15))))));
    }
    draw();
  }

  /* Seletor de mídia (modal) */
  function pickMedia({ kind = 'image', multiple = false }) {
    return new Promise(async (resolve) => {
      const chosen = new Set();
      const grid = h('div', { class: 'media-grid' });
      const okBtn = h('button', { class: 'btn btn-main', type: 'button', disabled: true }, multiple ? 'Adicionar selecionadas' : 'Usar esta');
      const modal = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': kind === 'video' ? 'Escolher vídeo' : 'Escolher foto' },
        h('div', { class: 'modal-card' },
          h('div', { class: 'modal-h' }, h('h2', {}, kind === 'video' ? 'Escolher vídeo' : multiple ? 'Escolher fotos' : 'Escolher foto'), h('button', { class: 'tbtn', type: 'button', 'aria-label': 'Fechar', onclick: () => close(null) }, icon(IC.x, 16))),
          uploader(kind === 'video' ? 'video/mp4,video/webm,video/quicktime' : 'image/*', (res) => { res.filter((r) => r.kind === kind).forEach((r) => { if (multiple) chosen.add(r.url); else { chosen.clear(); chosen.add(r.url); } }); draw(); }),
          grid,
          h('div', { class: 'row', style: 'justify-content:flex-end' }, h('button', { class: 'btn btn-line', type: 'button', onclick: () => close(null) }, 'Cancelar'), okBtn)));
      const close = (val) => { modal.remove(); document.removeEventListener('keydown', esc); resolve(val); };
      const esc = (e) => { if (e.key === 'Escape') close(null); };
      document.addEventListener('keydown', esc);
      okBtn.addEventListener('click', () => close(multiple ? [...chosen] : [...chosen][0]));
      document.body.append(modal);
      async function draw() {
        const list = (await loadMedia()).filter((m) => m.kind === kind);
        okBtn.disabled = !chosen.size;
        okBtn.textContent = multiple ? (chosen.size ? `Adicionar ${chosen.size}` : 'Adicionar selecionadas') : 'Usar esta';
        if (!list.length) { grid.replaceChildren(h('p', { class: 'muted' }, kind === 'video' ? 'Envie um vídeo acima.' : 'Envie fotos acima.')); return; }
        grid.replaceChildren(...list.map((m) => {
          const t = mediaTile(m, h('button', { class: 'pickbtn', type: 'button', 'aria-pressed': String(chosen.has(m.url)), 'aria-label': 'Selecionar ' + (m.name || 'arquivo'), onclick: () => { if (chosen.has(m.url)) chosen.delete(m.url); else { if (!multiple) chosen.clear(); chosen.add(m.url); } draw(); } }));
          if (chosen.has(m.url)) t.classList.add('sel');
          return t;
        }));
      }
      draw();
    });
  }

  /* ---------- Editor da página ---------- */
  const PRESETS = [
    ['Lilás', { accent: '#D45AE8', accent2: '#E58BF2', bg: '#0F0A10', cream: '#F3E9C6' }],
    ['Rosé', { accent: '#F08BB0', accent2: '#F7B7CE', bg: '#140C10', cream: '#F7E7DC' }],
    ['Dourado', { accent: '#E2B65C', accent2: '#F0D08E', bg: '#0E0D0B', cream: '#F4EBD6' }],
    ['Azul', { accent: '#6FA8FF', accent2: '#A8C9FF', bg: '#0A0E16', cream: '#E6EEF9' }],
    ['Verde', { accent: '#5ED3A0', accent2: '#9BE8C4', bg: '#0A110E', cream: '#E5F3EA' }],
    ['Terracota', { accent: '#E07A5F', accent2: '#F0A58F', bg: '#120C0A', cream: '#F5E6DA' }],
  ];
  const VICONS = [['video', 'Vídeo'], ['ferramenta', 'Ferramenta'], ['pdf', 'Documento'], ['presente', 'Presente'], ['cadeado', 'Cadeado'], ['dinheiro', 'Dinheiro'], ['raio', 'Raio'], ['estrela', 'Estrela'], ['check', 'Check'], ['pessoas', 'Pessoas'], ['grafico', 'Gráfico'], ['coracao', 'Coração']];
  const VICONS2 = [['raio', 'Raio'], ['grafico', 'Gráfico'], ['relogio', 'Relógio'], ['cadeado', 'Cadeado'], ['dinheiro', 'Dinheiro'], ['estrela', 'Estrela'], ['coracao', 'Coração'], ['pessoas', 'Pessoas'], ['foguete', 'Foguete'], ['escudo', 'Escudo'], ['check', 'Check']];
  const ICONS = [['alvo', 'Alvo'], ['cupom', 'Cupom'], ['sino', 'Sino'], ['pessoas', 'Pessoas'], ['sorriso', 'Sorriso'], ['escudo', 'Escudo'], ['estrela', 'Estrela'], ['check', 'Check'], ['calendario', 'Calendário'], ['relogio', 'Relógio'], ['local', 'Local'], ['coracao', 'Coração'], ['raio', 'Raio'], ['presente', 'Presente'], ['tesoura', 'Tesoura'], ['carrinho', 'Carrinho']];
  const MICONS = [['video', 'Vídeo'], ['brilho', 'Brilho'], ['mensagem', 'Mensagem'], ['escudo', 'Escudo'], ['relogio', 'Relógio'], ['link', 'Link'], ['ia', 'Estrelas (IA)'], ['sinal', 'Sinal'], ['presente', 'Presente'], ['grafico', 'Gráfico'], ['pessoas', 'Pessoas'], ['check', 'Check'], ['estrela', 'Estrela'], ['ideia', 'Lâmpada (ideia)'], ['calendario', 'Calendário'], ['tela', 'Tela (online)'], ['local', 'Local'], ['remarcar', 'Remarcar']];
  const T = (path, label, opts = {}) => ({ type: opts.area ? 'textarea' : 'text', path, label, ...opts });
  // whatsapp = só WhatsApp · panel = só no painel · both = painel + WhatsApp
  const contactMode = (c) => { const b = c.booking || {}; const m = b.mode || (b.enabled ? 'form' : 'whatsapp'); return m === 'whatsapp' ? 'whatsapp' : b.thenWhatsapp === false ? 'panel' : 'both'; };
  const CONTACT_MODES = [
    ['whatsapp', 'Só no WhatsApp', 'Seu cliente vai direto para o seu WhatsApp com a mensagem que você escreveu abaixo.'],
    ['panel', 'Só aqui no painel', 'Você não vai receber a mensagem no WhatsApp: o pedido de agendamento cai aqui dentro, em Agendamentos.'],
    ['both', 'Os dois', 'O pedido cai no seu WhatsApp e, ao mesmo tempo, fica anotado aqui no painel, em Agendamentos.'],
  ];
  const SECTIONS = [
    { main: true, not: ['vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'booking', title: 'Como seus clientes entram em contato', ic: IC.chat, fields: [
      { type: 'contactMode', path: 'booking.mode' },
      { ...T('booking.whatsapp', 'Seu WhatsApp', { hint: 'Com DDD. Ex.: 67 99999-9999. Vazio = usa o WhatsApp de Contato e rodapé.' }), when: (c) => contactMode(c) !== 'panel' },
      { ...T('booking.message', 'Mensagem que o cliente manda para você', { area: true, placeholder: 'Olá! Vim pelo site e quero agendar {serviço}.', hint: 'Escreva {serviço} para incluir o serviço que o cliente escolheu.' }), when: (c) => contactMode(c) === 'whatsapp' },
      { ...T('booking.title', 'Título do formulário de agendamento'), when: (c) => contactMode(c) !== 'whatsapp' },
      { type: 'schedule', when: (c) => contactMode(c) !== 'whatsapp' }] },
    { not: ['vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer', 'mural', 'live'], key: 'bklink', title: 'Link de agendamento (textos)', ic: IC.click, when: (c) => contactMode(c) !== 'whatsapp', fields: [
      { type: 'select', path: 'booking.linkModel', label: 'Formato padrão do link …/agendar', options: [['', 'Passo a passo'], ['carta', 'Carta (tudo numa tela)'], ['rapido', 'Horários livres']] },
      { type: 'bool', path: 'booking.carta.ornament', label: 'Carta: enfeite desenhado no lugar da foto', def: false },
      T('booking.carta.name', 'Carta: seu nome em destaque', { hint: 'Ex.: Érica. Vazio = nome da página.' }),
      T('booking.carta.title', 'Carta: título', { placeholder: 'Vamos marcar seu horário?' }),
      T('booking.carta.tagline', 'Carta: frase pequena', { placeholder: 'delicadeza nos detalhes' }),
      T('booking.carta.intro', 'Carta: boas-vindas', { area: true }),
      T('booking.carta.q1', 'Pergunta 1 (serviço)', { placeholder: 'O que você quer fazer?' }),
      { type: 'list', path: 'booking.carta.options', label: 'Opções da pergunta 1 (vazio = seus serviços)', itemLabel: (x, i) => x.name || 'Opção ' + (i + 1), add: () => ({ name: '' }), fields: [T('name', 'Nome')] },
      T('booking.carta.q2', 'Pergunta 2 (nome)', { placeholder: 'Como posso te chamar?' }),
      T('booking.carta.q2ph', 'Exemplo dentro do campo nome', { placeholder: 'Seu nome' }),
      T('booking.carta.q3', 'Pergunta 3 (dia e hora)', { placeholder: 'Qual dia fica melhor pra você?' }),
      T('booking.carta.q4', 'Pergunta 4 (observação)', { placeholder: 'Quer contar mais alguma coisa?' }),
      T('booking.carta.q4ph', 'Exemplo dentro da observação'),
      T('booking.carta.msgHead', 'Título da prévia da mensagem', { placeholder: 'Olha como vai chegar pra mim' }),
      T('booking.carta.msg', 'Mensagem que chega no seu WhatsApp', { area: true, hint: 'Use {nome}, {servico}, {dia}, {hora} e {obs}. Vazio = mensagem padrão.' }),
      T('booking.carta.button', 'Texto do botão', { placeholder: 'Enviar pra … no WhatsApp' }),
      T('booking.carta.foot', 'Texto abaixo do botão', { area: true })] },
    { key: 'template', title: 'Modelo da página', ic: IC.layout, fields: [{ type: 'template' }] },
    { not: ['mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'theme', title: 'Cores', ic: IC.palette, fields: [{ type: 'theme' }] },
    { tpl: ['produto'], key: 'preco', title: 'Preço e link do Mercado Livre', ic: IC.tag, fields: [
      T('link', 'Link do anúncio (seu link de afiliado)', { hint: 'Ex.: https://meli.la/… Todos os botões levam para ele.' }),
      { type: 'select', path: 'preco.modo', label: 'Mostrar o preço na página', options: [['auto', 'Automático: pega o preço atual do anúncio'], ['manual', 'Eu digito o preço'], ['off', 'Não mostrar preço']] },
      T('preco.texto', 'Preço (só quando você digita)', { hint: 'Ex.: 119,90' }),
      T('preco.de', 'Preço antigo riscado (só quando você digita)', { hint: 'Ex.: 189,90. O desconto em % é calculado sozinho.' }),
      { type: 'bool', path: 'preco.aviso', label: 'Mostrar o aviso "pode mudar" embaixo do preço', def: true }] },
    { key: 'brand', title: 'Nome, topo e compartilhamento', ic: IC.tag, fields: [T('brand.name', 'Nome que aparece no topo'), T('brand.tagline', 'Subtítulo pequeno', { hint: 'Ex.: Lash Designer' }),
      { ...T('brand.announce', 'Faixa de aviso no topo', { hint: 'Ex.: Grupo VIP gratuito • Curadoria diária' }), tpl: ['tatico'] },
      { type: 'bool', path: 'brand.topbar', label: 'Mostrar barra com a logo no topo', tpl: ['tatico'] },
      T('brand.title', 'Título na aba do navegador e no Google'), T('brand.description', 'Descrição para Google e WhatsApp', { area: true }),
      { type: 'image', path: 'brand.ogImage', label: 'Imagem quando o link é compartilhado' }, { type: 'image', path: 'brand.favicon', label: 'Ícone da aba (favicon)' }] },
    { not: ['atelie', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'cta', title: 'Botão principal', ic: IC.click, fields: [T('cta.text', 'Texto do botão', { hint: 'Ex.: Entrar no grupo gratuito' }), T('cta.url', 'Link do botão', { hint: 'Deixe vazio para o botão abrir o agendamento. Com link (ex.: grupo do WhatsApp), todos os botões levam para ele.' })] },
    { not: ['vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'hero', title: 'Capa', ic: IC.home, fields: [
      { type: 'image', path: 'hero.photo', label: 'Sua foto principal (ou logo)' },
      { type: 'image', path: 'hero.bg', label: 'Imagem de fundo da capa', tpl: ['tatico'] },
      T('hero.eyebrow', 'Cidade / chamada acima do título'), T('hero.title', 'Título'), T('hero.highlight', 'Palavra em destaque', { hint: 'Aparece colorida e em itálico' }),
      T('hero.after', 'Texto depois do destaque', { hint: 'Opcional. Ex.: selecionados.' }),
      { type: 'strings', path: 'hero.rotate', label: 'Palavras que se alternam no título', placeholder: 'Ex.: cachos', tpl: ['atelie'] },
      T('hero.subtitle', 'Frase de apresentação', { area: true }), { ...T('hero.address', 'Endereço curto'), not: ['atelie'] }, { ...T('hero.badge', 'Selo sobre a foto'), not: ['atelie'] },
      { ...T('hero.ctaText', 'Texto do botão principal'), tpl: ['atelie'] }, { ...T('hero.ctaMsg', 'Mensagem do WhatsApp desse botão'), tpl: ['atelie'] },
      { ...T('hero.secondText', 'Texto do segundo botão', { hint: 'Ex.: Ver trabalhos ↓' }), tpl: ['atelie'] },
      { ...T('hero.headerCta', 'Botão do topo'), tpl: ['atelie'] }, { ...T('hero.headerMsg', 'Mensagem do WhatsApp do botão do topo'), tpl: ['atelie'] },
      { type: 'image', path: 'hero.side1', label: 'Foto inclinada da esquerda', tpl: ['atelie'] }, { type: 'image', path: 'hero.side2', label: 'Foto inclinada da direita', tpl: ['atelie'] },
      { type: 'images', path: 'hero.faces', label: 'Fotinhas redondas (até 5)', tpl: ['atelie'] },
      { ...T('hero.proofTitle', 'Texto ao lado das fotinhas (negrito)'), tpl: ['atelie'] }, { ...T('hero.proofText', 'Texto ao lado das fotinhas'), tpl: ['atelie'] },
      { ...T('hero.seal', 'Texto do selo girando', { hint: 'Ex.: AGENDE SEU HORÁRIO • CHAME NO ZAP • ' }), tpl: ['atelie'] },
      { type: 'list', path: 'hero.badges', label: 'Etiquetas sobre a foto (até 2)', tpl: ['atelie'], itemLabel: (x, i) => x.t || 'Etiqueta ' + (i + 1), add: () => ({ icon: '✨', t: '', d: '' }), fields: [T('icon', 'Emoji'), T('t', 'Título'), T('d', 'Texto pequeno')] },
      { type: 'strings', path: 'hero.trust', label: 'Selos abaixo do botão', placeholder: 'Ex.: 100% gratuito' },
      { type: 'image', path: 'hero.bgMobile', label: 'Fundo da capa no celular (opcional)', tpl: ['tatico'] },
      { type: 'video', path: 'hero.video', label: 'Vídeo de fundo da capa (opcional) — celular, em pé, curto e sem som', tpl: ['glamour'] },
      { type: 'video', path: 'hero.videoWide', label: 'Vídeo de fundo no computador (deitado, opcional)', tpl: ['glamour'] },
      { type: 'image', path: 'hero.videoPoster', label: 'Imagem enquanto o vídeo carrega', tpl: ['glamour'] }] },
    { not: ['vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'marquee', title: 'Faixa animada', ic: IC.wave, toggle: true, fields: [{ type: 'strings', path: 'marquee.words', label: 'Palavras que passam na faixa', placeholder: 'Ex.: Autoestima' }] },
    { tpl: ['vendas', 'vendas2'], key: 'hero', title: 'Capa', ic: IC.home, fields: [T('hero.eyebrow', 'Chamada pequena (acima do título)'), T('hero.title', 'Título'), T('hero.highlight', 'Parte em destaque do título'), T('hero.subtitle', 'Frase abaixo do título', { area: true }), T('hero.ctaText', 'Texto do botão'),
      { type: 'strings', path: 'hero.meta', label: 'Linha abaixo do botão', placeholder: 'Ex.: Acesso imediato', hint: 'Use **assim** para negrito e ~~assim~~ para riscado. No modelo Vendas escuro o preço aparece sozinho e cada item ganha um ícone.' },
      T('hero.sub', 'Texto do quadrinho', { area: true, hint: 'Use **assim** para negrito.' }), { type: 'image', path: 'hero.photo', label: 'Foto da capa (em pé)' }, { ...T('hero.badge1', 'Etiqueta de cima da foto'), tpl: ['vendas'] }, { ...T('hero.badge2', 'Etiqueta de baixo da foto'), tpl: ['vendas'] },
      { type: 'strings', path: 'hero.chips', label: 'Selos sobre a foto (até 3, tela grande)', placeholder: 'Ex.: Sem programar', tpl: ['vendas2'] }, { ...T('hero.videoText', 'Botão do vídeo', { hint: 'Ex.: Assista ao vídeo' }), tpl: ['vendas2'] }] },
    { tpl: ['vendas', 'vendas2'], key: 'offer', title: 'Oferta, preço e vagas', ic: IC.tag, fields: [T('offer.price', 'Preço', { hint: 'Ex.: R$ 49,90' }), T('offer.priceOld', 'Preço antigo (riscado)', { hint: 'Ex.: R$ 129,90. Vazio = não mostra.' }), T('offer.priceSub', 'Texto abaixo do preço', { hint: 'Pode usar {vagas}, {total}, {preco} e {precoAntigo}: o número aparece sozinho.' }),
      T('offer.vagas', 'Vagas restantes', { hint: 'Troque conforme as vendas. Vazio = esconde as vagas.' }), T('offer.total', 'Total de vagas', { hint: 'Ex.: 100' }), T('offer.badge', 'Selo do cartão'), T('offer.pillText', 'Texto do aviso no topo', { hint: 'Ex.: Oferta ativa' }), T('offer.ctaText', 'Texto do botão da oferta'),
      { ...T('offer.ctaShort', 'Texto do botão da oferta no celular'), tpl: ['vendas2'] }, { type: 'strings', path: 'offer.trust', label: 'Selos abaixo do botão', placeholder: 'Ex.: Acesso imediato' }, { ...T('offer.guaranteeLine', 'Linha da garantia abaixo do botão'), tpl: ['vendas2'] }, T('sticky.ctaText', 'Botão da barra fixa de baixo'),
      { ...T('nav.cta', 'Botão do topo'), tpl: ['vendas2'] }, { ...T('nav.mark', 'Sigla do topo', { hint: 'Ex.: LP' }), tpl: ['vendas2'] }, { ...T('nav.name', 'Nome no topo'), tpl: ['vendas2'] },
      { ...T('pixel', 'Pixel da Meta (opcional)', { hint: 'Só o número do pixel. Vazio = sem pixel.' }), tpl: ['vendas2'] }] },
    { tpl: ['vendas', 'vendas2'], key: 'ticker1', title: 'Faixas que deslizam', ic: IC.wave, fields: [{ type: 'strings', path: 'ticker1', label: 'Faixa de cima', placeholder: 'Ex.: Sem programar' }, { type: 'strings', path: 'ticker2', label: 'Faixa de baixo', placeholder: 'Ex.: 7 dias de garantia', tpl: ['vendas'] }] },
    { tpl: ['vendas', 'vendas2'], key: 'pain', title: 'Dores (você se identifica?)', ic: IC.info, toggle: true, fields: [T('pain.eyebrow', 'Chamada'), T('pain.title', 'Título'), T('pain.highlight', 'Destaque'), { type: 'strings', path: 'pain.items', label: 'Itens', placeholder: 'Use **assim** para negrito' }, T('pain.close', 'Frase final'), T('pain.closeHighlight', 'Destaque da frase final')] },
    { tpl: ['vendas', 'vendas2'], key: 'method', title: 'Apresentação e vídeo', ic: IC.video, toggle: true, fields: [T('method.eyebrow', 'Chamada'), T('method.title', 'Título'), T('method.highlight', 'Destaque'), T('method.text', 'Texto', { area: true }),
      { type: 'list', path: 'method.steps', label: 'Passos', itemLabel: (x, i) => x.t || 'Passo ' + (i + 1), add: () => ({ t: '', d: '' }), fields: [T('t', 'Título'), T('d', 'Texto')] },
      { type: 'video', path: 'method.video', label: 'Vídeo vertical' }, { type: 'image', path: 'method.poster', label: 'Capa do vídeo' }, { ...T('method.ctaText', 'Botão abaixo dos passos'), tpl: ['vendas2'] }] },
    { tpl: ['vendas', 'vendas2'], key: 'deliver', title: 'O que a pessoa recebe', ic: IC.layout, toggle: true, fields: [T('deliver.eyebrow', 'Chamada'), T('deliver.title', 'Título'), T('deliver.highlight', 'Destaque'),
      { type: 'list', path: 'deliver.items', label: 'Cartões', itemLabel: (x, i) => x.t || 'Cartão ' + (i + 1), add: () => ({ icon: 'estrela', tag: '', t: '', d: '' }), fields: [{ type: 'select', path: 'icon', label: 'Ícone', options: VICONS }, T('tag', 'Etiqueta'), T('t', 'Título'), T('d', 'Texto', { area: true }), { type: 'bool', path: 'bonus', label: 'Destacar como bônus (dourado)', def: false, tpl: ['vendas'] }, { ...T('short', 'Nome curto (lista da oferta)'), tpl: ['vendas2'] }] }] },
    { tpl: ['vendas', 'vendas2'], key: 'changes', title: 'O que muda', ic: IC.layout, toggle: true, fields: [T('changes.eyebrow', 'Chamada'), T('changes.title', 'Título'), T('changes.highlight', 'Destaque'),
      { type: 'list', path: 'changes.items', label: 'Cartões', itemLabel: (x, i) => x.t || 'Cartão ' + (i + 1), add: () => ({ icon: 'estrela', t: '', d: '' }), fields: [{ type: 'select', path: 'icon', label: 'Ícone', options: VICONS, tpl: ['vendas'] }, { type: 'select', path: 'icon2', label: 'Ícone', options: VICONS2, tpl: ['vendas2'] }, T('t', 'Título'), T('d', 'Texto', { area: true })] }, T('changes.ctaText', 'Botão abaixo dos cartões')] },
    { tpl: ['vendas', 'vendas2'], key: 'fit', title: 'Para quem é', ic: IC.list, toggle: true, fields: [T('fit.eyebrow', 'Chamada'), T('fit.title', 'Título'), T('fit.highlight', 'Destaque'), { type: 'strings', path: 'fit.items', label: 'Itens', placeholder: 'Ex.: Nunca programou…' },
      { ...T('fit.notForTitle', 'Título do quadro "não é para você"'), tpl: ['vendas2'] }, { type: 'strings', path: 'fit.notFor', label: 'Não é para você se', placeholder: 'Ex.: Você procura uma página pronta', tpl: ['vendas2'] },
      T('fit.badTitle', 'Título do quadro "sem"'), { ...T('fit.badText', 'Texto do quadro vermelho', { area: true }), tpl: ['vendas'] }, { type: 'strings', path: 'fit.badItems', label: 'Itens do quadro "sem"', tpl: ['vendas2'] },
      T('fit.goodTitle', 'Título do quadro "com"'), { ...T('fit.goodText', 'Texto do quadro verde', { area: true }), tpl: ['vendas'] }, { type: 'strings', path: 'fit.goodItems', label: 'Itens do quadro "com"', tpl: ['vendas2'] }] },
    { tpl: ['vendas', 'vendas2'], key: 'testimonials', title: 'Depoimentos (conversas)', ic: IC.chat, toggle: true, fields: [T('testimonials.eyebrow', 'Chamada'), T('testimonials.title', 'Título'), T('testimonials.highlight', 'Destaque'),
      { type: 'list', path: 'testimonials.chats', label: 'Conversas', itemLabel: (x, i) => x.name || 'Conversa ' + (i + 1), add: () => ({ name: '', status: 'online', messages: [] }), fields: [T('name', 'Nome'), T('status', 'Status', { hint: 'Ex.: online' }),
        { type: 'list', path: 'messages', label: 'Mensagens', itemLabel: (x, i) => (x.me ? 'Você: ' : '') + (x.text || 'Mensagem ' + (i + 1)).slice(0, 40), add: () => ({ text: '', time: '', me: false }), fields: [T('text', 'Mensagem', { area: true }), T('time', 'Hora', { hint: 'Ex.: 14:18' }), { type: 'bool', path: 'me', label: 'Mensagem sua (verde, à direita)', def: false }] }] }] },
    { tpl: ['vendas', 'vendas2'], key: 'guarantee', title: 'Garantia', ic: IC.tag, toggle: true, fields: [T('guarantee.days', 'Dias de garantia'), T('guarantee.eyebrow', 'Chamada'), T('guarantee.title', 'Título'), T('guarantee.text', 'Texto', { area: true })] },
    { tpl: ['vendas', 'vendas2'], key: 'final', title: 'Chamada final e rodapé', ic: IC.click, fields: [T('final.title', 'Título'), T('final.highlight', 'Destaque'), T('final.text', 'Texto', { area: true, hint: 'Escreva {vagas} para mostrar o número de vagas.' }), T('final.ctaText', 'Botão'), T('final.note', 'Observação abaixo do botão'), T('footer.owner', 'Nome no rodapé'), { ...T('footer.terms', 'Link dos termos de uso (opcional)'), tpl: ['vendas2'] }, { ...T('footer.privacy', 'Link da política de privacidade (opcional)'), tpl: ['vendas2'] }] },
    { tpl: ['vendas', 'vendas2'], key: 'toast', title: 'Aviso de compra (canto da tela)', ic: IC.bell, fields: [{ type: 'strings', path: 'toast.names', label: 'Nomes de quem comprou', placeholder: 'Ex.: João Vitor', hint: 'Use só nomes de compradores reais. Vazio = não mostra o aviso.' }, T('toast.text', 'Texto depois do nome', { hint: 'Ex.: adquiriu o Método LP' }), T('toast.sub', 'Texto pequeno')] },
    { not: ['atelie', 'vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'blocks', title: 'Blocos de conteúdo', ic: IC.layout, fields: [
      { type: 'list', path: 'blocks', label: 'Blocos (benefícios, categorias, passos, regras…)', itemLabel: (x, i) => (x.eyebrow || x.title || 'Bloco ' + (i + 1)), add: () => ({ kind: 'cards', eyebrow: '', title: '', highlight: '', sub: '', alt: false, center: false, items: [] }), fields: [
        { type: 'select', path: 'kind', label: 'Tipo', options: [['cards', 'Cartões com ícone'], ['steps', 'Passos numerados'], ['checks', 'Lista com checks']] },
        T('eyebrow', 'Chamada (ex.: BENEFÍCIOS)'), T('title', 'Título'), T('highlight', 'Destaque do título'), T('sub', 'Texto abaixo do título', { area: true }),
        { type: 'bool', path: 'alt', label: 'Fundo alternado', def: false }, { type: 'bool', path: 'center', label: 'Título centralizado', def: false },
        { type: 'list', path: 'items', label: 'Itens', itemLabel: (x, i) => x.t || 'Item ' + (i + 1), add: () => ({ icon: 'alvo', t: '', d: '', note: '' }), fields: [
          { type: 'select', path: 'icon', label: 'Ícone (cartões)', options: ICONS }, T('t', 'Título'), T('d', 'Texto', { area: true, hint: 'Use **assim** para negrito.' }), T('note', 'Observação (opcional)')] }] }] },
    { not: ['atelie', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'faq', title: 'Perguntas frequentes', ic: IC.info, toggle: true, fields: [
      T('faq.eyebrow', 'Chamada'), T('faq.title', 'Título'), T('faq.highlight', 'Destaque'),
      { type: 'list', path: 'faq.items', label: 'Perguntas', itemLabel: (x, i) => x.q || 'Pergunta ' + (i + 1), add: () => ({ q: '', a: '' }), fields: [T('q', 'Pergunta'), T('a', 'Resposta', { area: true })] }] },
    { not: ['vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'gallery', title: 'Galeria de fotos', ic: IC.img, toggle: true, fields: [
      { type: 'images', path: 'gallery.photos', label: 'Carrossel principal (fotos altas)', not: ['atelie'] },
      { type: 'images', path: 'gallery.round', label: 'Carrossel de fotos redondas', not: ['atelie'] },
      { type: 'list', path: 'gallery.groups', label: 'Categorias (abas) da galeria', tpl: ['atelie'], itemLabel: (x, i) => (x.label || 'Categoria ' + (i + 1)) + ' · ' + ((x.photos || []).length) + ' fotos', add: () => ({ label: '', photos: [] }), fields: [T('label', 'Nome da categoria', { hint: 'Ex.: Cachos' }), { type: 'images', path: 'photos', label: 'Fotos', captions: true }] },
      { ...T('gallery.allLabel', 'Nome da aba com todas as fotos', { hint: 'Ex.: Todos' }), tpl: ['atelie'] },
      T('gallery.eyebrow', 'Chamada'), T('gallery.title', 'Título'), T('gallery.highlight', 'Destaque'), { ...T('gallery.after', 'Texto depois do destaque'), tpl: ['atelie'] }, T('gallery.note', 'Texto ao lado'), { ...T('gallery.instagramText', 'Botão do Instagram', { hint: 'Ex.: Ver mais no Instagram ↗' }), tpl: ['atelie'] }] },
    { not: ['atelie', 'vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'videos', title: 'Vídeos', ic: IC.video, toggle: true, fields: [
      { type: 'list', path: 'videos.items', label: 'Vídeos', itemLabel: (x, i) => x.label || 'Vídeo ' + (i + 1), add: () => ({ src: '', poster: '', label: '' }), fields: [{ type: 'video', path: 'src', label: 'Vídeo' }, T('label', 'Legenda'), { type: 'image', path: 'poster', label: 'Capa (opcional)' }] },
      T('videos.eyebrow', 'Chamada'), T('videos.title', 'Título'), T('videos.highlight', 'Destaque')] },
    { not: ['vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'about', title: 'Sobre você', ic: IC.user, toggle: true, fields: [
      { type: 'image', path: 'about.photo', label: 'Foto' }, { type: 'image', path: 'about.photo2', label: 'Segunda foto', tpl: ['atelie'] }, T('about.eyebrow', 'Chamada'), T('about.title', 'Título'), T('about.highlight', 'Destaque'),
      { type: 'list', path: 'about.paragraphs', label: 'Parágrafos', simple: true, itemLabel: (x, i) => (x || '').slice(0, 40) || 'Parágrafo ' + (i + 1), add: () => '' },
      { type: 'strings', path: 'about.tags', label: 'Etiquetas', placeholder: 'Ex.: Cuidado', not: ['atelie'] },
      { type: 'list', path: 'about.pillars', label: 'Pilares', tpl: ['atelie'], itemLabel: (x, i) => x.t || 'Pilar ' + (i + 1), add: () => ({ t: '', d: '' }), fields: [T('t', 'Título'), T('d', 'Texto', { area: true })] },
      { ...T('about.button', 'Texto do botão'), tpl: ['atelie'] }, { ...T('about.buttonMsg', 'Mensagem do WhatsApp do botão'), tpl: ['atelie'] }] },
    { tpl: ['atelie'], key: 'steps', title: 'Como agendar (passos)', ic: IC.list, toggle: true, fields: [T('steps.eyebrow', 'Chamada'), T('steps.title', 'Título'), T('steps.highlight', 'Destaque'),
      { type: 'list', path: 'steps.items', label: 'Passos', itemLabel: (x, i) => x.t || 'Passo ' + (i + 1), add: () => ({ t: '', d: '' }), fields: [T('t', 'Título'), T('d', 'Texto', { area: true })] }] },
    { tpl: ['atelie'], key: 'spotlight', title: 'Destaque (faixa)', ic: IC.info, toggle: true, fields: [T('spotlight.eyebrow', 'Chamada'), T('spotlight.title', 'Título'), T('spotlight.highlight', 'Destaque'), T('spotlight.text', 'Texto', { area: true }), T('spotlight.icon', 'Emoji grande', { hint: 'Ex.: 🤟' })] },
    { not: ['vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'services', title: 'Serviços e preços', ic: IC.list, toggle: true, fields: [
      { type: 'list', path: 'services.items', label: 'Serviços', itemLabel: (x, i) => (x.name || 'Serviço ' + (i + 1)) + (x.price ? ' · R$ ' + x.price : ''), add: () => ({ name: '', price: '', desc: '', photo: '' }), fields: [T('name', 'Nome do serviço'), T('price', 'Preço', { hint: 'Ex.: 120,00' }), { type: 'select', path: 'duration', label: 'Quanto tempo leva', options: [['60', '1 hora'], ['15', '15 minutos'], ['30', '30 minutos'], ['45', '45 minutos'], ['90', '1h30'], ['120', '2 horas'], ['150', '2h30'], ['180', '3 horas'], ['240', '4 horas'], ['300', '5 horas']], hint: 'Quando alguém marca, a agenda fica ocupada por esse tempo.' }, T('desc', 'Descrição curta', { area: true }), { type: 'image', path: 'photo', label: 'Foto do resultado' }, { type: 'strings', path: 'tags', label: 'Etiquetas', placeholder: 'Ex.: Balayage', tpl: ['atelie'] }, { ...T('cta', 'Texto do link', { hint: 'Ex.: Pedir valores ↗' }), tpl: ['atelie'] }, { ...T('msg', 'Mensagem do WhatsApp'), tpl: ['atelie'] }] },
      T('services.eyebrow', 'Chamada'), T('services.title', 'Título'), T('services.highlight', 'Destaque'), T('services.intro', 'Texto de introdução', { area: true }), T('services.note', 'Observação abaixo do carrossel')] },
    { not: ['atelie', 'vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'homeService', title: 'Atendimento a domicílio', ic: IC.pin, toggle: true, fields: [T('homeService.title', 'Título'), T('homeService.text', 'Texto', { area: true }), T('homeService.button', 'Texto do botão')] },
    { not: ['atelie', 'vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'info', title: 'Informações (abas)', ic: IC.info, toggle: true, fields: [
      T('info.eyebrow', 'Chamada'), T('info.title', 'Título'), T('info.highlight', 'Destaque'),
      { type: 'list', path: 'info.tabs', label: 'Abas', itemLabel: (x, i) => x.label || 'Aba ' + (i + 1), add: () => ({ label: '', big: '', title: '', intro: '', items: [] }), fields: [
        T('label', 'Nome da aba'), T('big', 'Destaque grande', { hint: 'Ex.: 24h' }), T('title', 'Título'), T('intro', 'Introdução', { area: true }),
        { type: 'list', path: 'items', label: 'Itens', itemLabel: (x, i) => x.t || 'Item ' + (i + 1), add: () => ({ t: '', d: '' }), fields: [T('t', 'Texto em negrito'), T('d', 'Complemento')] }] }] },
    { not: ['atelie', 'vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'feedback', title: 'Depoimentos', ic: IC.quote, toggle: true, fields: [
      { type: 'list', path: 'feedback.items', label: 'Depoimentos', itemLabel: (x, i) => (x.text || '').slice(0, 38) || 'Depoimento ' + (i + 1), add: () => ({ text: '', author: '' }), fields: [T('text', 'Depoimento', { area: true }), T('author', 'Quem disse (opcional)', { hint: 'Vazio aparece "Cliente"' })] },
      T('feedback.eyebrow', 'Chamada'), T('feedback.title', 'Título'), T('feedback.highlight', 'Destaque')] },
    { not: ['vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'contact', title: 'Contato e rodapé', ic: IC.chat, fields: [
      T('contact.whatsapp', 'WhatsApp que recebe os agendamentos', { hint: 'Com DDD. Ex.: 67 99999-9999' }), T('contact.instagram', 'Instagram (sem @)'), T('contact.address', 'Endereço completo'), T('contact.title', 'Título da chamada final'), T('contact.highlight', 'Destaque da chamada final'),
      T('contact.limit', 'Aviso piscando (modelo Tático)', { hint: 'Ex.: Vagas limitadas por grupo' }), T('contact.text', 'Texto da chamada final', { area: true }), T('contact.ctaText', 'Texto do botão da chamada final'),
      { type: 'strings', path: 'contact.trust', label: 'Selos da chamada final', placeholder: 'Ex.: Gratuito', not: ['atelie'] }, { ...T('footer.disclaimer', 'Aviso no rodapé', { area: true, rows: 4 }), not: ['atelie'] },
      { ...T('contact.eyebrow', 'Chamada acima do título final'), tpl: ['atelie'] }, { ...T('contact.ctaMsg', 'Mensagem do WhatsApp do botão final'), tpl: ['atelie'] },
      { ...T('contact.waPrefix', 'Início de todas as mensagens do WhatsApp', { hint: 'Ex.: Olá, Érica! 😊 ' }), tpl: ['atelie'] },
      { ...T('contact.email', 'E-mail'), tpl: ['atelie'] }, { ...T('contact.mapsUrl', 'Link do mapa (opcional)'), tpl: ['atelie'] },
      { ...T('contact.floatMsg', 'Mensagem do botão verde flutuante'), tpl: ['atelie'] }, { ...T('contact.barText', 'Texto da barra de baixo (celular)'), tpl: ['atelie'] },
      { ...T('footer.left', 'Rodapé (esquerda)'), tpl: ['atelie'] }, { ...T('footer.right', 'Rodapé (direita)'), tpl: ['atelie'] }] },
    { not: ['atelie', 'vendas', 'vendas2', 'mentoria', 'cursos', 'elite', 'produto', 'bio', 'flyer'], key: 'legal', title: 'Termos e privacidade', ic: IC.info, fields: [
      T('legal.termos.updated', 'Termos — linha de atualização', { hint: 'Ex.: Última atualização: 25 de novembro de 2026' }),
      T('legal.termos.body', 'Termos de uso', { area: true, rows: 12, hint: 'Use "## " para títulos, "- " para itens e **negrito**. Vazio = sem página de termos.' }),
      T('legal.privacidade.updated', 'Privacidade — linha de atualização'),
      T('legal.privacidade.body', 'Política de privacidade', { area: true, rows: 12, hint: 'Mesmo formato. Vazio = sem página de privacidade.' })] },
    // ---------- Modelo "mentoria" (Mentoria do Afiliado) ----------
    { tpl: ['mentoria'], key: 'mwa', title: 'WhatsApp, Instagram e topo', ic: IC.chat, fields: [T('wa.number', 'Seu WhatsApp', { hint: 'Com DDD. Ex.: 67 99606-2521' }), T('wa.message', 'Mensagem que a pessoa manda', { area: true }), { type: 'bool', path: 'nav.show', label: 'Mostrar barra fixa no topo', def: false }, { type: 'bool', path: 'fx.enabled', label: 'Efeitos extras (texto revelado, carrossel de prints, botões animados)', def: false }, { type: 'select', path: 'fx.mode', label: 'Quais efeitos', options: [['todos', 'Todos (inclui card 3D e animações nos botões)'], ['leve', 'Recomendados (mais limpo)']] }, T('nav.mark', 'Sigla do topo', { hint: 'Ex.: EA' }), T('nav.cta', 'Botão do topo'),
      T('social.instagram', 'Link do seu Instagram', { hint: 'Ex.: https://www.instagram.com/seu_perfil. Vazio = sem Instagram.' }), T('social.handle', 'Nome do Instagram que aparece', { hint: 'Ex.: @seu_perfil' })] },
    { tpl: ['mentoria'], key: 'mhero', title: 'Capa', ic: IC.home, fields: [T('hero.badge', 'Etiqueta acima do título', { hint: 'Ex.: Turma piloto · vagas limitadas' }), T('hero.title', 'Título'), T('hero.highlight', 'Parte verde do título'), T('hero.subtitle', 'Frase abaixo do título', { area: true, hint: 'Use **assim** para negrito.' }),
      T('hero.author', 'Seu nome'), T('hero.authorRole', 'Texto ao lado do nome'), T('hero.ctaText', 'Texto do botão'), T('hero.micro', 'Frase pequena abaixo do botão'), { type: 'strings', path: 'hero.checks', label: 'Itens com check', placeholder: 'Ex.: 12 encontros ao vivo' }] },
    { tpl: ['mentoria'], key: 'proof', title: 'Print do topo (resultado real)', ic: IC.img, toggle: true, toggleHint: 'Ligado, aparece no lugar do painel desenhado.', fields: [{ type: 'image', path: 'proof.image', label: 'Print' }, { type: 'image', path: 'proof.full', label: 'Print inteiro (ao ampliar, opcional)' }, T('proof.badge', 'Selo acima do print'), T('proof.caption', 'Legenda abaixo', { area: true }), T('proof.alt', 'Descrição do print (para leitores de tela)', { area: true })] },
    { tpl: ['mentoria'], key: 'dash', title: 'Painel de resultados (capa)', ic: IC.layout, toggle: true, fields: [T('dash.title', 'Título do painel'), T('dash.badge', 'Etiqueta do painel'), T('dash.chip1', 'Balão de cima'), T('dash.chip2', 'Balão de baixo'),
      T('dash.prefix', 'Antes do número', { hint: 'Ex.: R$' }), T('dash.value', 'Número grande', { hint: 'Só o número, sem ponto. Ex.: 1500' }), T('dash.sub', 'Texto abaixo do número'),
      { type: 'list', path: 'dash.stats', label: 'Quadrinhos', itemLabel: (x, i) => x.t || 'Quadrinho ' + (i + 1), add: () => ({ icon: 'link', t: '', d: '' }), fields: [{ type: 'select', path: 'icon', label: 'Ícone', options: MICONS }, T('t', 'Título'), T('d', 'Texto pequeno')] },
      { type: 'list', path: 'dash.rows', label: 'Barras', itemLabel: (x, i) => x.label || 'Barra ' + (i + 1), add: () => ({ label: '', value: '', pct: '50', growing: false }), fields: [T('label', 'Nome'), T('value', 'Valor', { hint: 'Ex.: R$ 1.500' }), T('pct', 'Tamanho da barra (0 a 100)'), { type: 'bool', path: 'growing', label: 'Valor em verde com seta', def: false }, { type: 'bool', path: 'check', label: 'Check verde antes do valor', def: false }] },
      { type: 'bool', path: 'dash.tickerOn', label: 'Mostrar faixa de avisos "ao vivo"', def: false, hint: 'Use só acontecimentos reais.' }, T('dash.tickerLabel', 'Nome da faixa de avisos'), { type: 'strings', path: 'dash.ticker', label: 'Avisos que se alternam', placeholder: 'Ex.: 📲 Conteúdo publicado no Instagram' },
      { type: 'strings', path: 'dash.bars', label: 'Gráfico: altura de cada barra (0 a 100)', placeholder: 'Ex.: 50' }, T('dash.barsLeft', 'Legenda do gráfico (esquerda)'), T('dash.barsRight', 'Legenda do gráfico (direita)')] },
    { tpl: ['mentoria'], key: 'marquee', title: 'Faixa animada', ic: IC.wave, toggle: true, fields: [{ type: 'strings', path: 'marquee.words', label: 'Palavras que passam na faixa', placeholder: 'Ex.: Shopee' }] },
    { tpl: ['mentoria'], key: 'quem', title: 'Quem sou eu', ic: IC.user, fields: [{ type: 'image', path: 'quem.photo', label: 'Sua foto' }, T('quem.badge', 'Etiqueta sobre a foto'), T('quem.eyebrow', 'Chamada'), T('quem.title', 'Título'),
      { type: 'list', path: 'quem.paragraphs', label: 'Parágrafos (use **assim** para negrito e ==assim== para verde)', simple: true, itemLabel: (x, i) => (x || '').slice(0, 40) || 'Parágrafo ' + (i + 1), add: () => '' },
      { type: 'list', path: 'quem.chips', label: 'Quadrinhos', itemLabel: (x, i) => x.t || 'Quadrinho ' + (i + 1), add: () => ({ t: '', d: '' }), fields: [T('t', 'Título'), T('d', 'Texto pequeno')] }, T('quem.quote', 'Frase em destaque', { area: true }),
      T('quem.interval', 'Prints ao lado do texto: trocar a cada quantos segundos', { hint: 'Ex.: 5. Mínimo 2.' }),
      { type: 'list', path: 'quem.prints', label: 'Prints ao lado do texto (2 ou mais ficam empilhados)', itemLabel: (x, i) => x.badge || x.caption || 'Print ' + (i + 1), add: () => ({ image: '', full: '', badge: '', caption: '', alt: '', small: false }), fields: [{ type: 'image', path: 'image', label: 'Print' }, { type: 'image', path: 'full', label: 'Print inteiro (ao ampliar, opcional)' }, T('badge', 'Selo acima do print'), T('caption', 'Legenda abaixo', { area: true }), T('alt', 'Descrição do print (para leitores de tela)', { area: true }), { type: 'bool', path: 'small', label: 'Mostrar menor (só quando houver 1 print)', def: false }] }] },
    { tpl: ['mentoria'], key: 'results', title: 'Comissões chegando (prints recentes)', ic: IC.img, toggle: true, fields: [T('results.eyebrow', 'Chamada'), T('results.title', 'Título'), T('results.lead', 'Texto abaixo do título', { area: true }),
      { type: 'list', path: 'results.points', label: 'Itens com check', simple: true, itemLabel: (x, i) => (x || '').slice(0, 40) || 'Item ' + (i + 1), add: () => '' },
      T('results.interval', 'Trocar de print a cada quantos segundos', { hint: 'Ex.: 5. Mínimo 2.' }),
      { type: 'list', path: 'results.prints', label: 'Prints (2 ou mais ficam empilhados e trocam sozinhos)', itemLabel: (x, i) => x.badge || x.caption || 'Print ' + (i + 1), add: () => ({ image: '', full: '', badge: '', caption: '', alt: '' }), fields: [{ type: 'image', path: 'image', label: 'Print' }, { type: 'image', path: 'full', label: 'Print inteiro (ao ampliar, opcional)' }, T('badge', 'Selo acima do print'), T('caption', 'Legenda abaixo (números ficam verdes e sobem sozinhos)', { area: true }), T('alt', 'Descrição do print (para leitores de tela)', { area: true })] }] },
    { tpl: ['mentoria'], key: 'fit', title: 'Para quem é', ic: IC.list, toggle: true, fields: [T('fit.eyebrow', 'Chamada'), T('fit.title', 'Título'), T('fit.lead', 'Texto abaixo do título', { area: true }),
      T('fit.yesTitle', 'Título do quadro "é para você"'), { type: 'list', path: 'fit.yes', label: 'É para você (use **assim** para negrito)', simple: true, itemLabel: (x, i) => (x || '').slice(0, 40) || 'Item ' + (i + 1), add: () => '' },
      T('fit.noTitle', 'Título do quadro "não é para você"'), { type: 'list', path: 'fit.no', label: 'Não é para você', simple: true, itemLabel: (x, i) => (x || '').slice(0, 40) || 'Item ' + (i + 1), add: () => '' }] },
    { tpl: ['mentoria'], key: 'map', title: 'Mapa da mentoria (semanas)', ic: IC.list, toggle: true, fields: [T('map.eyebrow', 'Chamada'), T('map.title', 'Título'), T('map.lead', 'Texto abaixo do título', { area: true }), T('map.goalLabel', 'Texto antes da meta', { hint: 'Ex.: Meta da semana:' }), T('map.howTitle', 'Título do quadro dos encontros'),
      { type: 'list', path: 'map.how', label: 'Como funcionam os encontros (itens)', itemLabel: (x, i) => (x.t || '').slice(0, 40) || 'Item ' + (i + 1), add: () => ({ icon: 'calendario', t: '' }), fields: [{ type: 'select', path: 'icon', label: 'Ícone', options: MICONS }, T('t', 'Texto', { area: true })] },
      { type: 'list', path: 'map.weeks', label: 'Semanas', itemLabel: (x, i) => x.t || 'Semana ' + (i + 1), add: () => ({ tag: '', t: '', d: '', goal: '' }), fields: [T('tag', 'Etiqueta', { hint: 'Ex.: Etapa 01 · 3 encontros' }), T('t', 'Título'), T('d', 'Texto', { area: true }), T('goal', 'Meta')] }] },
    { tpl: ['mentoria'], key: 'tools', title: 'Ferramentas (tabela grátis / pago)', ic: IC.list, toggle: true, fields: [T('tools.eyebrow', 'Chamada'), T('tools.title', 'Título'), T('tools.lead', 'Texto abaixo do título', { area: true }),
      T('tools.colFree', 'Nome da coluna verde', { hint: 'Ex.: Grátis' }), T('tools.colPaid', 'Nome da coluna dourada', { hint: 'Ex.: Pago' }),
      { type: 'list', path: 'tools.items', label: 'Ferramentas', itemLabel: (x, i) => x.name || 'Ferramenta ' + (i + 1), add: () => ({ name: '', mark: '', color: '#22C55E', free: true, paid: false, tag: '' }), fields: [T('name', 'Nome'), { type: 'image', path: 'img', label: 'Ícone oficial (imagem quadrada, opcional)' }, T('mark', 'Letras do quadradinho (se não tiver imagem)', { hint: 'Ex.: GPT. Vazio = ícone verde.' }), { type: 'select', path: 'icon', label: 'Ícone verde (sem imagem e sem letras)', options: MICONS }, T('color', 'Cor do quadradinho', { hint: 'Ex.: #10A37F' }), { type: 'bool', path: 'free', label: 'Usa no grátis (check verde)', def: false }, { type: 'bool', path: 'paid', label: 'Usa no pago (check dourado)', def: false }, T('tag', 'Etiqueta no lugar dos checks', { hint: 'Ex.: Incluso. Vazio = mostra os checks.' }), { type: 'bool', path: 'lock', label: 'Mostrar cadeado (ferramenta secreta)', def: false }] },
      T('tools.note', 'Frase abaixo da tabela', { area: true, hint: 'Use **assim** para verde.' })] },
    { tpl: ['mentoria'], key: 'errors', title: 'Erros que eu cometi', ic: IC.info, toggle: true, fields: [T('errors.eyebrow', 'Chamada'), T('errors.title', 'Título'), T('errors.text', 'Texto', { area: true, rows: 5 }),
      { type: 'image', path: 'errors.shot.image', label: 'Print' }, { type: 'image', path: 'errors.shot.full', label: 'Print inteiro (ao ampliar, opcional)' }, T('errors.shot.badge', 'Selo acima do print'), T('errors.shot.caption', 'Legenda abaixo do print'), T('errors.shot.alt', 'Descrição do print (para leitores de tela)', { area: true }),
      { type: 'list', path: 'errors.items', label: 'Erros (lista com alerta)', simple: true, itemLabel: (x, i) => (x || '').slice(0, 40) || 'Erro ' + (i + 1), add: () => '' }, T('errors.close', 'Frase de fechamento', { area: true })] },
    { tpl: ['mentoria'], key: 'incl', title: 'O que está incluído', ic: IC.layout, toggle: true, fields: [T('incl.eyebrow', 'Chamada'), T('incl.title', 'Título'), T('incl.lead', 'Texto abaixo do título', { area: true }),
      { type: 'list', path: 'incl.items', label: 'Cartões', itemLabel: (x, i) => x.t || 'Cartão ' + (i + 1), add: () => ({ icon: 'estrela', t: '', d: '' }), fields: [{ type: 'select', path: 'icon', label: 'Ícone', options: MICONS }, T('t', 'Título'), T('d', 'Texto', { area: true })] }] },
    { tpl: ['mentoria'], key: 'bonus', title: 'Bônus', ic: IC.tag, toggle: true, fields: [T('bonus.eyebrow', 'Chamada'), T('bonus.title', 'Título'), T('bonus.highlight', 'Parte verde do título'), T('bonus.text', 'Texto', { area: true, hint: 'Use **assim** para negrito.' }), T('bonus.note', 'Quadro com check', { area: true }),
      T('bonus.mockTitle', 'Exemplo: título'), T('bonus.mockBadge', 'Exemplo: etiqueta'), { type: 'list', path: 'bonus.mockItems', label: 'Exemplo: itens', itemLabel: (x, i) => x.t || 'Item ' + (i + 1), add: () => ({ t: '', d: '' }), fields: [T('t', 'Nome'), T('d', 'Texto pequeno')] }, T('bonus.mockCaption', 'Exemplo: legenda')] },
    { tpl: ['mentoria'], key: 'invest', title: 'Preço e vaga', ic: IC.tag, toggle: true, fields: [T('invest.eyebrow', 'Chamada'), T('invest.title', 'Título'), T('invest.flag', 'Etiqueta do quadro'), T('invest.label', 'Texto acima do preço'), T('invest.price', 'Preço', { hint: 'Ex.: R$ 347' }), T('invest.installments', 'Parcelas (abaixo do preço)', { hint: 'Ex.: ou 2x de R$ 173,50 sem juros no cartão. Vazio = sem linha.' }), T('invest.note', 'Texto abaixo do preço', { area: true }),
      { type: 'list', path: 'invest.items', label: 'Itens do quadro', simple: true, itemLabel: (x, i) => (x || '').slice(0, 40) || 'Item ' + (i + 1), add: () => '' }, T('invest.ctaText', 'Texto do botão'), T('invest.micro', 'Frase abaixo do botão'), T('invest.warning', 'Aviso abaixo do quadro', { area: true, hint: 'Use **assim** para negrito. Vazio = sem aviso.' })] },
    { tpl: ['mentoria'], key: 'faq', title: 'Perguntas frequentes', ic: IC.info, toggle: true, fields: [T('faq.eyebrow', 'Chamada'), T('faq.title', 'Título'),
      { type: 'list', path: 'faq.items', label: 'Perguntas', itemLabel: (x, i) => x.q || 'Pergunta ' + (i + 1), add: () => ({ q: '', a: '' }), fields: [T('q', 'Pergunta'), T('a', 'Resposta', { area: true, hint: 'Use **assim** para negrito.' })] }] },
    { tpl: ['mentoria'], key: 'mfoot', title: 'Fim da página e rodapé', ic: IC.chat, fields: [T('faq.more', 'Frase abaixo das perguntas'), T('faq.moreLink', 'Link do WhatsApp abaixo das perguntas'), T('footer.line', 'Rodapé: primeira linha'), T('footer.owner', 'Rodapé: nome do ©'), T('footer.waText', 'Rodapé: botão do WhatsApp'), T('footer.fab', 'Texto do botão verde flutuante')] },
    { tpl: ['bio'], key: 'bprofile', title: 'Perfil', ic: IC.user, fields: [{ type: 'image', path: 'profile.photo', label: 'Sua foto (quadrada)' }, { type: 'bool', path: 'profile.medal', label: 'Foto maior, estilo medalhão', def: false }, { type: 'select', path: 'look', label: 'Cor da página', options: [['verde', 'Verde (estilo Mentoria)'], ['laranja', 'Laranja (estilo Toy Master)'], ['rosa', 'Rosa claro (feminino)']] }, T('profile.name', 'Nome'), T('profile.badge', 'Selo na foto (opcional)', { hint: 'Ex.: Afiliado desde 2026' }), T('profile.bio', 'Frase sobre você', { area: true, hint: 'Use **assim** para negrito e ==assim== para verde.' }),
      T('social.instagram', 'Link do Instagram', { hint: 'Ex.: https://www.instagram.com/seu_perfil' }), T('social.handle', 'Seu @ (opcional)'), T('social.whatsapp', 'Seu WhatsApp', { hint: 'Com DDD. Os cartões sem link vão para este WhatsApp.' })] },
    { tpl: ['bio'], key: 'bcards', title: 'Cartões', ic: IC.list, fields: [T('cardsTitle', 'Título acima dos cartões (opcional)', { hint: 'Ex.: Escolha por onde começar' }),
      { type: 'list', path: 'cards', label: 'Cartões (arraste para mudar a ordem)', itemLabel: (x, i) => (x.title || 'Cartão ' + (i + 1)) + (x.enabled === false ? ' (escondido)' : ''), add: () => ({ title: '', desc: '', tag: '', icon: 'link', image: '', url: '', waMsg: '', featured: false, enabled: true }), fields: [
        T('title', 'Título'), T('desc', 'Frase curta'), T('tag', 'Etiqueta (opcional)', { hint: 'Ex.: Vagas abertas, Novo, Grátis' }),
        { type: 'select', path: 'icon', label: 'Ícone', options: [['mentoria', 'Mentoria / chapéu'], ['site', 'Site / computador'], ['paginas', 'Páginas'], ['curso', 'Curso / vídeo'], ['prompt', 'Prompt / brilho'], ['dinheiro', 'Dinheiro'], ['carrinho', 'Compras'], ['grupo', 'Grupo'], ['presente', 'Presente'], ['link', 'Link'], ['whatsapp', 'WhatsApp']] },
        { type: 'image', path: 'image', label: 'Imagem no lugar do ícone (opcional)' },
        T('url', 'Link do cartão', { hint: 'Deixe vazio para ir ao seu WhatsApp.' }), T('waMsg', 'Mensagem pronta do WhatsApp (se o link estiver vazio)'),
        { type: 'bool', path: 'featured', label: 'Destacar (borda de luz)', def: false }, { type: 'bool', path: 'enabled', label: 'Mostrar este cartão', def: true }] },
      T('footer.text', 'Frase no rodapé (opcional)')] },
    { tpl: ['produto'], key: 'plink', title: 'Link de afiliado e botões', ic: IC.click, fields: [{ type: 'select', path: 'look', label: 'Cores da página', options: [['escuro', 'Escuro com verde'], ['nude', 'Nude com dourado (botão amarelo)'], ['rosa', 'Rosé com preto (elegante)']] },
      T('link', 'Seu link de afiliado do Mercado Livre', { hint: 'Todos os botões da página vão para este link. Cole o link completo (começa com https://).' }),
      T('searchFallback', 'Busca no Mercado Livre enquanto não tiver o link', { hint: 'Só é usada se o campo acima estiver vazio. Ex.: cinta modeladora 16 barbatanas' }),
      T('ctaText', 'Texto dos botões', { hint: 'Ex.: VER DISPONIBILIDADE NO MERCADO LIVRE' }), T('sticky.text', 'Texto do botão fixo no rodapé (celular)', { hint: 'Vazio = mesmo texto dos botões.' })] },
    { tpl: ['produto'], key: 'phero', title: 'Capa', ic: IC.home, fields: [T('hero.badge', 'Selo acima do título', { hint: 'Ex.: Mais vendido' }), T('hero.title', 'Título'), T('hero.highlight', 'Parte verde do título'), T('hero.subtitle', 'Subtítulo', { area: true, hint: 'Use **assim** para negrito.' }), T('hero.micro', 'Frase de confiança embaixo do botão'),
      { type: 'list', path: 'hero.photos', label: 'Fotos do produto (arrastar para o lado)', itemLabel: (x, i) => x.alt || 'Foto ' + (i + 1), add: () => ({ src: '', alt: '' }), fields: [{ type: 'image', path: 'src', label: 'Foto (quadrada fica melhor)' }, T('tag', 'Etiqueta na foto (opcional)', { hint: 'Ex.: Frente, Lateral, Costas' }), T('alt', 'Descrição da foto', { hint: 'Ajuda quem usa leitor de tela.' })] }] },
    { tpl: ['produto'], key: 'video', title: 'Vídeo', ic: IC.video, toggle: true, fields: [T('video.eyebrow', 'Chamada'), T('video.title', 'Título'), T('video.highlight', 'Parte verde do título'), { type: 'video', path: 'video.src', label: 'Vídeo (de preferência curto e leve)' }, { type: 'image', path: 'video.poster', label: 'Capa do vídeo' }, T('video.phrase', 'Frase de impacto abaixo do vídeo', { area: true, hint: 'Use **assim** para negrito e ==assim== para verde.' })] },
    { tpl: ['produto'], key: 'benefits', title: 'Benefícios', ic: IC.list, toggle: true, fields: [T('benefits.eyebrow', 'Chamada'), T('benefits.title', 'Título'), T('benefits.highlight', 'Parte verde do título'),
      { type: 'list', path: 'benefits.items', label: 'Benefícios', itemLabel: (x, i) => x.t || 'Benefício ' + (i + 1), add: () => ({ icon: 'check', t: '', d: '' }), fields: [{ type: 'select', path: 'icon', label: 'Ícone', options: [['barbatanas', 'Barbatanas'], ['regulagem', 'Colchetes'], ['discreta', 'Roupa'], ['postura', 'Postura'], ['conforto', 'Coração'], ['cores', 'Cores'], ['escudo', 'Escudo'], ['caminhao', 'Entrega'], ['estrela', 'Estrela'], ['check', 'Check']] }, T('t', 'Título'), T('d', 'Texto', { area: true })] }] },
    { tpl: ['produto'], key: 'sizes', title: 'Tabela de medidas', ic: IC.list, toggle: true, fields: [T('sizes.eyebrow', 'Chamada'), T('sizes.title', 'Título'), T('sizes.highlight', 'Parte verde do título'), T('sizes.intro', 'Texto acima da tabela', { area: true }), T('sizes.head', 'Nome da medida', { hint: 'Ex.: Cintura' }),
      { type: 'list', path: 'sizes.rows', label: 'Tamanhos', itemLabel: (x, i) => (x.size || 'Tamanho ' + (i + 1)) + (x.range ? ' · ' + x.range : ''), add: () => ({ size: '', label: '', range: '' }), fields: [T('size', 'Tamanho', { hint: 'Ex.: M' }), T('label', 'Nome pequeno (opcional)', { hint: 'Ex.: Extra pequeno' }), T('range', 'Medida', { hint: 'Ex.: 73 a 79 cm' })] },
      { type: 'list', path: 'sizes.tips', label: 'Avisos', itemLabel: (x, i) => x.t || 'Aviso ' + (i + 1), add: () => ({ kind: 'ok', t: '', d: '' }), fields: [{ type: 'select', path: 'kind', label: 'Cor', options: [['warn', 'Amarelo (atenção)'], ['no', 'Vermelho (não faça)'], ['ok', 'Verde (dica)']] }, T('t', 'Título'), T('d', 'Texto')] },
      T('sizes.note', 'Frase abaixo da tabela')] },
    { tpl: ['produto'], key: 'stats', title: 'Prova social', ic: IC.quote, toggle: true, fields: [T('stats.eyebrow', 'Chamada'), T('stats.title', 'Título'), T('stats.highlight', 'Parte verde do título'),
      T('stats.rating', 'Nota no Mercado Livre', { hint: 'Ex.: 4.6 — copie do anúncio. Vazio = não mostra.' }), T('stats.sold', 'Vendidos', { hint: 'Ex.: +50 mil vendidos' }), T('stats.shares', 'Compartilhamentos', { hint: 'Ex.: +1000 compartilhamentos' }), T('stats.seal', 'Selo do anúncio', { hint: 'Ex.: Mais vendido' }), T('stats.note', 'Observação pequena', { hint: 'Ex.: Dados do anúncio em dez/2026. Podem mudar.' }),
      T('reviews.title', 'Título das avaliações'),
      { type: 'list', path: 'reviews.items', label: 'Avaliações reais (copie do anúncio; não invente)', itemLabel: (x, i) => (x.name || 'Avaliação ' + (i + 1)) + (x.text ? ' · ' + x.text.slice(0, 30) : ''), add: () => ({ name: '', stars: 5, text: '', photo: '', date: '' }), fields: [T('text', 'O que a pessoa escreveu', { area: true }), { type: 'select', path: 'stars', label: 'Estrelas', options: [[5, '5 estrelas'], [4, '4 estrelas'], [3, '3 estrelas']] }, T('name', 'Nome (opcional)', { hint: 'Ex.: Compradora de Campo Grande' }), T('date', 'Data (opcional)'), { type: 'image', path: 'photo', label: 'Foto que a pessoa enviou (opcional)' }] }] },
    { tpl: ['produto'], key: 'faq', title: 'Perguntas frequentes', ic: IC.info, toggle: true, fields: [T('faq.eyebrow', 'Chamada'), T('faq.title', 'Título'), T('faq.highlight', 'Parte verde do título'),
      { type: 'list', path: 'faq.items', label: 'Perguntas', itemLabel: (x, i) => x.q || 'Pergunta ' + (i + 1), add: () => ({ q: '', a: '' }), fields: [T('q', 'Pergunta'), T('a', 'Resposta', { area: true, hint: 'Use **assim** para negrito.' })] },
      { type: 'bool', path: 'contact.enabled', label: 'Mostrar contato do WhatsApp (discreto, abaixo das perguntas)', def: false }, T('contact.whatsapp', 'Seu WhatsApp', { hint: 'Com DDD. Ex.: 67 99999-9999' }), T('contact.text', 'Frase antes do link'), T('contact.linkText', 'Texto do link'), T('contact.message', 'Mensagem que já vem escrita', { area: true }), T('contact.note', 'Aviso pequeno embaixo')] },
    { tpl: ['produto'], key: 'grupo', title: 'Grupo VIP no fim da página', ic: IC.chat, toggle: true, fields: [T('grupo.url', 'Link do grupo do WhatsApp', { hint: 'Começa com https://chat.whatsapp.com/' }), T('grupo.title', 'Título'), T('grupo.text', 'Texto', { area: true }), T('grupo.button', 'Texto do botão'), T('grupo.note', 'Frase pequena embaixo do botão')] },
    { tpl: ['produto'], key: 'pfinal', title: 'Fechamento e rodapé', ic: IC.arrowUR, fields: [T('final.title', 'Título do fechamento'), T('final.text', 'Texto do fechamento', { area: true }), T('final.ctaText', 'Texto do botão do fechamento', { hint: 'Vazio = mesmo texto dos botões.' }), T('footer.disclaimer', 'Aviso do rodapé', { area: true }), T('footer.owner', 'Nome no rodapé')] },
  ];

  let pvTimer, pvFrame, saveBar;
  function changed() {
    S.dirty = JSON.stringify(S.cfg) !== S.saved;
    if (saveBar) saveBar.classList.toggle('show', S.dirty);
    clearTimeout(pvTimer); pvTimer = setTimeout(refreshPreview, 500);
  }
  async function refreshPreview() {
    if (!pvFrame) return;
    try {
      const htmlStr = await api('/api/page/preview', { method: 'POST', body: JSON.stringify({ config: S.cfg }) });
      const y = (() => { try { return pvFrame.contentWindow.scrollY; } catch (_) { return 0; } })();
      pvFrame.srcdoc = htmlStr.replace('</body>', `<script>addEventListener('load',()=>scrollTo(0,${y || 0}))<\/script></body>`);
    } catch (e) { /* ignora erro de prévia */ }
  }

  function fieldText(obj, f) {
    const id = 'f' + Math.random().toString(36).slice(2, 8);
    const input = f.type === 'textarea' ? h('textarea', { id, rows: f.rows || 3, placeholder: f.placeholder || '' }) : h('input', { id, type: 'text', placeholder: f.placeholder || '' });
    input.value = get(obj, f.path) ?? '';
    input.addEventListener('input', () => { set(obj, f.path, input.value); changed(); f.onInput && f.onInput(); });
    return h('div', { class: 'f' }, h('label', { for: id }, f.label), input, f.hint ? h('small', {}, f.hint) : null);
  }
  function fieldMedia(obj, f) {
    const kind = f.type === 'video' ? 'video' : 'image';
    const wrap = h('div', { class: 'f' });
    const draw = () => {
      const url = get(obj, f.path);
      const thumb = h('div', { class: 'thumb' }, url ? (kind === 'video' ? h('video', { src: url, muted: true, preload: 'metadata' }) : h('img', { src: url, alt: '' })) : h('div', { style: 'display:flex;align-items:center;justify-content:center;height:100%;color:#6B5A6E' }, icon(kind === 'video' ? IC.video : IC.img, 26)));
      wrap.replaceChildren(h('span', {}, f.label), h('div', { class: 'pick-one' }, thumb,
        h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: async () => { const u = await pickMedia({ kind }); if (u) { set(obj, f.path, u); changed(); draw(); } } }, url ? 'Trocar' : (kind === 'video' ? 'Escolher vídeo' : 'Escolher foto')),
        url ? h('button', { type: 'button', class: 'mini', 'aria-label': 'Remover', onclick: () => { set(obj, f.path, ''); changed(); draw(); } }, icon(IC.trash, 16)) : null));
    };
    draw();
    return wrap;
  }
  function fieldImages(obj, f) {
    const wrap = h('div', { class: 'f' });
    const draw = () => {
      const arr = get(obj, f.path) || [];
      const tiles = arr.map((p, i) => h('div', { class: 'thumb' }, h('img', { src: p.src, alt: p.alt || '' }),
        h('div', { class: 'tb' },
          i > 0 ? h('button', { type: 'button', class: 'tbtn', 'aria-label': 'Mover para a esquerda', onclick: () => { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); changed(); draw(); } }, icon(IC.left, 14)) : null,
          h('button', { type: 'button', class: 'tbtn', 'aria-label': 'Remover foto', onclick: () => { arr.splice(i, 1); changed(); draw(); } }, icon(IC.x, 14))),
        f.captions ? h('input', { class: 'cap-in', type: 'text', value: p.alt === 'Foto' ? '' : p.alt || '', placeholder: 'Legenda', 'aria-label': 'Legenda da foto ' + (i + 1), oninput: (ev) => { p.alt = ev.target.value; changed(); } }) : null));
      const add = h('button', { type: 'button', class: 'add-tile', onclick: async () => {
        const urls = await pickMedia({ kind: 'image', multiple: true });
        if (urls && urls.length) { const a = get(obj, f.path) || []; urls.forEach((u) => a.push({ src: u, alt: 'Foto' })); set(obj, f.path, a); changed(); draw(); }
      } }, icon(IC.plus, 22), 'Adicionar');
      wrap.replaceChildren(h('span', {}, f.label, h('small', {}, ` · ${arr.length} foto${arr.length === 1 ? '' : 's'}`)), h('div', { class: 'thumbs' }, ...tiles, add));
    };
    draw();
    return wrap;
  }
  function fieldStrings(obj, f) {
    const wrap = h('div', { class: 'f' });
    const draw = () => {
      const arr = get(obj, f.path) || [];
      const input = h('input', { type: f.time ? 'time' : 'text', placeholder: f.placeholder || '', 'aria-label': 'Novo item: ' + f.label });
      const addIt = () => { const v = input.value.trim(); if (!v) return; arr.push(v); if (f.time) arr.sort(); set(obj, f.path, arr); changed(); draw(); };
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addIt(); } });
      wrap.replaceChildren(h('span', {}, f.label),
        h('div', { class: 'strs' }, arr.map((s, i) => h('span', { class: 'str' }, s, h('button', { type: 'button', 'aria-label': 'Remover ' + s, onclick: () => { arr.splice(i, 1); changed(); draw(); } }, '×')))),
        h('div', { class: 'str-add' }, input, h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: addIt }, 'Adicionar')));
    };
    draw();
    return wrap;
  }
  function fieldWeekdays(obj, f) {
    const names = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const arr = get(obj, f.path) || [];
    return h('fieldset', { class: 'f', style: 'border:0;padding:0;margin:0' }, h('legend', { style: 'margin-bottom:6px' }, f.label),
      h('div', { class: 'days' }, names.map((n, i) => {
        const cb = h('input', { type: 'checkbox', checked: arr.includes(i) });
        cb.addEventListener('change', () => { const a = new Set(get(obj, f.path) || []); cb.checked ? a.add(i) : a.delete(i); set(obj, f.path, [...a].sort()); changed(); });
        return h('label', { class: 'day' }, cb, h('span', {}, n));
      })), h('small', {}, 'Marcados = fechado. A cliente não consegue escolher esses dias.'));
  }
  function fieldTheme(obj) {
    const wrap = h('div', { class: 'f' });
    const draw = () => {
      const t = obj.theme = obj.theme || {};
      const color = (k, label) => { const inp = h('input', { type: 'color', value: t[k] || '#000000', 'aria-label': label }); inp.addEventListener('input', () => { t[k] = inp.value; changed(); }); return h('label', { class: 'color' }, inp, label); };
      wrap.replaceChildren(
        h('span', {}, 'Combinações prontas'),
        h('div', { class: 'presets' }, PRESETS.map(([n, p]) => h('button', { type: 'button', class: 'preset', title: n, 'aria-label': 'Usar combinação ' + n, style: `background:linear-gradient(135deg,${p.accent} 0 50%,${p.bg} 50%)`, onclick: () => { Object.assign(t, p); changed(); draw(); } }))),
        h('span', { style: 'margin-top:8px' }, 'Ajuste fino'),
        h('div', { class: 'colors' }, color('accent', 'Cor principal'), color('accent2', 'Cor de apoio'), color('bg', 'Fundo'), color('cream', 'Cor clara')));
    };
    draw();
    return wrap;
  }
  // Horário de funcionamento: dias, abre/fecha, almoço, intervalo e feriados
  const WD = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  function ensureSchedule(obj) {
    obj.booking = obj.booking || {};
    const b = obj.booking;
    if (b.schedule && Array.isArray(b.schedule.days)) return b.schedule;
    // primeira vez: monta a partir dos horários antigos da página
    const mins = (b.times || []).map((t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; }).filter((x) => x != null).sort((x, y) => x - y);
    const hh = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const start = mins.length ? hh(mins[0]) : '08:00', end = mins.length ? hh(Math.min(mins[mins.length - 1] + 60, 23 * 60 + 59)) : '18:00';
    let lunch = { on: false, start: '12:00', end: '13:00' };
    for (let i = 1; i < mins.length; i++) if (mins[i] - mins[i - 1] >= 120) { lunch = { on: true, start: hh(mins[i - 1] + 60), end: hh(mins[i]) }; break; }
    const closed = b.closedWeekdays || [0];
    return { days: WD.map((_, i) => ({ on: !closed.includes(i), start, end })), lunch, step: 60, _new: true };
  }
  function fieldSchedule(obj) {
    const sc = ensureSchedule(obj);
    const save = () => { delete sc._new; obj.booking.schedule = sc; obj.booking.closedWeekdays = sc.days.map((d, i) => (d.on ? null : i)).filter((x) => x != null); changed(); };
    const time = (val, onv, label) => { const i = h('input', { type: 'time', value: val, step: 300, 'aria-label': label }); i.addEventListener('change', () => { onv(i.value); save(); }); return i; };
    const rows = sc.days.map((d, i) => {
      const cb = h('input', { type: 'checkbox', checked: d.on, 'aria-label': 'Atende ' + WD[i] });
      const st = time(d.start, (v) => { d.start = v; }, 'Abre ' + WD[i]);
      const en = time(d.end, (v) => { d.end = v; }, 'Fecha ' + WD[i]);
      const row = h('div', { class: 'sch-row' + (d.on ? '' : ' off') }, h('label', { class: 'switch sm' }, cb, h('span')), h('b', {}, WD[i]), h('span', { class: 'sch-t' }, st, h('i', {}, 'às'), en), h('span', { class: 'sch-closed' }, 'Fechado'));
      cb.addEventListener('change', () => { d.on = cb.checked; row.classList.toggle('off', !d.on); save(); });
      return row;
    });
    const copyBtn = h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: () => { const f = sc.days.find((x) => x.on) || sc.days[1]; sc.days.forEach((x) => { if (x.on) { x.start = f.start; x.end = f.end; } }); save(); pagePagina(); } }, 'Usar o mesmo horário em todos os dias abertos');
    const lcb = h('input', { type: 'checkbox', checked: !!sc.lunch?.on, 'aria-label': 'Pausa para almoço' });
    sc.lunch = sc.lunch || { on: false, start: '12:00', end: '13:00' };
    const lrow = h('div', { class: 'sch-row' + (sc.lunch.on ? '' : ' off') }, h('label', { class: 'switch sm' }, lcb, h('span')), h('b', {}, 'Almoço'), h('span', { class: 'sch-t' }, time(sc.lunch.start, (v) => { sc.lunch.start = v; }, 'Início do almoço'), h('i', {}, 'às'), time(sc.lunch.end, (v) => { sc.lunch.end = v; }, 'Fim do almoço')), h('span', { class: 'sch-closed' }, 'Sem pausa'));
    lcb.addEventListener('change', () => { sc.lunch.on = lcb.checked; lrow.classList.toggle('off', !lcb.checked); save(); });
    const step = h('select', { 'aria-label': 'Intervalo entre horários' }, [15, 20, 30, 45, 60].map((n) => h('option', { value: n, selected: Number(sc.step || 60) === n }, n === 60 ? 'De 1 em 1 hora' : 'A cada ' + n + ' minutos')));
    step.addEventListener('change', () => { sc.step = Number(step.value); save(); });
    const hol = h('input', { type: 'checkbox', checked: !!obj.booking.noHolidays, 'aria-label': 'Não atendo em feriados' });
    hol.addEventListener('change', () => { obj.booking.noHolidays = hol.checked; changed(); });
    const showH = h('input', { type: 'checkbox', checked: obj.booking.showHours !== false, 'aria-label': 'Mostrar o quadro Horário de atendimento' });
    showH.addEventListener('change', () => { obj.booking.showHours = showH.checked; changed(); });
    return h('div', { class: 'f sch' },
      h('label', {}, 'Dias e horário de atendimento'),
      h('div', { class: 'sch-list' }, rows), copyBtn,
      h('label', { style: 'margin-top:8px' }, 'Pausa'), h('div', { class: 'sch-list' }, lrow),
      h('label', { style: 'margin-top:8px' }, 'Horários oferecidos ao cliente'), step,
      h('small', {}, 'O cliente só vê horários livres: quando alguém marca, o horário some pelo tempo que o serviço dura (veja a duração em Serviços e preços).'),
      h('label', { class: 'toggle', style: 'margin-top:8px' }, h('span', {}, 'Não atendo em feriados', h('small', { class: 'muted', style: 'display:block;font-weight:400' }, 'Feriados nacionais (Natal, Carnaval, Sexta-feira Santa, Corpus Christi…) ficam fechados para agendamento.')), h('span', { class: 'switch' }, hol, h('span'))),
      h('label', { class: 'toggle', style: 'margin-top:4px' }, h('span', {}, 'Mostrar o quadro "Horário de atendimento" na página', h('small', { class: 'muted', style: 'display:block;font-weight:400' }, 'Montado sozinho com os dias e horários acima (ex.: Seg a sex 9h–19h · Almoço 12h–13h).')), h('span', { class: 'switch' }, showH, h('span'))));
  }
  function fieldContactMode(obj) {
    const cur = contactMode(obj);
    const info = h('p', { class: 'cm-info', role: 'status' }, CONTACT_MODES.find((m) => m[0] === cur)[2]);
    const opts = CONTACT_MODES.map(([v, label]) => h('button', { type: 'button', class: 'cm-opt' + (v === cur ? ' on' : ''), 'aria-pressed': String(v === cur), onclick: () => {
      if (v === contactMode(obj)) return;
      obj.booking = obj.booking || {};
      obj.booking.mode = v === 'whatsapp' ? 'whatsapp' : 'form';
      obj.booking.enabled = v !== 'whatsapp';
      obj.booking.thenWhatsapp = v === 'both';
      changed();
      pagePagina();
    } }, h('span', { class: 'cm-dot', 'aria-hidden': 'true' }), label));
    return h('div', { class: 'f cm' }, h('div', { class: 'cm-opts', role: 'group', 'aria-label': 'Como seus clientes entram em contato' }, opts), info);
  }
  function fieldBool(obj, f) {
    const cb = h('input', { type: 'checkbox', checked: get(obj, f.path) !== false && (f.def !== false || get(obj, f.path) === true), 'aria-label': f.label });
    cb.addEventListener('change', () => { set(obj, f.path, cb.checked); changed(); });
    return h('label', { class: 'toggle', style: 'padding-top:0' }, h('span', {}, f.label, f.hint ? h('small', { class: 'muted', style: 'display:block;font-weight:400' }, f.hint) : null), h('span', { class: 'switch' }, cb, h('span')));
  }
  function fieldSelect(obj, f) {
    const id = 'f' + Math.random().toString(36).slice(2, 8);
    const cur = f.get ? f.get(obj) : (get(obj, f.path) ?? f.options[0][0]);
    const sel = h('select', { id }, f.options.map(([v, l]) => h('option', { value: v, selected: cur === v }, l)));
    sel.addEventListener('change', () => { set(obj, f.path, sel.value); f.onSet && f.onSet(obj, sel.value); changed(); f.onInput && f.onInput(); });
    return h('div', { class: 'f' }, h('label', { for: id }, f.label), sel, f.hint ? h('small', {}, f.hint) : null);
  }
  function fieldTemplate(obj) {
    const wrap = h('div', { class: 'f' }, h('p', { class: 'muted', style: 'margin:0' }, 'Carregando modelos…'));
    const apply = (t) => {
      if (obj.template === t.id) return;
      obj.template = t.id; if (t.theme) obj.theme = { ...t.theme };
      changed(); draw();
      toast('Modelo ' + t.name + ' aplicado. As cores foram ajustadas, dá para mudar em Cores.');
      setTimeout(() => pagePagina(), 50);
    };
    // Galeria em tela cheia: todos os modelos lado a lado, com exemplo de página pronta
    const gallery = () => {
      const cur = obj.template || S.templates[0]?.id;
      let filter = 'todos';
      const grid = h('div', { class: 'tg-grid' });
      const hasEx = S.templates.some((t) => t.exclusive);
      const chips = h('div', { class: 'tg-chips', role: 'tablist' });
      const close = () => { modal.remove(); document.removeEventListener('keydown', onKey); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      const paint = () => {
        const list = S.templates.filter((t) => filter === 'todos' || (filter === 'exclusivos' ? t.exclusive : !t.exclusive));
        grid.replaceChildren(...list.map((t) => h('article', { class: 'tg-card' + (t.id === cur ? ' on' : '') },
          h('div', { class: 'tg-img' }, h('img', { src: t.thumb, alt: 'Modelo ' + t.name, loading: 'lazy' }),
            t.id === cur ? h('span', { class: 'tg-badge' }, 'Em uso') : t.exclusive ? h('span', { class: 'tg-badge ex' }, 'Exclusivo') : ''),
          h('div', { class: 'tg-txt' }, h('b', {}, t.name), h('small', {}, t.desc)),
          h('div', { class: 'tg-act' },
            t.example ? h('a', { class: 'btn btn-line btn-sm', href: t.example, target: '_blank', rel: 'noopener' }, 'Ver exemplo ↗') : '',
            t.id === cur ? h('span', { class: 'tg-cur' }, '✓ Em uso')
              : h('button', { class: 'btn btn-main btn-sm', type: 'button', onclick: () => { close(); apply(t); } }, 'Usar este')))));
        chips.replaceChildren(...(hasEx ? [['todos', 'Todos'], ['publicos', 'Para clientes'], ['exclusivos', 'Exclusivos']] : []).map(([k, l]) =>
          h('button', { type: 'button', role: 'tab', class: 'tg-chip' + (filter === k ? ' on' : ''), 'aria-selected': String(filter === k), onclick: () => { filter = k; paint(); } }, l)));
      };
      const modal = h('div', { class: 'modal tg-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tgT', onclick: (e) => { if (e.target === modal) close(); } },
        h('div', { class: 'modal-card tg-card-wrap' },
          h('div', { class: 'modal-h' }, h('div', {}, h('h2', { id: 'tgT' }, 'Modelos de página'), h('small', { class: 'muted' }, S.templates.length + ' modelos · seus textos, fotos e serviços continuam iguais, só muda o visual')),
            h('button', { class: 'tbtn', type: 'button', 'aria-label': 'Fechar', onclick: close }, icon(IC.x, 16))),
          chips, grid));
      paint();
      document.body.append(modal);
      document.addEventListener('keydown', onKey);
      modal.querySelector('.tbtn').focus();
    };
    const draw = () => {
      const cur = obj.template || S.templates[0]?.id;
      const t0 = S.templates.find((t) => t.id === cur) || { name: cur, desc: '', thumb: '' };
      wrap.replaceChildren(
        h('div', { class: 'tg-now' },
          t0.thumb ? h('span', { class: 'tg-now-img' }, h('img', { src: t0.thumb, alt: '' })) : '',
          h('div', {}, h('small', { class: 'muted' }, 'Modelo em uso'), h('b', {}, t0.name), h('small', {}, t0.desc),
            t0.example ? h('a', { href: t0.example, target: '_blank', rel: 'noopener', class: 'tg-link' }, 'Ver exemplo pronto ↗') : '')),
        h('div', { class: 'tg-strip', role: 'radiogroup', 'aria-label': 'Modelos' }, S.templates.map((t) => h('button', { type: 'button', class: 'tg-mini', role: 'radio', 'aria-checked': String(t.id === cur), title: t.name, onclick: gallery },
          h('img', { src: t.thumb, alt: t.name, loading: 'lazy' }), h('span', {}, t.name)))),
        h('button', { type: 'button', class: 'btn btn-main tg-open', onclick: gallery }, 'Ver todos os modelos (' + S.templates.length + ')'));
    };
    (async () => {
      if (!S.templates) S.templates = (await api('/api/templates')).templates;
      draw();
    })();
    return wrap;
  }
  function fieldList(obj, f) {
    const wrap = h('div', { class: 'f' });
    const open = new Set();
    const draw = () => {
      const arr = get(obj, f.path) || [];
      set(obj, f.path, arr);
      const items = arr.map((it, i) => {
        const body = h('div', { class: 'item-b' });
        if (f.simple) {
          const ta = h('textarea', { rows: 4, 'aria-label': f.label + ' ' + (i + 1) }); ta.value = it || '';
          ta.addEventListener('input', () => { arr[i] = ta.value; changed(); lbl.textContent = f.itemLabel(arr[i], i); });
          body.append(ta);
        } else {
          f.fields.forEach((sf) => body.append(renderField(it, { ...sf, onInput: () => { lbl.textContent = f.itemLabel(it, i); } })));
        }
        const lbl = h('b', {}, f.itemLabel(it, i));
        const item = h('div', { class: 'item', 'data-closed': open.has(i) ? null : '' },
          h('div', { class: 'item-h', onclick: (e) => { if (e.target.closest('button')) return; open.has(i) ? open.delete(i) : open.add(i); item.toggleAttribute('data-closed'); } }, lbl,
            h('button', { type: 'button', class: 'mini', 'aria-label': 'Subir', disabled: i === 0, onclick: () => { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); open.clear(); changed(); draw(); } }, icon(IC.up, 15)),
            h('button', { type: 'button', class: 'mini', 'aria-label': 'Descer', disabled: i === arr.length - 1, onclick: () => { arr.splice(i + 1, 0, arr.splice(i, 1)[0]); open.clear(); changed(); draw(); } }, icon(IC.down, 15)),
            h('button', { type: 'button', class: 'mini', 'aria-label': 'Remover', onclick: () => { if (!confirm('Remover este item?')) return; arr.splice(i, 1); open.clear(); changed(); draw(); } }, icon(IC.trash, 15))),
          body);
        return item;
      });
      wrap.replaceChildren(h('span', {}, f.label), h('div', { class: 'items' }, ...items,
        h('button', { type: 'button', class: 'add-row', onclick: () => { arr.push(f.add()); open.add(arr.length - 1); changed(); draw(); } }, '+ Adicionar')));
    };
    draw();
    return wrap;
  }
  function renderField(obj, f) {
    switch (f.type) {
      case 'text': case 'textarea': return fieldText(obj, f);
      case 'image': case 'video': return fieldMedia(obj, f);
      case 'images': return fieldImages(obj, f);
      case 'strings': return fieldStrings(obj, f);
      case 'weekdays': return fieldWeekdays(obj, f);
      case 'theme': return fieldTheme(obj);
      case 'template': return fieldTemplate(obj);
      case 'contactMode': return fieldContactMode(obj);
      case 'schedule': return fieldSchedule(obj);
      case 'bool': return fieldBool(obj, f);
      case 'select': return fieldSelect(obj, f);
      case 'list': return fieldList(obj, f);
      default: return h('span');
    }
  }

  async function pagePagina() {
    if (S.me.template === 'mural') { const box = h('div'); layout(box); box.append(topline('Mural', 'Tudo do mural fica no painel do mural.'), muralCard()); return; }
    if (S.me.template === 'live') { const box = h('div'); layout(box); box.append(topline('Telão da live', 'O visual e os nomes são mudados pelo controle.'), liveCard()); return; }
    if (!S.cfg) { const r = await api('/api/page'); S.cfg = r.config; S.saved = JSON.stringify(S.cfg); }
    const box = h('div'); layout(box);
    const save = async () => {
      try { await api('/api/page', { method: 'PUT', body: JSON.stringify({ config: S.cfg }) }); S.saved = JSON.stringify(S.cfg); changed(); toast('Página publicada!'); }
      catch (e) { toast(e.message, true); }
    };
    const pvCol = h('div', { class: 'preview-col' });
    box.append(topline('Editar página', 'Toque numa seção para editar. A prévia atualiza sozinha.',
      h('button', { class: 'btn btn-line pv-open', type: 'button', onclick: () => { pvCol.classList.add('open'); refreshPreview(); } }, icon(IC.eye, 18), 'Pré-visualizar'),
      h('a', { class: 'btn btn-line', href: S.me.url, target: '_blank', rel: 'noopener' }, 'Abrir página')));
    box.append(h('div', { class: 'card slug-strip' }, h('span', { class: 'muted small' }, 'Endereço: '), h('b', {}, S.me.url.replace(/^https?:\/\//, '')),
      h('a', { class: 'btn btn-line btn-sm', href: '#conta', onclick: () => setTimeout(() => document.getElementById('endereco')?.scrollIntoView({ behavior: 'smooth' }), 300) }, 'Trocar endereço')));
    const tplNow = S.cfg.template || 'glamour';
    const fits = (x) => (!x.tpl || x.tpl.includes(tplNow)) && (!x.not || !x.not.includes(tplNow)) && (!x.when || x.when(S.cfg));
    const sections = h('div', { class: 'sections' }, SECTIONS.filter(fits).map((sec) => {
      const enabled = sec.toggle ? !!get(S.cfg, sec.key + '.enabled') : true;
      const off = h('span', { class: 'off', hidden: enabled }, 'Desligada');
      const body = h('div', { class: 'sec-body' });
      if (sec.toggle) {
        const cb = h('input', { type: 'checkbox', checked: enabled, 'aria-label': 'Mostrar ' + sec.title });
        cb.addEventListener('change', () => { set(S.cfg, sec.key + '.enabled', cb.checked); off.hidden = cb.checked; changed(); });
        body.append(h('label', { class: 'toggle' }, h('span', {}, 'Mostrar na página', sec.toggleHint ? h('small', { class: 'muted', style: 'display:block;font-weight:400' }, sec.toggleHint) : null), h('span', { class: 'switch' }, cb, h('span'))));
      }
      sec.fields.filter(fits).forEach((f) => body.append(renderField(S.cfg, f)));
      return h('details', { class: 'sec-card' + (sec.main ? ' sec-main' : ''), open: !!sec.main }, h('summary', { class: 'sec-sum' }, h('span', { class: 'ic' }, icon(sec.ic, 18)), sec.title, sec.main ? h('span', { class: 'sec-badge' }, 'Principal') : null, off, h('span', { class: 'chev' }, icon(IC.chev, 18))), body);
    }));
    pvFrame = h('iframe', { title: 'Prévia da página', sandbox: 'allow-scripts allow-popups' });
    const frameBox = h('div', { class: 'pv-frame mobile' }, pvFrame);
    const sizeSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Tamanho da prévia' },
      h('button', { type: 'button', 'aria-pressed': 'true', onclick: (e) => { frameBox.classList.add('mobile'); sizeSeg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, icon(IC.phone, 16), ' Celular'),
      h('button', { type: 'button', 'aria-pressed': 'false', onclick: (e) => { frameBox.classList.remove('mobile'); sizeSeg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, icon(IC.desk, 16), ' Computador'));
    pvCol.append(h('div', { class: 'pv-bar' }, sizeSeg, h('button', { class: 'btn btn-line btn-sm pv-open', type: 'button', onclick: () => pvCol.classList.remove('open') }, 'Fechar prévia')), frameBox);
    box.append(h('div', { class: 'editor' }, sections, pvCol));
    saveBar = h('div', { class: 'savebar' + (S.dirty ? ' show' : '') }, h('span', {}, 'Você tem alterações não publicadas.'),
      h('div', { class: 'row' }, h('button', { class: 'btn btn-line btn-sm', type: 'button', onclick: () => { if (!confirm('Descartar as alterações?')) return; S.cfg = JSON.parse(S.saved); changed(); pagePagina(); } }, 'Descartar'),
        h('button', { class: 'btn btn-main btn-sm', type: 'button', onclick: save }, 'Publicar alterações')));
    document.querySelector('.app').append(saveBar);
    refreshPreview();
  }

  /* ---------- Prévias para clientes (demonstração personalizada) ---------- */
  async function pagePrevias() {
    // marca este aparelho como seu: quando você abrir uma prévia nele, não conta como se fosse a cliente
    try { localStorage.setItem('ss_seller', '1'); } catch (_) {}
    // vale também nos endereços pelo nome (lidiane.ssite.com.br)
    try { const rd = location.hostname.replace(/^(app|www)\./, ''); if (rd.includes('.')) document.cookie = 'ss_seller=1; Domain=' + rd + '; Path=/; Max-Age=31536000; SameSite=Lax; Secure'; } catch (_) {}
    const box = h('div', { class: 'pvs' }); layout(box);
    if (!S.me.master) { box.append(h('p', {}, 'Disponível só na conta principal.')); return; }
    box.append(topline('Prévias para clientes', 'Mostre a página com o nome da pessoa antes de ela fechar. Nada é criado até ela aceitar.', h('a', { class: 'btn btn-line', href: '/mensagens' }, icon(IC.chat, 16), 'Mensagens prontas')));
    let data;
    try { data = await api('/api/demos'); } catch (e) { box.append(h('p', {}, e.message)); return; }
    // link da prévia: pelo nome da pessoa (lidiane.ssite.com.br) quando tiver; senão /previa/<código>
    const urlOf = (code, slug) => {
      const sl = slug || (data?.demos || []).find((x) => x.code === code)?.slug;
      const rd = location.hostname.replace(/^(app|www)\./, '');
      return sl && data?.root && rd === data.root ? 'https://' + sl + '.' + data.root : location.origin.replace(/\/\/(app|www)\./, '//') + '/previa/' + code;
    };
    const igOf = (x) => { const t = String(x || '').trim().replace(/^.*instagram\.com\//i, '').replace(/^@/, '').split(/[/?#\s]/)[0]; return /^[\w.]{1,30}$/.test(t) ? t.toLowerCase() : ''; };
    const slugOf = (n) => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30);
    const when = (utc) => { if (!utc) return ''; const d = new Date(utc.replace(' ', 'T') + 'Z'); const br = new Date(d.getTime() - 4 * 3600e3).toISOString(); const day = br.slice(0, 10); return (day === brToday() ? 'hoje' : fmtDate(day)) + ' às ' + br.slice(11, 16); };
    const def = data.bases.find((b) => b.slug === 'exemplo') || data.bases[0];
    const fName = h('input', { id: 'pvN', type: 'text', maxlength: 60, placeholder: 'Ex.: Studio Bia', 'data-focus': '' });
    const fBase = h('select', { id: 'pvB' }, data.bases.map((b) => h('option', { value: b.id, selected: b.id === def?.id }, b.name + ' (' + b.slug + ')')));
    const fCity = h('input', { id: 'pvC', type: 'text', maxlength: 60, placeholder: 'Ex.: Campo Grande · MS' });
    const fPerson = h('input', { id: 'pvP', type: 'text', maxlength: 40, placeholder: 'Ex.: Bia' });
    const addr = h('small', { class: 'muted' }, '');
    const paintAddr = () => { const p1 = slugOf(String(fPerson.value || '').trim().split(/\s+/)[0]); addr.textContent = 'Link da prévia: ' + ((p1.length >= 3 ? p1 : slugOf(fName.value)) || 'nome') + '.' + data.root + (p1.length >= 3 ? ' (se o nome estiver livre)' : ''); };
    fName.addEventListener('input', paintAddr); fPerson.addEventListener('input', paintAddr); paintAddr();
    const result = h('div');
    let insta = '';
    api('/api/notas/perfil').then((r) => { insta = String(r.data?.instagram || '').replace(/[^\w.]/g, ''); }).catch(() => {});
    const first1 = (n) => String(n || '').trim().split(/\s+/)[0] || '';
    const OPEN_TPL = "Oi [nome] tudo bem?";
    const FIRST_TPL = "Que bom! 😊\n\nMe chamo *Erick* e crio páginas profissionais para quem trabalha com beleza.\n\nSeu perfil me chamou atenção, mas vi que você ainda não tem uma página que apresente você e o seu trabalho. Por isso, preparei uma *prévia* do *[nome do negócio]* 👇\n[link da prévia]\n\n🎨 É só uma amostra: a sua fica *totalmente personalizada*, com suas fotos, cores e serviços. As clientes marcam o horário sozinhas ou falam com você no WhatsApp ✨\n\nMeu Instagram: [meu instagram]\n\nMe conta o que achou? 😉";
    const msgFor = (dm) => { const t = FIRST_TPL.replace(/\[nome do negócio\]/g, dm.name).replace(/\[link da prévia\]/g, urlOf(dm.code, dm.slug)).replace(/\[nome\]/g, first1(dm.person)); return (insta ? t.replace(/\[meu instagram\]/g, 'instagram.com/' + insta) : t.replace(/\n*[^\n]*\[meu instagram\][^\n]*/g, '')).replace(/^Oi, !/, 'Oi!'); };
    const shareBox = (dm) => {
      const msg = h('textarea', { rows: 4, 'aria-label': 'Mensagem para o WhatsApp' }); msg.value = msgFor(dm);
      const wa = String(dm.wa || '').replace(/\D/g, '');
      return h('div', { class: 'card pvs-new' },
        dm.saved ? h('p', { class: 'pvs-saved' }, icon(IC.list, 15), 'A ' + (dm.person || dm.name) + ' já está na lista das Mensagens prontas, com o link da prévia.') : null,
        h('div', { class: 'pvs-new-h' }, h('b', {}, 'Prévia pronta: ' + dm.name), h('a', { class: 'btn btn-line btn-sm', href: urlOf(dm.code, dm.slug), target: '_blank', rel: 'noopener' }, icon(IC.eye, 15), 'Ver a prévia')),
        h('div', { class: 'ag-lk' }, h('input', { type: 'text', readonly: true, value: urlOf(dm.code, dm.slug), class: 'ag-lk-url', onclick: (e) => e.target.select(), 'aria-label': 'Link da prévia' }),
          h('button', { type: 'button', class: 'btn btn-main btn-sm', onclick: async () => { try { await navigator.clipboard.writeText(urlOf(dm.code, dm.slug)); } catch (_) {} toast('Link copiado!'); } }, icon(IC.copy, 15), 'Copiar')),
        h('label', { class: 'pvs-l' }, 'Mensagem pronta (pode mudar)'), msg,
        h('div', { class: 'row', style: 'gap:8px' },
          h('a', { class: 'btn btn-line btn-sm', href: '/mensagens?' + new URLSearchParams({ nome: dm.person || '', negocio: dm.name, link: urlOf(dm.code, dm.slug), wa: dm.wa || '' }) }, icon(IC.list, 15), 'Abrir nas Mensagens'),
          h('button', { type: 'button', class: 'btn btn-wa btn-sm', onclick: () => window.open((wa.length >= 10 ? 'https://wa.me/' + (wa.startsWith('55') ? wa : '55' + wa) : 'https://wa.me/') + '?text=' + encodeURIComponent(msg.value), '_blank', 'noopener') }, icon(IC.chat, 15), wa.length >= 10 ? 'Enviar pelo WhatsApp dela' : 'Enviar pelo WhatsApp')));
    };
    const fWa = h('input', { id: 'pvW', type: 'text', inputmode: 'tel', maxlength: 24, placeholder: '(67) 99999-9999' });
    const fIg = h('input', { id: 'pvI', type: 'text', maxlength: 120, autocapitalize: 'off', placeholder: '@perfil ou link do Instagram' });
    // ---- Colar dados: espalha negócio, pessoa, WhatsApp e cidade; arruma o WhatsApp ----
    const needColar = () => (window.ssColar ? Promise.resolve() : new Promise((ok) => { const sc = document.createElement('script'); sc.src = '/static/colar.js?v=3'; sc.onload = ok; sc.onerror = ok; document.head.append(sc); }));
    needColar();
    fWa.addEventListener('blur', async () => { await needColar(); if (window.ssColar && fWa.value.trim()) fWa.value = window.ssColar.fixPhone(fWa.value); });
    fCity.addEventListener('blur', async () => { await needColar(); if (window.ssColar && fCity.value.trim()) fCity.value = window.ssColar.fixCity(fCity.value); });
    const RAMO_BASE = { unhas: 'exemplo', cilios: 'modelo-cilios', cabelo: 'modelo-cabelo', barbearia: 'studioerick', beleza: 'exemplo' };
    const batchBox = h('div', { class: 'pvs-batch' });
    const pasteInfo = h('p', { class: 'pvs-paste-info', role: 'status' });
    const paste = h('textarea', { id: 'pvPaste', rows: 3, placeholder: 'Cole aqui os dados de uma pessoa ou uma lista inteira.\nEx.: Talita Nail Design · Talita Claudino · 67 9131-2244 · Campo Grande - MS' });
    const baseFor = (ramo) => (data.bases.find((x) => x.slug === RAMO_BASE[ramo]) || def || data.bases[0])?.id;
    // lista com várias pessoas: confere numa tabela e gera tudo de uma vez
    const showBatch = (items) => {
      const have = new Set(data.demos.map((d) => d.name.toLowerCase().trim()));
      const rows = items.map((it) => ({ ...it, base: baseFor(it.ramo), on: !have.has(it.name.toLowerCase().trim()), dup: have.has(it.name.toLowerCase().trim()) }));
      const count = h('b');
      const go = h('button', { type: 'button', class: 'btn btn-main' });
      const paintCount = () => { const n = rows.filter((r) => r.on).length; count.textContent = String(n); go.replaceChildren(icon(IC.eye, 16), `Gerar ${n} ${n === 1 ? 'prévia' : 'prévias'}`); go.disabled = !n; };
      const table = h('div', { class: 'pvs-bt' }, rows.map((r) => {
        const cb = h('input', { type: 'checkbox', checked: r.on, 'aria-label': 'Gerar prévia de ' + r.name });
        cb.addEventListener('change', () => { r.on = cb.checked; paintCount(); });
        const sel = h('select', { 'aria-label': 'Modelo para ' + r.name }, data.bases.map((b) => h('option', { value: b.id, selected: b.id === r.base }, b.name)));
        sel.addEventListener('change', () => { r.base = Number(sel.value); });
        return h('label', { class: 'pvs-br' + (r.dup ? ' dup' : '') }, cb,
          h('span', { class: 'pvs-bi' }, h('b', {}, r.name), h('small', {}, [r.person, r.wa || 'sem WhatsApp', r.ig ? '@' + r.ig : '', r.city].filter(Boolean).join(' · ')), r.dup ? h('em', {}, 'Já tem prévia com esse nome') : null), sel);
      }));
      go.addEventListener('click', async () => {
        const todo = rows.filter((r) => r.on);
        go.disabled = true; let ok = 0;
        for (const r of todo) {
          go.textContent = `Gerando ${ok + 1} de ${todo.length}…`;
          try { await api('/api/demos', { method: 'POST', body: JSON.stringify({ name: r.name, base: r.base, city: r.city, person: r.person, theme: pickTheme, wa: r.wa, instagram: r.ig }) }); ok++; r.on = false; r.dup = true; }
          catch (x) { toast(r.name + ': ' + x.message, true); }
        }
        batchBox.replaceChildren(h('p', { class: 'pvs-saved' }, icon(IC.list, 15), `${ok} ${ok === 1 ? 'prévia criada' : 'prévias criadas'} e salvas nas Mensagens prontas, com o link de cada uma.`),
          h('a', { class: 'btn btn-main btn-sm', href: '/mensagens' }, icon(IC.chat, 15), 'Abrir as Mensagens'));
        paste.value = ''; pasteInfo.textContent = '';
        drawList();
      });
      paintCount();
      batchBox.replaceChildren(h('p', { class: 'pvs-paste-info' }, `Achei ${rows.length} pessoas. Confira, escolha o modelo de cada uma e gere tudo de uma vez.`), table,
        h('div', { class: 'row', style: 'gap:8px;align-items:center;flex-wrap:wrap' }, go, h('small', { class: 'muted' }, 'Usa as cores escolhidas abaixo. Cada uma entra nas Mensagens prontas.')));
    };
    const spread = async () => {
      await needColar();
      if (!window.ssColar || !paste.value.trim()) return;
      batchBox.replaceChildren();
      const many = window.ssColar.parseMany(paste.value);
      if (many.length >= 2) { pasteInfo.textContent = ''; showBatch(many); return; }
      const r = many.length === 1 ? many[0] : window.ssColar.parse(paste.value), got = [];
      const put = (el, v, label) => { if (!v) return; el.value = v; got.push(label); el.classList.remove('pvs-flash'); void el.offsetWidth; el.classList.add('pvs-flash'); };
      put(fName, r.name, 'negócio'); put(fPerson, r.person, 'pessoa'); put(fWa, r.wa, 'WhatsApp'); put(fIg, r.ig ? '@' + r.ig : '', 'Instagram'); put(fCity, r.city, 'cidade');
      const b = r.ramo && data.bases.find((x) => x.slug === RAMO_BASE[r.ramo]);
      if (b) { fBase.value = String(b.id); got.push('modelo de ' + ({ unhas: 'unhas', cilios: 'cílios', cabelo: 'cabelo', barbearia: 'barbearia' }[r.ramo])); fBase.classList.remove('pvs-flash'); void fBase.offsetWidth; fBase.classList.add('pvs-flash'); }
      paintAddr();
      pasteInfo.textContent = got.length ? 'Preenchi: ' + got.join(', ') + '. Confira antes de gerar.' : 'Não consegui achar os dados. Preencha os campos à mão.';
    };
    paste.addEventListener('paste', () => setTimeout(spread, 30));
    const pasteBox = h('div', { class: 'pvs-paste' }, h('label', { for: 'pvPaste', class: 'pvs-l' }, 'Colar dados ', h('span', { class: 'muted' }, '(opcional)')), paste,
      h('div', { class: 'row', style: 'gap:8px;align-items:center' }, h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: spread }, icon(IC.list, 15), 'Espalhar nos campos'),
        h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: () => { paste.value = ''; pasteInfo.textContent = ''; batchBox.replaceChildren(); paste.focus(); } }, 'Limpar')), pasteInfo, batchBox);
    let pickTheme = '';
    const themeRow = h('div', { class: 'pvs-th', role: 'radiogroup', 'aria-label': 'Cores da prévia' });
    const drawThemes = () => themeRow.replaceChildren(
      h('button', { type: 'button', role: 'radio', 'aria-checked': String(!pickTheme), onclick: () => { pickTheme = ''; drawThemes(); } }, h('i', { style: 'background:linear-gradient(135deg,#fff 50%,#ddd 50%)' }), 'Da página modelo'),
      ...Object.entries(data.themes || {}).map(([k, t]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(pickTheme === k), onclick: () => { pickTheme = k; drawThemes(); } }, h('i', { style: `background:linear-gradient(135deg,${t.accent} 50%,${t.bg} 50%)` }), t.name)));
    drawThemes();
    const form = h('form', { class: 'card pvs-form', onsubmit: async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
      try {
        if (window.ssColar && fWa.value.trim()) fWa.value = window.ssColar.fixPhone(fWa.value);
        const r = await api('/api/demos', { method: 'POST', body: JSON.stringify({ name: fName.value, base: Number(fBase.value), city: fCity.value, person: fPerson.value, theme: pickTheme, wa: fWa.value, instagram: fIg.value }) });
        result.replaceChildren(shareBox({ code: r.code, slug: r.slug, name: fName.value.trim(), person: fPerson.value.trim(), wa: fWa.value, saved: true }));
        fName.value = ''; fPerson.value = ''; fWa.value = ''; fIg.value = ''; fCity.value = ''; paste.value = ''; pasteInfo.textContent = ''; paintAddr();
        result.scrollIntoView({ behavior: 'smooth', block: 'start' });
        drawList();
      } catch (x) { toast(x.message, true); }
      btn.disabled = false;
    } },
      pasteBox,
      h('div', { class: 'formgrid' },
        h('div', { class: 'f' }, h('label', { for: 'pvN' }, 'Nome do negócio dela'), fName, addr),
        h('div', { class: 'f' }, h('label', { for: 'pvB' }, 'Página modelo'), fBase, h('small', { class: 'muted' }, 'Use a do mesmo ramo: unhas → Studio Aurora, barbearia → Studio Erick.')),
        h('div', { class: 'f' }, h('label', { for: 'pvP' }, 'Nome da pessoa ', h('span', { class: 'muted' }, '(opcional)')), fPerson),
        h('div', { class: 'f' }, h('label', { for: 'pvC' }, 'Cidade ', h('span', { class: 'muted' }, '(opcional)')), fCity),
        h('div', { class: 'f' }, h('label', { for: 'pvW' }, 'WhatsApp dela ', h('span', { class: 'muted' }, '(opcional, para enviar direto)')), fWa),
        h('div', { class: 'f' }, h('label', { for: 'pvI' }, 'Instagram dela ', h('span', { class: 'muted' }, '(opcional, para achar fácil)')), fIg)),
      h('div', { class: 'f' }, h('span', { class: 'pvs-l' }, 'Cores'), themeRow, h('small', { class: 'muted' }, 'Na prévia ela também pode experimentar as cores. A que ela escolher aparece aqui na lista.')),
      h('button', { type: 'submit', class: 'btn btn-main' }, icon(IC.eye, 16), 'Gerar prévia'));
    const listBox = h('section', {});
    // busca e filtros ficam fora da parte que redesenha, para não perder o foco enquanto digita
    const pvHead = h('div', { class: 'sec-t' }), pvChips = h('div'), pvBody = h('div');
    const pvSearch = h('input', { type: 'search', class: 'pvs-q', placeholder: 'Buscar por nome, negócio, cidade, @ ou WhatsApp', 'aria-label': 'Buscar prévias', autocomplete: 'off' });
    const pvSearchBox = h('label', { class: 'pvs-qw' }, icon(IC.search, 16), pvSearch);
    let rerender = () => {};
    const igDialog = (dm) => agModal('Instagram de ' + (dm.person || dm.name), (close) => {
      const inp = h('input', { type: 'text', value: dm.instagram ? '@' + dm.instagram : '', placeholder: '@perfil ou link do Instagram', autocapitalize: 'off', 'data-focus': '' });
      const save = async () => {
        try { const r = await api('/api/demos/' + dm.code, { method: 'PATCH', body: JSON.stringify({ instagram: inp.value }) }); dm.instagram = r.instagram || null; close(); toast(r.instagram ? 'Instagram salvo!' : 'Instagram removido.'); rerender(); }
        catch (x) { toast(x.message, true); }
      };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
      return [h('div', { class: 'f' }, h('label', {}, 'Cole o @ ou o link do perfil dela'), inp, h('small', { class: 'muted' }, 'Fica salvo na prévia. Quem não tem WhatsApp recebe a 1ª mensagem direto no direct.')),
        h('div', { class: 'row', style: 'gap:8px;margin-top:12px' }, h('button', { type: 'button', class: 'btn btn-main', onclick: save }, 'Salvar'), h('button', { type: 'button', class: 'btn btn-line', onclick: close }, 'Cancelar'))];
    });
    pvSearch.addEventListener('input', () => rerender());
    let pvFilter = (() => { try { return sessionStorage.getItem('ss_pvf') || 'all'; } catch (_) { return 'all'; } })();
    const dash = h('section', { class: 'pvd' });
    // ---- uso do sistema hoje (limite grátis da Cloudflare) ----
    const uso = h('section', { class: 'card uso' });
    const fmtN = (n) => Number(n || 0).toLocaleString('pt-BR');
    const fmtB = (b) => (b == null ? '—' : b < 1e6 ? (b / 1e3).toFixed(0) + ' KB' : b < 1e9 ? (b / 1e6).toFixed(1).replace('.', ',') + ' MB' : (b / 1e9).toFixed(2).replace('.', ',') + ' GB');
    api('/api/uso').then((u) => {
      const today = u.days[0] || { req: 0 }, pct = Math.min(100, (today.req / u.limit) * 100);
      const lvl = pct >= 80 ? 'bad' : pct >= 50 ? 'warn' : 'ok';
      const week = u.days.slice(0, 7).reverse(), max = Math.max(u.limit * 0.05, ...week.map((d) => d.req));
      const dbPct = u.dbBytes ? (u.dbBytes / u.dbLimit) * 100 : 0;
      // zera à meia-noite UTC = 20h em Campo Grande
      uso.replaceChildren(
        h('div', { class: 'uso-h' }, h('b', {}, icon(IC.gauge, 16), 'Uso do sistema hoje'), h('small', { class: 'muted' }, 'zera às 20h')),
        h('div', { class: 'uso-big' }, h('strong', { class: 'uso-' + lvl }, pct < 1 && today.req ? '<1%' : Math.round(pct) + '%'), h('span', {}, fmtN(today.req) + ' de ' + fmtN(u.limit) + ' acessos grátis por dia')),
        h('div', { class: 'uso-bar', role: 'progressbar', 'aria-valuenow': String(Math.round(pct)), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-label': 'Uso de hoje' }, h('i', { class: 'uso-' + lvl, style: `width:${Math.max(pct, today.req ? 1 : 0)}%` })),
        h('div', { class: 'uso-wk', 'aria-label': 'Últimos 7 dias' }, week.map((d) => h('div', { class: 'uso-col', title: fmtDate(d.day) + ': ' + fmtN(d.req) + ' acessos' }, h('i', { style: `height:${Math.max(4, (d.req / max) * 100)}%` }), h('small', {}, d.day.slice(8, 10))))),
        h('p', { class: 'uso-foot muted' }, `Banco de dados: ${fmtB(u.dbBytes)} de 5 GB (${dbPct < 0.01 ? 'menos de 0,01' : dbPct.toFixed(2).replace('.', ',')}%) · ${fmtN(u.counts?.pages)} páginas · ${fmtN(u.counts?.bookings)} agendamentos`),
        ...(pct < 50 ? [] : [h('p', { class: 'uso-alert' }, pct >= 80 ? '⚠️ Perto do limite grátis. Se passar, as páginas param até as 20h: vale ativar o plano pago da Cloudflare (US$ 5/mês).' : 'Uso alto hoje. Se isso virar rotina, ative o plano pago da Cloudflare antes de chegar a 100%.')]));
    }).catch(() => uso.remove());
    box.append(uso, dash, form, result, listBox);
    async function drawList() {
      let people = [], myMsgs = null;
      try { [data, people, myMsgs] = await Promise.all([api('/api/demos'), api('/api/notas/contatos').then((r) => r.data || []).catch(() => []), api('/api/notas/mensagens').then((r) => r.data).catch(() => null)]); } catch (_) { return; }
      // 1ª mensagem: a sua versão (página Mensagens) ou a padrão, já com os dados da pessoa
      // 1º passo = só o "oi"; 2º passo = apresentação com a prévia (a sua versão da página Mensagens, se tiver)
      const mine = (re) => (Array.isArray(myMsgs) ? myMsgs.find((x) => x && re.test(x.t || '')) : null);
      const OPEN_T = mine(/^1º passo/)?.t || '1º passo: só o oi';
      const openMsg = (dm, lp) => (mine(/^1º passo/)?.m || OPEN_TPL).replace(/\[nome\]\s*/gi, (m0) => { const n = first1(dm.person || lp?.nome || ''); return n ? n + m0.slice(6) : ''; }).replace(/^Oi\s+tudo/i, 'Oi, tudo');
      const firstMsg = (dm, lp) => {
        const tpl = mine(/^2º passo/)?.m;
        if (!tpl) return msgFor({ ...dm, person: dm.person || lp?.nome || '' });
        const t = tpl.replace(/\[nome do negócio\]/gi, dm.name).replace(/\[link da prévia\]/gi, urlOf(dm.code)).replace(/\[nome\]/gi, first1(dm.person || lp?.nome || ''));
        return (insta ? t.replace(/\[meu instagram\]/gi, 'instagram.com/' + insta) : t.replace(/\n*[^\n]*\[meu instagram\][^\n]*/gi, '')).replace(/^Oi, !/, 'Oi!');
      };
      const FIRST = mine(/^2º passo/)?.t || '2º passo: depois que ela responder (com a prévia)';
      const markSent = async (dm, lp, what) => {
        const now = new Date().toISOString();
        let p = lp; if (!p) { p = { created: now, nome: dm.person || '', negocio: dm.name, link: urlOf(dm.code), wa: '', code: dm.code }; people.unshift(p); }
        Object.assign(p, { last: what || FIRST, at: now });
        people.sort((a, b) => String(b.at).localeCompare(String(a.at)));
        try { await api('/api/notas/contatos', { method: 'PUT', body: JSON.stringify({ data: people }) }); } catch (_) {}
      };
      const isOpen = (lp) => !!lp && /^1º passo/.test(lp.last || '');
      const firstBtn = (dm) => {
        const lp = (people || []).find((p) => p.code === dm.code);
        const wa = String(lp?.wa || '').replace(/\D/g, '');
        // etapa: 1 = mandar o "oi"; 2 = ela respondeu, mandar a prévia; 3 = prévia já enviada
        const stage = !lp?.last ? 1 : isOpen(lp) ? 2 : 3;
        const text = stage === 1 ? openMsg(dm, lp) : firstMsg(dm, lp);
        const what = stage === 1 ? OPEN_T : FIRST;
        const label = stage === 1 ? '👋 Oi, tudo bem?' : stage === 2 ? 'Respondeu? Mandar a prévia' : '✓ Prévia enviada';
        const cls = 'btn btn-wa btn-sm ' + (stage === 3 ? 'pvs-sent' : stage === 2 ? 'pvs-first pvs-step2' : 'pvs-first');
        const tip = stage === 1 ? 'Só o oi. Quando ela responder, volte aqui e mande a prévia.' : stage === 2 ? 'Ela respondeu o oi? Mande a apresentação com a prévia.' : 'Já enviada: toque para mandar de novo';
        if (wa.length >= 10) {
          const num = wa.startsWith('55') ? wa : '55' + wa;
          return h('a', { class: cls, href: 'https://wa.me/' + num + '?text=' + encodeURIComponent(text), target: '_blank', rel: 'noopener', title: tip, onclick: () => { if (stage < 3) markSent(dm, lp, what).then(drawList); } }, icon(IC.chat, 14), label);
        }
        return h('button', { type: 'button', class: cls, title: tip + (dm.instagram ? '' : ' (copia para colar no Instagram)'), onclick: async () => {
          const tx = text;
          try { await navigator.clipboard.writeText(tx); } catch (_) { const ta = h('textarea'); ta.value = tx; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
          if (dm.instagram) { window.open('https://ig.me/m/' + dm.instagram, '_blank', 'noopener'); toast('Mensagem copiada! Abrindo o direct dela: é só colar.'); }
          else toast('Mensagem copiada! Cole no direct do Instagram dela.');
          if (stage < 3) { await markSent(dm, lp, what); drawList(); }
        } }, icon(IC.copy, 14), label);
      };
      const lastOf = (dm) => (people || []).find((p) => p.code === dm.code);
      drawDash(people);
      if (!data.demos.length) { listBox.replaceChildren(); return; }
      if (!pvHead.isConnected) listBox.replaceChildren(pvHead, pvSearchBox, pvChips, pvBody);
      rerender = () => {
      // filtros: quem abriu / não abriu / interessadas / ainda não mandei
      const FILT = [
        ['all', 'Todas', () => true],
        ['open', 'Abriram', (dm) => dm.views > 0],
        ['wait', '👋 Esperando resposta', (dm) => isOpen(lastOf(dm))],
        ['closed', 'Não abriram', (dm) => !dm.views && !!lastOf(dm)?.last && !isOpen(lastOf(dm))],
        ['hot', '🔥 Interessadas', (dm) => dm.want_clicks > 0 || dm.ig_clicks > 0],
        ['unsent', 'Ainda não mandei', (dm) => !lastOf(dm)?.last && !dm.views],
      ];
      const active = data.demos.filter((dm) => !dm.converted_slug);
      if (!FILT.some((f) => f[0] === pvFilter)) pvFilter = 'all';
      const fOf = FILT.find((f) => f[0] === pvFilter);
      const nq = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const q = nq(pvSearch.value.trim()), qd = q.replace(/\D/g, '');
      const hit = (dm) => !q || nq([dm.name, dm.person, dm.city, dm.instagram, dm.slug, lastOf(dm)?.nome].join(' ')).includes(q) || (qd.length >= 4 && String(lastOf(dm)?.wa || '').replace(/\D/g, '').includes(qd));
      const shown = (pvFilter === 'all' ? data.demos : active.filter(fOf[2])).filter(hit);
      const chips = h('div', { class: 'pvs-chips' }, FILT.map(([k, label, fn]) => {
        const n = k === 'all' ? data.demos.length : active.filter(fn).length;
        return h('button', { type: 'button', class: 'pvs-chip' + (k === pvFilter ? ' on' : ''), onclick: () => { pvFilter = k; try { sessionStorage.setItem('ss_pvf', k); } catch (_) {} rerender(); } }, label, h('span', {}, String(n)));
      }));
      pvHead.replaceChildren(h('h2', {}, 'Prévias enviadas'), h('span', { class: 'cnt' }, String(data.demos.length)));
      pvChips.replaceChildren(chips);
      pvBody.replaceChildren(
        shown.length ? null : h('p', { class: 'muted pvs-empty' }, q ? 'Ninguém com "' + pvSearch.value.trim() + '"' + (pvFilter === 'all' ? '.' : ' neste filtro.') : pvFilter === 'closed' ? 'Todo mundo que recebeu já abriu. 👏' : 'Ninguém aqui por enquanto.'),
        h('div', { class: 'pvs-list' }, shown.slice(0, 150).map((dm) => h('div', { class: 'card pvs-item' },
          h('div', { class: 'pvs-main' }, h('b', {}, dm.name), h('small', { class: 'muted' }, [dm.person, dm.city, 'modelo: ' + (dm.base_name || '—'), 'criada ' + when(dm.created_at)].filter(Boolean).join(' · ')),
            h('small', { class: 'pvs-ig' }, dm.instagram ? h('a', { href: 'https://instagram.com/' + dm.instagram, target: '_blank', rel: 'noopener' }, '📸 @' + dm.instagram) : null,
              h('button', { type: 'button', class: 'pvs-igb', onclick: () => igDialog(dm) }, dm.instagram ? 'trocar' : '＋ Instagram dela')),
            dm.want_clicks || dm.ig_clicks ? h('div', { class: 'pvs-sig' }, dm.want_clicks ? h('span', { class: 'pill confirmado' }, '🔥 Tocou em "Quero a minha"' + (dm.want_clicks > 1 ? ' (' + dm.want_clicks + 'x)' : '')) : null, dm.ig_clicks ? h('span', { class: 'pill' }, '📸 Visitou seu Instagram' + (dm.ig_clicks > 1 ? ' (' + dm.ig_clicks + 'x)' : '')) : null) : null,
            (() => { const lp = lastOf(dm); return lp && lp.last ? h('small', { class: 'pvs-last' }, icon(IC.chat, 13), 'Última mensagem: ' + lp.last + ' · ' + when(String(lp.at).replace('T', ' ').slice(0, 19))) : null; })(),
            dm.theme && data.themes?.[dm.theme] ? h('small', { class: 'pvs-cor' }, h('i', { style: `background:linear-gradient(135deg,${data.themes[dm.theme].accent} 50%,${data.themes[dm.theme].bg} 50%)` }), 'Cor: ' + data.themes[dm.theme].name) : null,
            dm.converted_slug ? h('span', { class: 'pill confirmado' }, 'Virou conta: ' + dm.converted_slug)
              : dm.views ? h('span', { class: 'pill novo' }, `Aberta em ${dm.views} ${dm.views > 1 ? 'aparelhos' : 'aparelho'} · última vez ${when(dm.last_view)}`) : h('span', { class: 'pill' }, 'Ainda não abriu')),
          h('div', { class: 'pvs-act' },
            dm.converted_slug ? null : firstBtn(dm),
            h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: async () => { try { await navigator.clipboard.writeText(urlOf(dm.code)); } catch (_) {} toast('Link copiado!'); } }, icon(IC.copy, 14), 'Copiar link'),
            h('a', { class: 'btn btn-line btn-sm', href: urlOf(dm.code), target: '_blank', rel: 'noopener' }, icon(IC.eye, 14), 'Ver'),
            h('a', { class: 'btn btn-line btn-sm', href: '/mensagens?' + new URLSearchParams({ nome: dm.person || lastOf(dm)?.nome || '', negocio: dm.name, link: urlOf(dm.code), wa: lastOf(dm)?.wa || '' }) }, icon(IC.chat, 14), 'Mensagens'),
            dm.converted_slug ? null : h('button', { type: 'button', class: 'btn btn-main btn-sm', onclick: () => convertDialog(dm) }, icon(IC.plus, 14), 'Criar conta'),
            h('button', { type: 'button', class: 'btn btn-line btn-sm', 'aria-label': 'Apagar prévia de ' + dm.name, onclick: async () => { if (!confirm('Apagar a prévia de ' + dm.name + '?')) return; try { await api('/api/demos/' + dm.code, { method: 'DELETE' }); drawList(); } catch (x) { toast(x.message, true); } } }, icon(IC.trash, 14)))))));
      };
      rerender();
    }
    // ---- painel de números: quantas prévias, quantas abertas, conversas e clientes ----
    function drawDash(people) {
      const per = S.pvdDays || 7;
      const toBR = (utc) => (utc ? new Date(new Date(utc.replace(' ', 'T') + 'Z').getTime() - 4 * 3600e3).toISOString().slice(0, 10) : '');
      const since = per === 'all' ? '' : (() => { const d = new Date(Date.now() - 4 * 3600e3); d.setUTCDate(d.getUTCDate() - (per - 1)); return d.toISOString().slice(0, 10); })();
      const all = data.demos.filter((d) => !since || toBR(d.created_at) >= since);
      const codes = new Set(all.map((d) => d.code));
      const sent = all.length, opened = all.filter((d) => d.views > 0).length;
      const talked = (people || []).filter((p) => p.code && codes.has(p.code) && p.last).length;
      const clients = all.filter((d) => d.converted_slug).length;
      const pct = (n) => (sent ? Math.round((n / sent) * 100) + '%' : '—');
      const tabs = h('div', { class: 'ag-tabs', role: 'tablist', 'aria-label': 'Período' }, [[7, '7 dias'], [30, '30 dias'], ['all', 'Tudo']].map(([v, l]) => h('button', { type: 'button', role: 'tab', class: 'ag-tab', 'aria-selected': String(per === v), onclick: () => { S.pvdDays = v; drawDash(people); } }, l)));
      const tile = (n, label, sub) => h('div', { class: 'pvd-tile' }, h('b', {}, String(n)), h('span', {}, label), sub ? h('small', {}, sub) : null);
      // funil: cada etapa em relação às prévias enviadas
      const steps = [['Prévias enviadas', sent], ['Abriram a prévia', opened], ['Já receberam mensagem', talked], ['Viraram cliente', clients]];
      const funnel = h('div', { class: 'pvd-fun', role: 'list', 'aria-label': 'Funil das prévias' }, steps.map(([l, n], i) => h('div', { class: 'pvd-step', role: 'listitem' },
        h('div', { class: 'pvd-sl' }, h('span', {}, l), h('b', {}, String(n), i ? h('small', {}, ' · ' + pct(n)) : null)),
        h('div', { class: 'pvd-bar' }, h('i', { class: 'f' + i, style: `width:${sent ? Math.max(n ? 3 : 0, (n / sent) * 100) : 0}%` })))));
      // prévias por dia (últimos 7, 14 ou 30 dias)
      const nDays = per === 'all' ? 30 : per === 7 ? 14 : 30;
      const days = [];
      for (let i = nDays - 1; i >= 0; i--) { const d = new Date(Date.now() - 4 * 3600e3); d.setUTCDate(d.getUTCDate() - i); days.push(d.toISOString().slice(0, 10)); }
      const byDay = Object.fromEntries(days.map((d) => [d, { s: 0, o: 0 }]));
      data.demos.forEach((d) => { const k = toBR(d.created_at); if (byDay[k]) { byDay[k].s++; if (d.views > 0) byDay[k].o++; } });
      const max = Math.max(1, ...days.map((d) => byDay[d].s));
      const tip = h('div', { class: 'pvd-tip', role: 'status', hidden: true });
      const cols = h('div', { class: 'pvd-cols', style: `grid-template-columns:repeat(${nDays},1fr)` }, days.map((d) => {
        const v = byDay[d], label = `${fmtDate(d).slice(0, 5)}: ${v.s} ${v.s === 1 ? 'prévia' : 'prévias'}, ${v.o} ${v.o === 1 ? 'aberta' : 'abertas'}`;
        const show = (e) => { tip.textContent = label; tip.hidden = false; const r = e.currentTarget.getBoundingClientRect(), pr = cols.getBoundingClientRect(); tip.style.left = Math.min(Math.max(0, r.left - pr.left + r.width / 2 - 80), pr.width - 160) + 'px'; };
        return h('button', { type: 'button', class: 'pvd-col' + (d === brToday() ? ' today' : ''), 'aria-label': label, onmouseenter: show, onfocus: show, onclick: show, onmouseleave: () => (tip.hidden = true), onblur: () => (tip.hidden = true) },
          h('span', { class: 'pvd-stack', style: `height:${(v.s / max) * 100}%` }, v.o ? h('i', { class: 'pvd-o', style: `height:${(v.o / Math.max(1, v.s)) * 100}%` }) : null));
      }));
      const axis = h('div', { class: 'pvd-axis' }, h('span', {}, fmtDate(days[0]).slice(0, 5)), h('span', {}, 'hoje'));
      dash.replaceChildren(
        h('div', { class: 'pvd-top' }, h('h2', {}, 'Seus números'), tabs),
        h('div', { class: 'pvd-tiles' }, tile(sent, 'prévias enviadas'), tile(opened, 'abriram', sent ? pct(opened) + ' das prévias' : ''), tile(talked, 'em conversa', 'já receberam mensagem'), tile(clients, clients === 1 ? 'virou cliente' : 'viraram cliente', sent ? pct(clients) + ' das prévias' : '')),
        h('div', { class: 'pvd-grid' },
          h('div', { class: 'card pvd-card' }, h('h3', {}, 'Do envio ao cliente'), funnel),
          h('div', { class: 'card pvd-card' }, h('h3', {}, 'Prévias por dia'), h('div', { class: 'pvd-leg' }, h('span', {}, h('i', { class: 'k-s' }), 'Enviadas'), h('span', {}, h('i', { class: 'k-o' }), 'Abertas')),
            h('div', { class: 'pvd-chart' }, tip, cols), axis)),
        ...(sent ? [] : [h('p', { class: 'muted small', style: 'margin:4px 2px 0' }, 'Gere a primeira prévia aqui embaixo para os números começarem a aparecer.')]));
    }

    function convertDialog(dm) {
      const o = h('input', { id: 'cvO', type: 'text', maxlength: 80, value: dm.person || '', 'data-focus': '' });
      const w = h('input', { id: 'cvW', type: 'text', inputmode: 'tel', maxlength: 20, placeholder: '(67) 99999-9999' });
      const sl = h('input', { id: 'cvS', type: 'text', maxlength: 30, value: dm.slug || slugOf(dm.name) });
      const pw = h('input', { id: 'cvP', type: 'text', maxlength: 8, placeholder: '4 a 8 caracteres' });
      const er = h('p', { role: 'alert', style: 'margin:0;color:var(--neg)' });
      agModal('Criar a conta de ' + dm.name, (close) => [
        h('p', { class: 'muted', style: 'margin:0' }, 'A prévia vira a página dela, com 7 dias grátis no plano Completo. Depois é só trocar as fotos e os preços pelo painel dela.'),
        h('div', { class: 'f' }, h('label', { for: 'cvO' }, 'Nome da dona'), o),
        h('div', { class: 'f' }, h('label', { for: 'cvW' }, 'WhatsApp dela (é o login)'), w),
        h('div', { class: 'f' }, h('label', { for: 'cvS' }, 'Endereço'), sl, h('small', { class: 'muted' }, '…' + '.' + data.root)),
        h('div', { class: 'f' }, h('label', { for: 'cvP' }, 'Senha inicial'), pw, h('small', { class: 'muted' }, 'Combine com ela e peça para trocar depois em Minha conta.')),
        er,
        h('div', { class: 'row', style: 'justify-content:flex-end;gap:8px' }, h('button', { type: 'button', class: 'btn btn-line', onclick: close }, 'Cancelar'),
          h('button', { type: 'button', class: 'btn btn-main', onclick: async (e) => {
            const btn = e.currentTarget; btn.disabled = true; er.textContent = '';
            try {
              const r = await api('/api/demos/' + dm.code + '/converter', { method: 'POST', body: JSON.stringify({ owner_name: o.value, whatsapp: w.value, slug: sl.value, password: pw.value }) });
              close(); toast('Conta criada: ' + r.url.replace(/^https?:\/\//, '') + '. Ela entra com o WhatsApp e a senha.'); drawList();
            } catch (x) { er.textContent = x.message; btn.disabled = false; }
          } }, icon(IC.plus, 16), 'Criar conta')),
      ]);
    }
    drawList();
  }

  /* ---------- Conta ---------- */
  async function pageConta() {
    const box = h('div'); layout(box);
    const me = S.me;
    box.append(topline('Minha conta', ''));
    const F = (name, label, val, attrs = {}) => { const id = 'c_' + name; return h('div', { class: 'f' }, h('label', { for: id }, label), h('input', { id, name, type: 'text', value: val || '', ...attrs })); };
    const segSel = h('select', { id: 'c_segment', name: 'segment' }, S.segments.map((s) => h('option', { selected: s === me.segment }, s)));
    // link da página (vira o subdomínio) com prévia ao vivo
    const slugify = (v) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
    const slugIn = h('input', { id: 'c_slug', name: 'slug', type: 'text', value: me.slug, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'data-lpignore': 'true', 'aria-describedby': 'c_slug_msg c_slug_prev' });
    const slugMsg = h('small', { id: 'c_slug_msg', 'aria-live': 'polite' });
    const root = S.root;
    const slugPrev = h('b', {}, '');
    const showSlug = () => { const v = slugify(slugIn.value) || me.slug; slugPrev.textContent = root ? `${v}.${root}` : `${location.host}/s/${v}`; };
    let slugT;
    slugIn.addEventListener('input', () => {
      showSlug(); clearTimeout(slugT);
      const v = slugify(slugIn.value);
      if (!v) { slugMsg.textContent = 'Só letras, números e hífen.'; slugMsg.style.color = ''; return; }
      slugT = setTimeout(async () => { const r = await fetch('/api/slug-check?s=' + encodeURIComponent(v)).then((x) => x.json()).catch(() => null); if (!r) return; slugMsg.textContent = r.available ? (v === me.slug ? 'Este é o seu link atual.' : 'Disponível!') : r.reason; slugMsg.style.color = r.available ? 'var(--pos)' : 'var(--neg)'; }, 300);
    });
    slugIn.addEventListener('blur', () => { slugIn.value = slugify(slugIn.value) || me.slug; showSlug(); });
    showSlug();
    const slugField = h('div', { class: 'f', style: 'grid-column:1/-1' }, h('label', { for: 'c_slug' }, 'Link da sua página'),
      h('div', { class: 'slug-row' }, slugIn, root ? h('span', { class: 'slug-sfx' }, '.' + root) : null),
      h('span', { id: 'c_slug_prev', class: 'url-prev' }, 'Sua página: ', slugPrev), slugMsg,
      h('small', {}, `Para entrar no painel, use seu telefone, e-mail ou o nome do link (${me.username}).`));
    const saveSlug = async () => {
      const ns = slugify(slugIn.value);
      if (!ns || ns === me.slug) { toast('Digite um endereço novo.', true); return; }
      if (!confirm(`Trocar o endereço para ${root ? ns + '.' + root : ns}?\n\nO endereço antigo (${me.slug}) vai parar de funcionar. Se você já divulgou o link antigo, atualize onde ele aparece (Instagram, WhatsApp, cartões).`)) return;
      try {
        await api('/api/me', { method: 'PUT', body: JSON.stringify({ business_name: me.business_name, owner_name: me.owner_name, email: me.email || '', whatsapp: me.whatsapp, segment: me.segment, slug: ns }) });
        await loadMe(); await loadPages(); toast('Endereço trocado!'); pageConta();
      } catch (x) { toast(x.message, true); }
    };
    const slugCard = h('div', { class: 'card', id: 'endereco', style: 'display:flex;flex-direction:column;gap:12px;margin-bottom:16px' },
      h('h2', {}, 'Endereço da página'),
      h('p', { class: 'muted', style: 'margin:0' }, 'É o link que seus clientes abrem. Escolha algo curto e fácil de lembrar.'),
      slugField,
      h('div', {}, h('button', { class: 'btn btn-main', type: 'button', onclick: saveSlug }, 'Trocar endereço')));
    // Foto de perfil desta página + sair da conta
    const avImg = h('span', { class: 'prof-pic' });
    const paint = (src) => avImg.replaceChildren(src ? h('img', { src, alt: 'Foto de perfil' }) : initialsOf(me.business_name));
    paint(me.avatar);
    const setAvatar = async (src) => {
      try { await api('/api/me/avatar', { method: 'PUT', body: JSON.stringify({ src }) }); await loadMe(); await loadPages(); toast('Foto atualizada.'); route(true); }
      catch (e2) { toast(e2.message || 'Não foi possível trocar a foto.', true); }
    };
    const prof = h('div', { class: 'card prof-card' }, avImg,
      h('div', { class: 'prof-t' }, h('b', {}, me.business_name), h('small', { class: 'muted' }, me.avatar_custom ? 'Foto escolhida por você.' : me.avatar ? 'Usando a foto da capa da página.' : 'Ainda sem foto: envie uma em Mídia ou na capa.'),
        h('div', { class: 'prof-btns' },
          h('button', { type: 'button', class: 'btn btn-lime btn-sm', onclick: async () => { const r = await pickMedia({ kind: 'image' }); const v = Array.isArray(r) ? r[0] : r; const src = v && (typeof v === 'string' ? v : v.url || v.src); if (src) setAvatar(src); } }, 'Trocar foto'),
          me.avatar_custom ? h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: () => setAvatar('') }, 'Usar foto da capa') : null)),
      h('button', { type: 'button', class: 'btn btn-line btn-sm prof-out', onclick: logout }, icon(IC.out, 16), 'Sair da conta'));
    box.append(slugCard, prof, notifCard());
    const form = h('form', { class: 'card', style: 'display:flex;flex-direction:column;gap:14px;margin-bottom:16px' },
      h('h2', {}, 'Seus dados'),
      h('div', { class: 'formgrid' }, F('business_name', 'Nome do negócio', me.business_name), F('owner_name', 'Seu nome', me.owner_name), F('email', 'E-mail', me.email, { type: 'email' }), F('whatsapp', 'WhatsApp', phoneFmt(me.whatsapp), { inputmode: 'tel' }), h('div', { class: 'f' }, h('label', { for: 'c_segment' }, 'Segmento'), segSel)),
      h('div', {}, h('button', { class: 'btn btn-main', type: 'submit' }, 'Salvar dados')));
    form.addEventListener('submit', async (e) => { e.preventDefault(); try { const d = Object.fromEntries(new FormData(form)); d.slug = me.slug; const changedSlug = false; await api('/api/me', { method: 'PUT', body: JSON.stringify(d) }); await loadMe(); toast(changedSlug ? 'Link da página atualizado!' : 'Dados salvos.'); if (changedSlug) pageConta(); } catch (x) { toast(x.message, true); } });
    const pwBar = h('span'), pwHint = h('small', { class: 'muted', 'aria-live': 'polite' }, 'De 4 a 8 caracteres.');
    const pwMeter = h('div', {}, h('span', { class: 'pw-meter', 'aria-hidden': 'true' }, pwBar), pwHint);
    const pw = h('form', { class: 'card', style: 'display:flex;flex-direction:column;gap:14px;margin-bottom:16px' }, h('h2', {}, 'Trocar senha'),
      h('div', { class: 'formgrid' }, F('current', 'Senha atual', '', { type: 'password', autocomplete: 'current-password' }), F('next', 'Nova senha (4 a 8 caracteres)', '', { type: 'password', autocomplete: 'new-password', maxlength: 8 })), pwMeter,
      h('div', {}, h('button', { class: 'btn btn-main', type: 'submit' }, 'Trocar senha')));
    pw.querySelector('[name=next]').addEventListener('input', (e) => { const r = pwStrength(e.target.value); pwBar.style.width = r ? r[2] + '%' : '0'; pwBar.style.background = r ? r[1] : ''; pwHint.textContent = r ? r[0] : 'De 4 a 8 caracteres.'; });
    pw.addEventListener('submit', async (e) => { e.preventDefault(); try { await api('/api/me/password', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(pw))) }); pw.reset(); toast('Senha alterada.'); } catch (x) { toast(x.message, true); } });
    const plan = S.plans[me.plan] || {};
    const STL = { trial: 'Teste grátis', active: 'Ativo', blocked: 'Bloqueado', expired: 'Teste encerrado' };
    const planCard = h('div', { class: 'card', style: 'display:flex;flex-direction:column;gap:10px' }, h('h2', {}, 'Plano'),
      h('p', { style: 'margin:0' }, h('b', {}, plan.name || me.plan), ` · R$ ${(me.price ?? plan.price ?? 0).toFixed(2).replace('.', ',')}/${plan.period || ''}`, h('span', { class: 'pill ' + me.state }, STL[me.state] || me.state)),
      me.price_locked && me.price < (plan.price || 0) ? h('p', { class: 'muted', style: 'margin:0' }, 'Você tem o preço de quem entrou primeiro: ele continua o mesmo.') : null,
      me.state === 'trial' ? h('p', { class: 'muted', style: 'margin:0' }, 'Teste grátis até ' + fmtDate(me.trial_ends) + '.') : null,
      me.paid_until ? h('p', { class: 'muted', style: 'margin:0' }, 'Pago até ' + fmtDate(me.paid_until) + '.') : null,
      h('p', { class: 'muted', style: 'margin:0' }, 'Para ativar ou trocar de plano (mensal ou anual), fale com o suporte.'),
      S.support ? h('div', {}, h('a', { class: 'btn btn-wa', href: `https://wa.me/${S.support}?text=${encodeURIComponent('Olá! Quero ativar o plano ' + (plan.name || '') + ' da página ' + me.slug + '.')}`, target: '_blank', rel: 'noopener' }, icon(IC.chat, 16), 'Falar com o suporte')) : null);
    const appCard = isStandalone() ? null : h('div', { class: 'card app-card', style: 'margin-bottom:16px' },
      h('span', { class: 'app-ic', 'aria-hidden': 'true' }, h('img', { src: '/icons/icon-192.png', alt: '', width: 56, height: 56 })),
      h('div', { style: 'flex:1;min-width:200px' }, h('h2', { style: 'margin:0 0 4px' }, 'App do painel'), h('p', { class: 'muted', style: 'margin:0' }, 'Instale no celular ou no computador para abrir o painel com um toque, como um aplicativo.')),
      installBtn('btn btn-main'));
    box.append(...[appCard, form, pw, planCard].filter(Boolean));
  }

  /* ---------- roteamento ---------- */
  async function loadMe() { const r = await api('/api/me'); S.me = r.tenant; S.plans = r.plans; S.segments = r.segments; S.support = r.support; S.root = r.root; }
  const PAGES = { inicio: pageInicio, agendamentos: pageAgendamentos, pagina: pagePagina, midia: pageMidia, conta: pageConta, previas: pagePrevias };
  async function route(force) {
    const id = (location.hash || '#inicio').slice(1);
    if (!force && S.page === 'pagina' && id !== 'pagina' && S.dirty && !confirm('Você tem alterações não publicadas na página. Sair mesmo assim?')) { history.replaceState(null, '', '#pagina'); return; }
    S.page = PAGES[id] ? id : 'inicio';
    if (S.page !== 'pagina') { saveBar = null; pvFrame = null; }
    window.scrollTo(0, 0); const mm = document.getElementById('main'); if (mm) mm.scrollTop = 0;
    try { await PAGES[S.page](); } catch (e) { if (e.message !== 'Sessão expirada') toast(e.message, true); }
  }
  // ===== Avisos de novo agendamento =====
  // Confere a cada 30 s (com a tela aberta) se chegou agendamento em qualquer página da conta.
  // Mostra um aviso grande que fica na tela até a pessoa fechar, com som e vibração,
  // e também o aviso do celular/computador (fica até tocar nele), se a pessoa permitiu.
  const NOTIF = {
    key: () => 'ss_notif_' + (S.me?.account_id || S.me?.id || ''),
    on() { try { return localStorage.getItem(this.key()) !== 'off'; } catch (_) { return true; } },
    set(v) { try { localStorage.setItem(this.key(), v ? 'on' : 'off'); } catch (_) {} },
    last: 0, ready: false, timer: null,
  };
  const fmtDay = (d) => (d ? d.split('-').reverse().slice(0, 2).join('/') : '');
  function chime() {
    try {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      const ctx = new A(); const now = ctx.currentTime;
      [[880, 0], [1175, 0.18], [1568, 0.36]].forEach(([f, t0]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, now + t0); g.gain.exponentialRampToValueAtTime(0.25, now + t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, now + t0 + 0.5);
        o.connect(g).connect(ctx.destination); o.start(now + t0); o.stop(now + t0 + 0.55);
      });
      setTimeout(() => ctx.close(), 1500);
    } catch (_) {}
  }
  function bigAlert(items) {
    document.querySelector('.nb-alert')?.remove();
    const first = items[0];
    const more = items.length > 1 ? ' e mais ' + (items.length - 1) : '';
    const close = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); };
    const el = h('div', { class: 'nb-alert', role: 'alertdialog', 'aria-live': 'assertive', 'aria-label': 'Novo agendamento' },
      h('div', { class: 'nb-ic', 'aria-hidden': 'true' }, icon(IC.bell, 26)),
      h('div', { class: 'nb-t' },
        h('b', {}, 'Novo agendamento!' + more),
        h('span', {}, first.client_name + (first.service ? ' · ' + first.service : '')),
        h('span', { class: 'nb-when' }, [fmtDay(first.date), first.time].filter(Boolean).join(' às ') + (S.pages && S.pages.pages && S.pages.pages.length > 1 && first.page ? ' · ' + first.page : ''))),
      h('div', { class: 'nb-btns' },
        h('button', { type: 'button', class: 'btn btn-lime btn-sm', onclick: () => { close(); if (location.hash === '#agendamentos') route(true); else location.hash = '#agendamentos'; } }, 'Ver agendamento'),
        h('button', { type: 'button', class: 'nb-x', 'aria-label': 'Fechar aviso', onclick: close }, icon(IC.x, 18))));
    document.body.append(el);
    requestAnimationFrame(() => el.classList.add('show'));
  }
  async function systemNotify(items) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const first = items[0];
    const title = items.length > 1 ? items.length + ' novos agendamentos' : 'Novo agendamento!';
    const bodyTxt = first.client_name + (first.service ? ' · ' + first.service : '') + (first.date ? '\n' + [fmtDay(first.date), first.time].filter(Boolean).join(' às ') : '');
    const opts = { body: bodyTxt, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: 'ss-agendamento-' + first.id, requireInteraction: true, renotify: true, vibrate: [400, 150, 400, 150, 800] };
    try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) return reg.showNotification(title, opts); new Notification(title, opts); } catch (_) {}
  }
  async function checkNew() {
    if (!NOTIF.on()) return;
    try {
      const r = await api('/api/bookings/new' + (NOTIF.ready ? '?after=' + NOTIF.last : ''));
      if (!NOTIF.ready) { NOTIF.last = r.last; NOTIF.ready = true; return; }
      if (r.items && r.items.length) {
        NOTIF.last = r.last;
        pendingCount += r.items.length;
        bigAlert(r.items); chime();
        try { navigator.vibrate && navigator.vibrate([400, 150, 400, 150, 800]); } catch (_) {}
        if (document.hidden || !document.hasFocus()) systemNotify(r.items);
        const bell = document.querySelector('.ws-top a[href="#agendamentos"].circle');
        if (bell) { if (!bell.querySelector('.dot')) bell.append(h('span', { class: 'dot' })); bell.classList.add('ring'); setTimeout(() => bell.classList.remove('ring'), 1200); }
        if (S.page === 'agendamentos' || S.page === 'inicio') route(true);
      }
    } catch (_) {}
  }
  function startNotif() {
    clearInterval(NOTIF.timer);
    if (!NOTIF.on()) return;
    checkNew();
    NOTIF.timer = setInterval(() => { if (!document.hidden) checkNew(); }, 30000);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkNew(); });
  navigator.serviceWorker?.addEventListener('message', (e) => { if (e.data?.type === 'open-bookings') location.hash = '#agendamentos'; });

  // Cartão em "Minha conta": ligar/desligar avisos (desligar pede confirmação)
  function notifCard() {
    const perm = 'Notification' in window ? Notification.permission : 'unsupported';
    const cb = h('input', { type: 'checkbox', checked: NOTIF.on(), 'aria-label': 'Avisos de novo agendamento' });
    const note = h('small', { class: 'muted' }, NOTIF.on() ? 'Ligado: quando chegar um agendamento, aparece um aviso grande com som, que fica na tela até você fechar.' : 'Desligado: você não será avisada quando chegar um agendamento.');
    const permBtn = perm === 'default' ? h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: async () => { try { await Notification.requestPermission(); } catch (_) {} pageConta(); } }, 'Permitir avisos também com o app fechado em segundo plano') : null;
    const permInfo = perm === 'denied' ? h('small', { class: 'muted' }, 'Os avisos do celular estão bloqueados nas configurações do navegador. Para liberar, toque no cadeado ao lado do endereço e permita Notificações.') : null;
    cb.addEventListener('change', () => {
      if (cb.checked) { NOTIF.set(true); NOTIF.ready = false; startNotif(); toast('Avisos de agendamento ligados.'); pageConta(); return; }
      cb.checked = true;
      warnOff(() => { NOTIF.set(false); clearInterval(NOTIF.timer); toast('Avisos de agendamento desligados.'); pageConta(); });
    });
    return h('div', { class: 'card notif-card' },
      h('div', { class: 'nc-head' }, h('span', { class: 'nb-ic small', 'aria-hidden': 'true' }, icon(IC.bell, 20)), h('div', {}, h('h2', {}, 'Avisos de novo agendamento'), note), h('label', { class: 'switch' }, cb, h('span'))),
      permBtn, permInfo,
      h('div', { class: 'prof-btns' },
        h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: () => tutorial('avisos') }, 'Como ligar o som dos avisos'),
        isStandalone() ? null : h('button', { type: 'button', class: 'btn btn-line btn-sm', onclick: () => tutorial('install') }, 'Como instalar o app')));
  }
  function warnOff(onYes) {
    const close = () => modal.remove();
    const modal = h('div', { class: 'modal', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'woT', onclick: (e) => { if (e.target === modal) close(); } },
      h('div', { class: 'modal-card' },
        h('div', { class: 'warn-ic', 'aria-hidden': 'true' }, '!'),
        h('h2', { id: 'woT' }, 'Desligar os avisos?'),
        h('p', {}, 'Você não vai mais ser avisada quando um cliente agendar. Os agendamentos continuam chegando em Agendamentos, mas você só vai ver quando abrir o painel. Pode perder um horário importante.'),
        h('div', { class: 'modal-btns' },
          h('button', { type: 'button', class: 'btn btn-lime', onclick: close }, 'Manter ligado'),
          h('button', { type: 'button', class: 'btn btn-danger', onclick: () => { close(); onYes(); } }, 'Desligar mesmo assim'))));
    document.body.append(modal);
    modal.querySelector('.btn-lime').focus();
  }

  // ===== Tutorial: instalar o app e ligar os avisos com som =====
  const isAndroid = /android/i.test(navigator.userAgent);
  const isSamsung = /samsungbrowser/i.test(navigator.userAgent);
  const tutKey = (k) => 'ss_tut_' + k;
  const tutDone = (k) => { try { return localStorage.getItem(tutKey(k)) === '1'; } catch (_) { return true; } };
  const tutMark = (k) => { try { localStorage.setItem(tutKey(k), '1'); } catch (_) {} };
  function tutorial(kind) {
    document.querySelector('.tut')?.remove();
    const perm = () => ('Notification' in window ? Notification.permission : 'unsupported');
    const L = (items) => h('ol', { class: 'inst' }, items.map((t, i) => h('li', {}, h('span', { class: 'inst-n' }, String(i + 1)), h('span', { html: t }))));
    const tip = (t) => h('p', { class: 'tut-tip', html: t });
    const steps = [];
    if (kind === 'install') {
      steps.push({ ic: IC.download, title: 'Instale o app do seu painel', body: () => [
        h('p', { class: 'muted' }, 'Fica com o ícone verde do ' + BRAND + ' na tela inicial, abre direto no painel e avisa quando chegar agendamento.'),
        installEvt ? h('button', { type: 'button', class: 'btn btn-lime tut-big', onclick: async () => { await installApp(); } }, icon(IC.download, 18), 'Instalar agora') : null,
        installEvt ? h('p', { class: 'muted', style: 'margin:0' }, 'Se o botão acima não funcionar, faça pelo navegador:') : null,
        isIOS ? L(['Abra este painel no <b>Safari</b>.', 'Toque em <b>Compartilhar</b> (quadrado com seta para cima, embaixo da tela).', 'Role e toque em <b>Adicionar à Tela de Início</b> e depois em <b>Adicionar</b>.'])
          : isSamsung ? L(['Toque no menu <b>☰</b> no canto de baixo.', 'Toque em <b>Adicionar página a</b>.', 'Escolha <b>Tela inicial</b> e confirme.'])
          : isAndroid ? L(['Toque no menu <b>⋮</b> no canto de cima do Chrome.', 'Toque em <b>Instalar app</b>.', 'Confirme em <b>Instalar</b>.'])
          : L(['Use o <b>Chrome</b> ou o <b>Edge</b>.', 'Clique no ícone de instalar <b>⊕</b> no canto direito da barra de endereço.', 'Confirme em <b>Instalar</b>.']),
        isIOS ? tip('No Chrome do iPhone: toque em <b>Compartilhar</b> ao lado do endereço e depois em <b>Adicionar à Tela de Início</b>.')
          : isAndroid ? tip('Não aparece "Instalar app"? No mesmo menu ⋮, use <b>Adicionar à tela inicial</b>. Se ainda não aparecer, abra o painel pelo <b>Chrome</b>.')
          : tip('Não aparece o ícone? Abra o menu <b>⋮</b> → <b>Transmitir, salvar e compartilhar</b> → <b>Instalar página como app</b>.'),
      ] });
      steps.push({ ic: IC.bell, title: 'Depois de instalar', body: () => [
        h('p', {}, 'Feche o navegador e abra o painel pelo ', h('b', {}, 'ícone verde do ' + BRAND), ' na sua tela inicial.'),
        h('div', { class: 'tut-icon' }, h('img', { src: '/icons/icon-192.png?v=3', alt: '' }), h('span', {}, BRAND)),
        h('p', { class: 'muted' }, 'Na primeira vez que abrir o app, vamos te mostrar como ligar os avisos com som para não perder nenhum agendamento.'),
      ] });
    } else {
      steps.push({ ic: IC.bell, title: 'Ative os avisos', body: () => {
        const st = perm();
        return [
          h('p', { class: 'muted' }, 'Assim o celular avisa com som quando um cliente agendar.'),
          st === 'granted' ? h('p', { class: 'tut-ok' }, '✓ Avisos permitidos neste aparelho.')
            : st === 'denied' ? h('div', {}, h('p', { class: 'tut-bad' }, 'Os avisos estão bloqueados.'), isIOS ? L(['Abra <b>Ajustes</b> do iPhone.', 'Toque em <b>Notificações</b> e depois em <b>' + BRAND + '</b>.', 'Ative <b>Permitir Notificações</b>.']) : L(['Toque e segure o ícone do <b>' + BRAND + '</b> na tela inicial e toque em <b>ⓘ Informações do app</b>.', 'Toque em <b>Notificações</b>.', 'Ative <b>Permitir notificações</b>.']))
            : st === 'unsupported' ? tip(isIOS ? 'No iPhone, os avisos só funcionam com o app instalado pela Tela de Início e com o iOS 16.4 ou mais novo.' : 'Este navegador não mostra avisos. O aviso grande dentro do painel continua funcionando.')
            : h('button', { type: 'button', class: 'btn btn-lime tut-big', onclick: async () => { try { await Notification.requestPermission(); } catch (_) {} draw(); } }, icon(IC.bell, 18), 'Permitir avisos'),
          st === 'default' ? tip('Vai aparecer uma janelinha do celular: toque em <b>Permitir</b>.') : null,
        ];
      } });
      steps.push({ ic: IC.wave, title: 'Deixe o som ligado', body: () => [
        isIOS ? L(['Abra <b>Ajustes</b> → <b>Notificações</b> → <b>' + BRAND + '</b>.', 'Ative <b>Sons</b> e <b>Banners</b> (escolha "Persistente" para o aviso ficar na tela).', 'Confira se o botão lateral do iPhone não está no silencioso.'])
          : isAndroid ? L(['Toque e segure o ícone do <b>' + BRAND + '</b> → <b>ⓘ Informações do app</b> → <b>Notificações</b>.', 'Ative <b>Permitir som e vibração</b> (ou "Alertar") e <b>Mostrar como pop-up</b>.', 'Confira se o celular não está no silencioso ou em <b>Não perturbe</b>.'])
          : L(['Nas configurações do computador, procure <b>Notificações</b>.', 'Permita notificações do <b>Chrome</b>/<b>Edge</b> ou do app <b>' + BRAND + '</b>, com som.', 'Deixe o painel aberto (pode ficar minimizado).']),
        tip('Os avisos funcionam enquanto o app estiver aberto, mesmo minimizado. Se fechar o app de vez, você vê os agendamentos ao abrir de novo.'),
      ] });
      steps.push({ ic: IC.click, title: 'Teste agora', body: () => [
        h('p', { class: 'muted' }, 'Toque no botão: deve tocar o som, vibrar e aparecer o aviso.'),
        h('button', { type: 'button', class: 'btn btn-lime tut-big', onclick: () => {
          const demo = [{ id: Date.now(), client_name: 'Cliente de teste', service: 'Seu serviço', date: brToday(), time: '10:00' }];
          chime(); try { navigator.vibrate && navigator.vibrate([400, 150, 400, 150, 800]); } catch (_) {}
          bigAlert(demo); systemNotify(demo);
        } }, icon(IC.bell, 18), 'Testar aviso'),
        tip('Não ouviu o som? Aumente o volume, saia do silencioso e confira o passo anterior.'),
      ] });
    }
    let cur = 0;
    const finish = () => { tutMark(kind); el.remove(); document.removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') finish(); };
    const card = h('div', { class: 'modal-card tut-card' });
    const el = h('div', { class: 'modal tut', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tutT' }, card);
    function draw() {
      const st = steps[cur];
      card.replaceChildren(
        h('div', { class: 'modal-h' }, h('span', { class: 'tut-count' }, 'Passo ' + (cur + 1) + ' de ' + steps.length), h('button', { class: 'tbtn', type: 'button', 'aria-label': 'Fechar tutorial', onclick: finish }, icon(IC.x, 16))),
        h('div', { class: 'tut-ic', 'aria-hidden': 'true' }, icon(st.ic, 26)),
        h('h2', { id: 'tutT' }, st.title),
        h('div', { class: 'tut-body' }, st.body()),
        h('div', { class: 'tut-dots', 'aria-hidden': 'true' }, steps.map((_, i) => h('span', { class: i === cur ? 'on' : '' }))),
        h('div', { class: 'modal-btns' },
          cur ? h('button', { type: 'button', class: 'btn btn-line', onclick: () => { cur--; draw(); } }, 'Voltar') : null,
          h('button', { type: 'button', class: 'btn btn-main', onclick: () => { if (cur < steps.length - 1) { cur++; draw(); } else finish(); } }, cur < steps.length - 1 ? 'Próximo' : 'Concluir')));
    }
    draw();
    document.addEventListener('keydown', esc);
    document.body.append(el);
  }
  // Mostra sozinho: no app instalado (primeira vez), o tutorial dos avisos; no navegador do celular, o de instalar
  function autoTutorial() {
    if (isStandalone()) { if (!tutDone('avisos')) setTimeout(() => tutorial('avisos'), 900); }
    else if ((isIOS || isAndroid) && !tutDone('install')) setTimeout(() => tutorial('install'), 1500);
  }

  window.addEventListener('hashchange', () => route());
  window.addEventListener('beforeunload', (e) => { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });
  (async () => {
    try { await loadMe(); } catch (_) { return; }
    await loadPages();
    try { const b = await api('/api/bookings'); S.bk = b.bookings || []; pendingCount = (b.counts || {}).novo || 0; } catch (_) {}
    startNotif();
    autoTutorial();
    if (new URLSearchParams(location.search).get('bemvinda')) { history.replaceState(null, '', '/painel#pagina'); setTimeout(() => toast('Conta criada! Comece colocando sua foto e seus serviços.'), 400); }
    route();
  })();
})();
