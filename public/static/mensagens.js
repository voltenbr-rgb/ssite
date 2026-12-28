/* Mensagens prontas de prospecção (ssite.com.br/mensagens) — só a conta principal do S-Site.
   Preencha nome, negócio e link da prévia: as mensagens já saem personalizadas para copiar ou mandar no WhatsApp. */
(function () {
  'use strict';
  const DEFAULT = [
    { t: 'Primeiro contato (com a prévia pronta)', q: 'Funciona melhor: ela já vê o nome dela. Gere a prévia na aba Prévias do painel.', m: 'Oi, [nome]! Tudo bem? Sou o Erick, aqui de Ladário. Vi o trabalho de vocês no Instagram e fiz uma prévia de como ficaria uma página do [nome do negócio], com agenda online, em que a cliente escolhe o horário sozinha: [link da prévia]\nAbre no celular e me conta o que achou? 😊' },
    { t: 'Primeiro contato (sem prévia)', q: 'Para sentir o interesse antes de montar a prévia.', m: 'Oi, [nome]! Tudo bem? Sou o Erick, de Ladário. Vi que vocês marcam horário pelo WhatsApp e imagino que responder todo mundo tome bastante tempo. Montei um sistema em que a cliente vê os horários livres e marca sozinha, e você acompanha tudo num painel no celular. Posso te mandar uma prévia com o nome do [nome do negócio] para você ver como fica?' },
    { t: 'Ela não respondeu', q: '2 ou 3 dias depois. Mande só uma vez.', m: 'Oi, [nome]! Só passando para saber se conseguiu dar uma olhada na prévia do [nome do negócio]. Se não for o momento, tudo bem também, é só me falar 😉' },
    { t: 'Ela abriu a prévia e não falou nada', q: 'Você vê no painel, na aba Prévias ("Ela abriu 2x").', m: 'Oi, [nome]! Vi que deu uma olhada na página. O que achou? Se quiser, eu troco as fotos pelas suas e coloco os seus serviços e preços para você ver como fica de verdade.' },
    { t: 'Ela gostou e perguntou o preço', q: 'Preço só depois que ela viu a prévia.', m: 'Que bom que gostou! Fica R$ 69,90 por mês, ou R$ 699 no plano anual (sai como 10 meses e você ganha 2).\nComo estou começando aqui na cidade, as primeiras clientes ficam com preço de fundadora para sempre: R$ 49,90 por mês ou R$ 499 no ano. Em troca, peço só para mostrar a sua página como exemplo e um depoimento sincero depois de um mês.\nE dá para testar 7 dias grátis antes de pagar qualquer coisa. Eu monto tudo para você, é só me mandar as fotos e a lista de serviços com os valores.' },
    { t: '"Tá caro"', q: 'Resposta para objeção.', m: 'Entendo! Pensa assim: dá menos de R$ 1,70 por dia no preço de fundadora. Um atendimento a mais por mês já paga. E nos 7 dias grátis você vê se está valendo a pena antes de pagar.' },
    { t: '"Eu já marco pelo WhatsApp / caderno"', q: 'Resposta para objeção.', m: 'E pode continuar usando o WhatsApp! A diferença é que a cliente já chega com o horário escolhido, só entre os horários livres, e fica tudo anotado no painel. Você para de responder "tem horário amanhã?" o dia todo, inclusive de noite.' },
    { t: '"Não tenho tempo para mexer nisso"', q: 'Resposta para objeção.', m: 'Nem precisa! Eu monto a página inteira para você. Você só me manda as fotos e os serviços, e depois é só acompanhar os agendamentos que chegam no celular.' },
    { t: '"Vou pensar"', q: 'Resposta para objeção.', m: 'Claro, sem pressa! Se quiser, eu já deixo a sua página pronta para os 7 dias grátis. Aí você pensa vendo funcionar com as suas clientes. Se não gostar, é só não continuar, sem custo nenhum.' },
    { t: 'Ela topou', q: 'Peça o material para montar a página.', m: 'Combinado! Me manda por aqui:\n1. Umas 5 a 10 fotos dos seus trabalhos\n2. A lista de serviços com valor e quanto tempo leva cada um\n3. Os dias e horários que você atende (e o horário de almoço, se tiver)\nEm até 24 horas te mando a página pronta e o acesso ao painel 😊' },
    { t: 'Fim dos 7 dias grátis', q: 'No último dia do teste.', m: 'Oi, [nome]! Hoje fecham os 7 dias grátis da sua página. Como foi? Já chegou algum agendamento por ela?\nSe quiser continuar, fica R$ 49,90 por mês ou R$ 499 no ano no preço de fundadora. Posso te mandar o Pix?' },
  ];
  const TIPS = [
    'Uma conversa de cada vez. Nada de lista de transmissão: mensagem personalizada fecha mais e o WhatsApp não bloqueia seu número.',
    'Mande de dia, em horário comercial. Segunda e terça costumam ser mais calmas em salão.',
    'Não prometa "menos faltas" enquanto não tiver o lembrete automático. Fale em "a cliente marca sozinha" e "você para de responder horário o dia todo".',
  ];
  const $ = (s, r) => (r || document).querySelector(s);
  const app = $('#app');
  let list = [], saveT = null;
  const F = { nome: '', negocio: '', link: '', wa: '' };
  try { Object.assign(F, JSON.parse(sessionStorage.getItem('msgF') || '{}')); } catch (_) {}

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) { const v = attrs[k]; if (v == null || v === false) continue; if (k === 'class') el.className = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v); }
    for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
    return el;
  }
  const toast = (t) => { const x = h('div', { class: 'toast', role: 'status' }, t); document.body.append(x); setTimeout(() => x.remove(), 2200); };
  const fill = (m) => m.replace(/\[nome do negócio\]/gi, F.negocio || '[nome do negócio]').replace(/\[link da prévia\]/gi, F.link || '[link da prévia]').replace(/\[nome\]/gi, F.nome || '[nome]');
  const waNum = () => { const d = F.wa.replace(/\D/g, ''); return d.length >= 10 ? (d.startsWith('55') ? d : '55' + d) : ''; };
  async function api(method, body) {
    const r = await fetch('/api/notas/mensagens', { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 401) { location.href = '/entrar?next=/mensagens'; throw new Error('login'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Algo deu errado.');
    return j;
  }
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => api('PUT', { data: list }).then(() => toast('Salvo')).catch((e) => toast(e.message)), 400); };

  function card(it, i) {
    const text = fill(it.m);
    const body = h('p', { class: 'm-text' });
    // destaca o que ainda falta preencher
    text.split(/(\[[^\]]+\])/).forEach((part) => body.append(/^\[[^\]]+\]$/.test(part) ? h('mark', null, part) : part));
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
      h('button', { class: 'b main', onclick: async () => { const tx = fill(it.m); try { await navigator.clipboard.writeText(tx); } catch (_) { const ta = h('textarea'); ta.value = tx; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); } toast('Copiado! Cole no WhatsApp ou no Instagram.'); } }, 'Copiar'),
      h('a', { class: 'b wa', href: 'https://wa.me/' + wa + '?text=' + encodeURIComponent(fill(it.m)), target: '_blank', rel: 'noopener' }, wa ? 'Enviar para ela no WhatsApp' : 'Encaminhar no WhatsApp'),
      h('button', { class: 'b', onclick: () => { list.forEach((x) => delete x._edit); it._edit = true; render(); } }, 'Editar')));
    return c;
  }

  function render() {
    const inp = (k, label, ph, mode) => { const x = h('input', { type: 'text', value: F[k], placeholder: ph, inputmode: mode || null, 'aria-label': label }); x.addEventListener('input', () => { F[k] = x.value; try { sessionStorage.setItem('msgF', JSON.stringify(F)); } catch (_) {} paint(); }); return h('label', null, label, x); };
    const cards = h('div', { class: 'm-list' });
    const paint = () => cards.replaceChildren(...list.map(card));
    app.replaceChildren(
      h('header', { class: 'm-top' }, h('div', null, h('h1', null, 'Mensagens prontas'), h('p', null, 'Preencha os dados da pessoa e as mensagens já saem personalizadas. Toque em Copiar ou mande direto no WhatsApp.')), h('a', { class: 'b', href: '/painel#previas' }, 'Abrir Prévias')),
      h('section', { class: 'm-fill' }, inp('nome', 'Nome da pessoa', 'Ex.: Bia'), inp('negocio', 'Nome do negócio', 'Ex.: Studio Bia'), inp('link', 'Link da prévia', 'ssite.com.br/previa/…', 'url'), inp('wa', 'WhatsApp dela (opcional)', '(67) 99999-9999', 'tel'),
        h('button', { class: 'b', onclick: () => { Object.keys(F).forEach((k) => (F[k] = '')); try { sessionStorage.removeItem('msgF'); } catch (_) {} render(); } }, 'Limpar')),
      cards,
      h('div', { class: 'm-foot' }, h('button', { class: 'b main', onclick: () => { list.forEach((x) => delete x._edit); list.push({ t: 'Nova mensagem', q: '', m: '', _edit: true }); render(); window.scrollTo(0, document.body.scrollHeight); } }, '+ Nova mensagem'),
        h('button', { class: 'b', onclick: () => { if (!confirm('Voltar para as mensagens originais? As suas mudanças somem.')) return; list = JSON.parse(JSON.stringify(DEFAULT)); save(); render(); } }, 'Restaurar as originais')),
      h('section', { class: 'm-tips' }, h('h2', null, 'Dicas'), h('ul', null, TIPS.map((t) => h('li', null, t)))));
    paint();
  }

  api('GET').then((j) => { list = Array.isArray(j.data) && j.data.length ? j.data : JSON.parse(JSON.stringify(DEFAULT)); render(); }).catch((e) => { if (e.message !== 'login') app.replaceChildren(h('p', { class: 'm-err' }, e.message)); });
})();
