/* Mensagens prontas de prospecção (ssite.com.br/mensagens) — só a conta principal do S-Site.
   Preencha nome, negócio e link da prévia: as mensagens já saem personalizadas para copiar ou mandar no WhatsApp. */
(function () {
  'use strict';
  try { localStorage.setItem('ss_seller', '1'); } catch (_) {}
  const DEFAULT = [
    { t: "Primeiro contato (com a prévia pronta)", q: "Funciona melhor: ela já vê o nome dela. Gere a prévia na aba Prévias do painel.", m: "Oi, [nome]! Tudo bem? 😊\n\nMe chamo *Erick* e crio páginas profissionais para quem trabalha com beleza e atendimento.\n\nEstava olhando perfis de profissionais da região e o seu me chamou atenção. Vi que você ainda não tem uma página que apresente você e o seu trabalho de um jeito profissional.\n\nPor isso, escolhi poucas pessoas e preparei uma *prévia* de como ficaria a página do *[nome do negócio]* 👇\n[link da prévia]\n\n🎨 É só uma amostra para você ter uma ideia. A sua fica *totalmente personalizada*: com as suas fotos, as suas cores e os seus serviços.\n\nNela, suas clientes veem seus serviços e já marcam o horário sozinhas, ou falam com você direto no WhatsApp. ✨\n\nSe quiser me conhecer melhor, meu Instagram: [meu instagram]\n\nMe conta o que achou? 😉" },
    { t: "Primeiro contato (sem prévia)", q: "Para sentir o interesse antes de montar a prévia.", m: "Oi, [nome]! Tudo bem? 😊\n\nMe chamo *Erick* e crio páginas profissionais para quem trabalha com beleza e atendimento.\n\nEstava olhando perfis de profissionais da região e o seu me chamou atenção. Vi que você ainda não tem uma página que apresente você e o seu trabalho de um jeito profissional.\n\nEscolhi poucas pessoas para oferecer isso: uma página *totalmente personalizada*, com seus serviços, suas fotos e um link onde a cliente marca o horário sozinha ou fala com você no WhatsApp. ✨\n\nPosso montar uma *prévia gratuita* com o nome do *[nome do negócio]* para você ver como ficaria?\n\nMeu Instagram, se quiser me conhecer: [meu instagram]" },
    { t: "Ela não respondeu", q: "2 ou 3 dias depois. Mande só uma vez.", m: "Oi, [nome]! 👋\n\nSó passando para saber se conseguiu ver a prévia do *[nome do negócio]*.\n\nSe não for o momento, tudo bem também, é só me falar 😉" },
    { t: "Ela abriu a prévia e não falou nada", q: "Você vê nas Prévias ou aqui na lista de pessoas (\"Abriu a prévia 2x\").", m: "Oi, [nome]! Vi que você deu uma olhada na página 👀\n\nO que achou?\n\nSe quiser, eu troco as fotos pelas suas e coloco os seus serviços e preços, para você ver como fica de verdade ✨" },
    { t: "Ela gostou e perguntou o preço", q: "Preço só depois que ela viu a prévia.", m: "Que bom que gostou! 🥰\n\n💰 *Valores*\n• R$ 69,90 por mês\n• ou R$ 699 no plano anual (10 meses e você ganha 2)\n\n⭐ *Preço de fundadora*\nComo estou começando, as primeiras clientes ficam com preço especial para sempre:\n• R$ 49,90 por mês\n• ou R$ 499 no ano\nEm troca, peço só para mostrar a sua página como exemplo e um depoimento sincero depois de um mês.\n\n🎁 Você testa *7 dias grátis* antes de pagar qualquer coisa.\nEu monto tudo para você: é só me mandar as fotos e a lista de serviços com os valores." },
    { t: "\"Tá caro\"", q: "Resposta para objeção.", m: "Entendo! 😊\n\nPensa assim: no preço de fundadora dá *menos de R$ 1,70 por dia*.\n\n✅ Um atendimento a mais por mês já paga.\n✅ Nos 7 dias grátis você vê se vale a pena antes de pagar." },
    { t: "\"Eu já marco pelo WhatsApp / caderno\"", q: "Resposta para objeção.", m: "E pode continuar usando o WhatsApp! 📲\n\nA diferença é que:\n✅ a cliente já chega com o horário escolhido\n✅ só aparecem os horários livres\n✅ fica tudo anotado no painel\n\nVocê para de responder \"tem horário amanhã?\" o dia todo, até de noite 😅" },
    { t: "\"Não tenho tempo para mexer nisso\"", q: "Resposta para objeção.", m: "Nem precisa se preocupar! 🙌\n\nEu monto a página inteira para você.\n📸 Você só me manda as fotos e os serviços\n📲 Depois é só acompanhar os agendamentos no celular" },
    { t: "\"Vou pensar\"", q: "Resposta para objeção.", m: "Claro, sem pressa! 😊\n\nSe quiser, eu já deixo a sua página pronta para os *7 dias grátis*.\nAssim você pensa vendo funcionar com as suas clientes.\n\nSe não gostar, é só não continuar. Sem custo nenhum 👍" },
    { t: "Ela topou", q: "Peça o material para montar a página.", m: "Combinado! 🎉\n\nMe manda por aqui:\n1️⃣ Umas 5 a 10 fotos dos seus trabalhos\n2️⃣ A lista de serviços, com valor e quanto tempo leva cada um\n3️⃣ Os dias e horários que você atende (e o almoço, se tiver)\n\nEm até 24 horas te mando a página pronta e o acesso ao painel 😊" },
    { t: "Fim dos 7 dias grátis", q: "No último dia do teste.", m: "Oi, [nome]! 😊\n\nHoje fecham os *7 dias grátis* da sua página.\nComo foi? Já chegou algum agendamento por ela?\n\nSe quiser continuar, no preço de fundadora fica:\n• R$ 49,90 por mês\n• ou R$ 499 no ano\n\nPosso te mandar o Pix? 💸" },
  ];
  const TIPS = [
    'Uma conversa de cada vez. Nada de lista de transmissão: mensagem personalizada fecha mais e o WhatsApp não bloqueia seu número.',
    'Mande de dia, em horário comercial. Segunda e terça costumam ser mais calmas em salão.',
    'Não prometa "menos faltas" enquanto não tiver o lembrete automático. Fale em "a cliente marca sozinha" e "você para de responder horário o dia todo".',
  ];
  const $ = (s, r) => (r || document).querySelector(s);
  const app = $('#app');
  let list = [], saveT = null, people = [], pSaveT = null, demos = {};
  const F = { nome: '', negocio: '', link: '', wa: '' };
  try { Object.assign(F, JSON.parse(sessionStorage.getItem('msgF') || '{}')); } catch (_) {}
  // vindo da aba Prévias: /mensagens?nome=…&negocio=…&link=…&wa=…
  const qs = new URLSearchParams(location.search);
  if (qs.get('nome') || qs.get('negocio')) { ['nome', 'negocio', 'link', 'wa'].forEach((k) => (F[k] = (qs.get(k) || '').slice(0, 200))); history.replaceState(null, '', '/mensagens'); }

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) { const v = attrs[k]; if (v == null || v === false) continue; if (k === 'class') el.className = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v); }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
    return el;
  }
  const toast = (t) => { const x = h('div', { class: 'toast', role: 'status' }, t); document.body.append(x); setTimeout(() => x.remove(), 2200); };
  let insta = '';
  const fill = (m) => (insta ? m.replace(/\[meu instagram\]/gi, 'instagram.com/' + insta) : m.replace(/\n*[^\n]*\[meu instagram\][^\n]*/gi, '')).replace(/\[nome do negócio\]/gi, F.negocio || '[nome do negócio]').replace(/\[link da prévia\]/gi, F.link || '[link da prévia]').replace(/\[nome\]/gi, (F.nome.trim().split(/\s+/)[0]) || '[nome]');
  const waNum = () => { const d = F.wa.replace(/\D/g, ''); return d.length >= 10 ? (d.startsWith('55') ? d : '55' + d) : ''; };
  async function api(method, body, key) {
    const r = await fetch('/api/notas/' + (key || 'mensagens'), { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 401) { location.href = '/entrar?next=/mensagens'; throw new Error('login'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Algo deu errado.');
    return j;
  }
  /* ---------- pessoas (histórico de quem você chamou) ---------- */
  const norm = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const keyOf = (p) => (p.wa || '').replace(/\D/g, '').slice(-9) || norm(p.nome) + '|' + norm(p.negocio);
  const savePeople = (msg) => { clearTimeout(pSaveT); pSaveT = setTimeout(() => api('PUT', { data: people }, 'contatos').then(() => { if (msg) toast(msg); }).catch((e) => toast(e.message)), 300); };
  function upsertPerson(last) {
    if (!F.nome.trim() && !F.negocio.trim()) return false;
    const now = new Date().toISOString();
    const k = keyOf(F);
    let p = people.find((x) => keyOf(x) === k);
    if (!p) { p = { created: now }; people.unshift(p); }
    Object.assign(p, { nome: F.nome.trim(), negocio: F.negocio.trim(), link: F.link.trim(), wa: F.wa.trim(), at: now });
    if (last) p.last = last;
    people.sort((a, b) => String(b.at).localeCompare(String(a.at)));
    if (people.length > 200) people.length = 200;
    return true;
  }
  const whenTxt = (iso) => {
    if (!iso) return '';
    const d = new Date(iso), now = new Date();
    const day = (x) => x.toLocaleDateString('pt-BR', { timeZone: 'America/Campo_Grande' });
    const y = new Date(now.getTime() - 86400000);
    return day(d) === day(now) ? 'hoje' : day(d) === day(y) ? 'ontem' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Campo_Grande' });
  };
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => api('PUT', { data: list }).then(() => toast('Salvo')).catch((e) => toast(e.message)), 400); };

  function card(it, i) {
    const text = fill(it.m);
    const body = h('p', { class: 'm-text' });
    // destaca o que ainda falta preencher
    // [faltando] em amarelo; *negrito* do WhatsApp em negrito (o texto copiado continua com os asteriscos)
    text.split(/(\[[^\]]+\]|\*[^*\n]+\*)/).forEach((part) => body.append(/^\[[^\]]+\]$/.test(part) ? h('mark', null, part) : /^\*[^*\n]+\*$/.test(part) ? h('b', null, part.slice(1, -1)) : part));
    const editing = it._edit;
    const c = h('article', { class: 'm-card' + (editing ? ' editing' : '') },
      h('div', { class: 'm-h' }, h('span', { class: 'm-n' }, String(i + 1)), h('div', null, h('h2', null, it.t), it.q ? h('small', null, it.q) : null)));
    if (editing) {
      const t = h('input', { type: 'text', value: it.t, 'aria-label': 'Título' });
      const q = h('input', { type: 'text', value: it.q || '', placeholder: 'Quando usar (opcional)', 'aria-label': 'Quando usar' });
      const m = h('textarea', { rows: 7, 'aria-label': 'Mensagem' }); m.value = it.m;
      c.append(h('div', { class: 'm-edit' }, h('label', null, 'Título', t), h('label', null, 'Quando usar', q), h('label', null, 'Mensagem ', h('small', null, 'Use [nome], [nome do negócio] e [link da prévia]'), m),
        h('div', { class: 'm-act' },
          h('button', { class: 'b main', onclick: () => { it.t = t.value.trim() || 'Mensagem'; it.q = q.value.trim(); it.m = m.value; delete it._edit; save(); render(); } }, 'Salvar'),
          h('button', { class: 'b', onclick: () => { delete it._edit; render(); } }, 'Cancelar'),
          h('button', { class: 'b del', onclick: () => { if (!confirm('Apagar esta mensagem?')) return; list.splice(i, 1); save(); render(); } }, 'Apagar'),
          i > 0 ? h('button', { class: 'b', onclick: () => { list.splice(i - 1, 0, list.splice(i, 1)[0]); save(); render(); } }, '↑ Subir') : null)));
      setTimeout(() => m.focus(), 30);
      return c;
    }
    const wa = waNum();
    c.append(body, h('div', { class: 'm-act' },
      h('button', { class: 'b main', onclick: async () => { if (upsertPerson(it.t)) { savePeople(); paintPeople(); } const tx = fill(it.m); try { await navigator.clipboard.writeText(tx); } catch (_) { const ta = h('textarea'); ta.value = tx; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); } toast('Copiado! Cole no WhatsApp ou no Instagram.'); } }, 'Copiar'),
      h('a', { class: 'b wa', href: 'https://wa.me/' + wa + '?text=' + encodeURIComponent(fill(it.m)), target: '_blank', rel: 'noopener', onclick: () => { if (upsertPerson(it.t)) { savePeople(); paintPeople(); } } }, wa ? 'Enviar para ela no WhatsApp' : 'Encaminhar no WhatsApp'),
      h('button', { class: 'b', onclick: () => { list.forEach((x) => delete x._edit); it._edit = true; render(); } }, 'Editar')));
    return c;
  }

  function render() {
    const inp = (k, label, ph, mode) => { const x = h('input', { type: 'text', value: F[k], placeholder: ph, inputmode: mode || null, 'aria-label': label });
      if (k === 'wa') x.addEventListener('blur', () => { if (window.ssColar && x.value.trim()) { x.value = window.ssColar.fixPhone(x.value); F.wa = x.value; try { sessionStorage.setItem('msgF', JSON.stringify(F)); } catch (_) {} paint(); } });
      x.addEventListener('input', () => { F[k] = x.value; try { sessionStorage.setItem('msgF', JSON.stringify(F)); } catch (_) {} paint(); }); return h('label', null, label, x); };
    const cards = h('div', { class: 'm-list' });
    const paint = () => cards.replaceChildren(...list.map(card));
    peopleBox = h('section', { class: 'm-people' });
    paintPeople = () => {
      const q = norm(searchTxt);
      const shown = people.filter((p) => !q || norm(p.nome + ' ' + p.negocio).includes(q));
      const k = keyOf(F);
      peopleBox.replaceChildren(
        h('div', { class: 'm-ph' }, h('h2', null, 'Pessoas ', h('small', null, people.length ? '(' + people.length + ')' : '')),
          people.length > 6 ? (() => { const x = h('input', { type: 'search', placeholder: 'Procurar…', value: searchTxt, 'aria-label': 'Procurar pessoa' }); x.addEventListener('input', () => { searchTxt = x.value; paintPeople(); setTimeout(() => { const y = peopleBox.querySelector('input[type=search]'); if (y) { y.focus(); y.setSelectionRange(y.value.length, y.value.length); } }, 0); }); return x; })() : null),
        people.length ? h('div', { class: 'm-plist' }, shown.map((p) => h('div', { class: 'm-p' + (keyOf(p) === k ? ' on' : '') },
          h('button', { type: 'button', class: 'm-pb', onclick: () => { F.nome = p.nome || ''; F.negocio = p.negocio || ''; F.link = p.link || ''; F.wa = p.wa || ''; try { sessionStorage.setItem('msgF', JSON.stringify(F)); } catch (_) {} render(); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
            h('b', null, p.nome || p.negocio || 'Sem nome'), p.negocio && p.nome ? h('span', null, p.negocio) : null,
            h('small', null, p.last ? 'Última: ' + p.last + ' · ' + whenTxt(p.at) : 'Salva ' + whenTxt(p.at)),
            (() => { const d = p.code && demos[p.code]; if (!d) return null; return d.converted_slug ? h('em', { class: 'pv ok' }, 'Virou cliente') : d.want_clicks ? h('em', { class: 'pv ok' }, '🔥 Tocou em Quero a minha') : d.ig_clicks ? h('em', { class: 'pv seen' }, 'Abriu a prévia · viu seu Instagram') : d.views ? h('em', { class: 'pv seen' }, 'Abriu a prévia' + (d.views > 1 ? ' (' + d.views + ' aparelhos)' : '')) : h('em', { class: 'pv' }, 'Ainda não abriu a prévia'); })()),
          h('button', { type: 'button', class: 'm-px', 'aria-label': 'Apagar ' + (p.nome || p.negocio), onclick: () => { if (!confirm('Apagar ' + (p.nome || p.negocio) + ' da lista?')) return; people.splice(people.indexOf(p), 1); savePeople('Apagada'); paintPeople(); } }, '×'))))
          : h('p', { class: 'm-pempty' }, 'Ninguém salvo ainda. Preencha os dados e toque em "Salvar pessoa". Quem você copiar ou mandar mensagem entra aqui sozinho.'));
    };
    app.replaceChildren(
      h('header', { class: 'm-top' }, h('div', null, h('h1', null, 'Mensagens prontas'), h('p', null, 'Preencha os dados da pessoa e as mensagens já saem personalizadas. Toque em Copiar ou mande direto no WhatsApp.')), h('a', { class: 'b', href: '/painel#previas' }, 'Abrir Prévias')),
      h('section', { class: 'm-fill' }, inp('nome', 'Nome da pessoa', 'Ex.: Bia'), inp('negocio', 'Nome do negócio', 'Ex.: Studio Bia'), inp('link', 'Link da prévia', 'ssite.com.br/previa/…', 'url'), inp('wa', 'WhatsApp dela (opcional)', '(67) 99999-9999', 'tel'),
        h('div', { class: 'm-fbtn' }, h('button', { class: 'b main', onclick: () => { if (!upsertPerson()) { toast('Preencha o nome ou o negócio.'); return; } savePeople('Pessoa salva'); paintPeople(); } }, 'Salvar pessoa'),
          h('button', { class: 'b', onclick: () => { Object.keys(F).forEach((k) => (F[k] = '')); try { sessionStorage.removeItem('msgF'); } catch (_) {} render(); } }, 'Nova pessoa'))),
      peopleBox,
      cards,
      h('div', { class: 'm-foot' }, h('button', { class: 'b main', onclick: () => { list.forEach((x) => delete x._edit); list.push({ t: 'Nova mensagem', q: '', m: '', _edit: true }); render(); window.scrollTo(0, document.body.scrollHeight); } }, '+ Nova mensagem'),
        h('button', { class: 'b', onclick: () => { if (!confirm('Voltar para as mensagens originais? As suas mudanças somem.')) return; list = JSON.parse(JSON.stringify(DEFAULT)); save(); render(); } }, 'Restaurar as originais')),
      h('section', { class: 'm-tips' }, h('h2', null, 'Dicas'), h('ul', null, TIPS.map((t) => h('li', null, t)))),
      h('section', { class: 'm-tips' }, h('h2', null, 'Seu Instagram'), h('p', { style: 'margin:0 0 8px;color:#555' }, 'Vai no fim da primeira mensagem e na faixa das prévias, para a pessoa saber quem você é. Use [meu instagram] para colocar em outras mensagens.'),
        (() => { const x = h('input', { type: 'text', value: insta, placeholder: 'seu_usuario', 'aria-label': 'Seu usuário do Instagram', style: 'width:100%;font:400 16px Outfit,system-ui,sans-serif;padding:10px 12px;border:1px solid #DADADA;border-radius:12px;background:#F7F7F7' });
          x.addEventListener('change', () => { insta = x.value.replace(/^.*instagram\.com\//i, '').replace(/[?#].*$/, '').replace(/[^\w.]/g, '').slice(0, 40); x.value = insta; api('PUT', { data: { instagram: insta } }, 'perfil').then(() => { toast('Instagram salvo'); paint(); }).catch((e) => toast(e.message)); });
          return x; })()));
    paint(); paintPeople();
  }
  let peopleBox = null, paintPeople = () => {}, searchTxt = '';

  fetch('/api/demos').then((r) => r.json()).then((j) => { (j.demos || []).forEach((d) => (demos[d.code] = d)); paintPeople(); }).catch(() => {});
  Promise.all([api('GET'), api('GET', null, 'contatos').catch(() => ({ data: [] })), api('GET', null, 'perfil').catch(() => ({ data: null }))]).then(([j, c, pf]) => {
    insta = String((pf.data && pf.data.instagram) || '').replace(/[^\w.]/g, '');
    list = Array.isArray(j.data) && j.data.length ? j.data : JSON.parse(JSON.stringify(DEFAULT));
    people = Array.isArray(c.data) ? c.data : [];
    if (qs.get('nome') || qs.get('negocio') || F.nome) { if (qs.toString() && upsertPerson()) savePeople(); }
    render();
  }).catch((e) => { if (e.message !== 'login') app.replaceChildren(h('p', { class: 'm-err' }, e.message)); });
})();
