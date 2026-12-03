// Páginas do próprio SaaS: site de vendas, cadastro, login e o "casco" do painel/admin.
import { e } from './render.js';

const money = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const shell = (title, bodyHtml, { scripts = '', desc = '', headExtra = '', viewport = '' } = {}) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="${viewport || 'width=device-width, initial-scale=1, viewport-fit=cover'}">
<title>${e(title)}</title>
${desc ? `<meta name="description" content="${e(desc)}">` : ''}
<meta name="theme-color" content="#ECECEC">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/static/app.css">
<link rel="icon" href="/favicon.ico?v=3">
${headExtra}
</head>
<body>
${bodyHtml}
${scripts}
</body>
</html>`;

const logo = (brand) => `<a href="/" class="brand"><span class="brand-dot" aria-hidden="true">${e(brand.slice(0, 1).toUpperCase())}</span>${e(brand)}</a>`;
const I = {
  check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"></path></svg>',
  cal: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M3 10h18M8 3v4M16 3v4"></path></svg>',
  edit: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"></path><path d="M14 6l4 4"></path></svg>',
  chart: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"></path></svg>',
  phone: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"></rect><path d="M11 18h2"></path></svg>',
  chat: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z"></path></svg>',
  link: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"></path><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"></path></svg>',
};

const PHONE_CTA = { glamour: 'Agendar horário', tatico: 'Entrar no grupo', atelie: 'Chamar no WhatsApp', vendas: 'Quero agora', vendas2: 'Garantir minha vaga' };
const QR_SSITE = {"n":25,"d":"M0 0h1v1h-1zM1 0h1v1h-1zM2 0h1v1h-1zM3 0h1v1h-1zM4 0h1v1h-1zM5 0h1v1h-1zM6 0h1v1h-1zM9 0h1v1h-1zM13 0h1v1h-1zM18 0h1v1h-1zM19 0h1v1h-1zM20 0h1v1h-1zM21 0h1v1h-1zM22 0h1v1h-1zM23 0h1v1h-1zM24 0h1v1h-1zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM9 1h1v1h-1zM11 1h1v1h-1zM12 1h1v1h-1zM13 1h1v1h-1zM14 1h1v1h-1zM15 1h1v1h-1zM16 1h1v1h-1zM18 1h1v1h-1zM24 1h1v1h-1zM0 2h1v1h-1zM2 2h1v1h-1zM3 2h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM9 2h1v1h-1zM10 2h1v1h-1zM11 2h1v1h-1zM15 2h1v1h-1zM16 2h1v1h-1zM18 2h1v1h-1zM20 2h1v1h-1zM21 2h1v1h-1zM22 2h1v1h-1zM24 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM8 3h1v1h-1zM9 3h1v1h-1zM11 3h1v1h-1zM13 3h1v1h-1zM14 3h1v1h-1zM18 3h1v1h-1zM20 3h1v1h-1zM21 3h1v1h-1zM22 3h1v1h-1zM24 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM6 4h1v1h-1zM10 4h1v1h-1zM12 4h1v1h-1zM16 4h1v1h-1zM18 4h1v1h-1zM20 4h1v1h-1zM21 4h1v1h-1zM22 4h1v1h-1zM24 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h1v1h-1zM10 5h1v1h-1zM13 5h1v1h-1zM15 5h1v1h-1zM16 5h1v1h-1zM18 5h1v1h-1zM24 5h1v1h-1zM0 6h1v1h-1zM1 6h1v1h-1zM2 6h1v1h-1zM3 6h1v1h-1zM4 6h1v1h-1zM5 6h1v1h-1zM6 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM19 6h1v1h-1zM20 6h1v1h-1zM21 6h1v1h-1zM22 6h1v1h-1zM23 6h1v1h-1zM24 6h1v1h-1zM12 7h1v1h-1zM16 7h1v1h-1zM0 8h1v1h-1zM1 8h1v1h-1zM2 8h1v1h-1zM3 8h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM9 8h1v1h-1zM10 8h1v1h-1zM12 8h1v1h-1zM13 8h1v1h-1zM14 8h1v1h-1zM17 8h1v1h-1zM19 8h1v1h-1zM21 8h1v1h-1zM23 8h1v1h-1zM0 9h1v1h-1zM1 9h1v1h-1zM2 9h1v1h-1zM3 9h1v1h-1zM4 9h1v1h-1zM7 9h1v1h-1zM8 9h1v1h-1zM9 9h1v1h-1zM14 9h1v1h-1zM16 9h1v1h-1zM17 9h1v1h-1zM19 9h1v1h-1zM23 9h1v1h-1zM1 10h1v1h-1zM2 10h1v1h-1zM3 10h1v1h-1zM4 10h1v1h-1zM6 10h1v1h-1zM9 10h1v1h-1zM11 10h1v1h-1zM12 10h1v1h-1zM13 10h1v1h-1zM15 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM19 10h1v1h-1zM20 10h1v1h-1zM21 10h1v1h-1zM23 10h1v1h-1zM24 10h1v1h-1zM0 11h1v1h-1zM1 11h1v1h-1zM7 11h1v1h-1zM9 11h1v1h-1zM10 11h1v1h-1zM11 11h1v1h-1zM17 11h1v1h-1zM24 11h1v1h-1zM1 12h1v1h-1zM4 12h1v1h-1zM5 12h1v1h-1zM6 12h1v1h-1zM8 12h1v1h-1zM9 12h1v1h-1zM11 12h1v1h-1zM15 12h1v1h-1zM17 12h1v1h-1zM18 12h1v1h-1zM19 12h1v1h-1zM20 12h1v1h-1zM22 12h1v1h-1zM23 12h1v1h-1zM24 12h1v1h-1zM0 13h1v1h-1zM1 13h1v1h-1zM2 13h1v1h-1zM7 13h1v1h-1zM9 13h1v1h-1zM10 13h1v1h-1zM12 13h1v1h-1zM13 13h1v1h-1zM16 13h1v1h-1zM19 13h1v1h-1zM21 13h1v1h-1zM23 13h1v1h-1zM0 14h1v1h-1zM3 14h1v1h-1zM6 14h1v1h-1zM7 14h1v1h-1zM8 14h1v1h-1zM9 14h1v1h-1zM10 14h1v1h-1zM13 14h1v1h-1zM14 14h1v1h-1zM15 14h1v1h-1zM19 14h1v1h-1zM20 14h1v1h-1zM21 14h1v1h-1zM23 14h1v1h-1zM24 14h1v1h-1zM0 15h1v1h-1zM2 15h1v1h-1zM3 15h1v1h-1zM5 15h1v1h-1zM10 15h1v1h-1zM12 15h1v1h-1zM13 15h1v1h-1zM16 15h1v1h-1zM17 15h1v1h-1zM18 15h1v1h-1zM19 15h1v1h-1zM20 15h1v1h-1zM24 15h1v1h-1zM0 16h1v1h-1zM2 16h1v1h-1zM3 16h1v1h-1zM6 16h1v1h-1zM10 16h1v1h-1zM12 16h1v1h-1zM14 16h1v1h-1zM16 16h1v1h-1zM17 16h1v1h-1zM18 16h1v1h-1zM19 16h1v1h-1zM20 16h1v1h-1zM22 16h1v1h-1zM8 17h1v1h-1zM15 17h1v1h-1zM16 17h1v1h-1zM20 17h1v1h-1zM21 17h1v1h-1zM0 18h1v1h-1zM1 18h1v1h-1zM2 18h1v1h-1zM3 18h1v1h-1zM4 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM8 18h1v1h-1zM9 18h1v1h-1zM11 18h1v1h-1zM12 18h1v1h-1zM16 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM22 18h1v1h-1zM23 18h1v1h-1zM24 18h1v1h-1zM0 19h1v1h-1zM6 19h1v1h-1zM11 19h1v1h-1zM14 19h1v1h-1zM15 19h1v1h-1zM16 19h1v1h-1zM20 19h1v1h-1zM21 19h1v1h-1zM24 19h1v1h-1zM0 20h1v1h-1zM2 20h1v1h-1zM3 20h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM8 20h1v1h-1zM11 20h1v1h-1zM15 20h1v1h-1zM16 20h1v1h-1zM17 20h1v1h-1zM18 20h1v1h-1zM19 20h1v1h-1zM20 20h1v1h-1zM22 20h1v1h-1zM23 20h1v1h-1zM24 20h1v1h-1zM0 21h1v1h-1zM2 21h1v1h-1zM3 21h1v1h-1zM4 21h1v1h-1zM6 21h1v1h-1zM8 21h1v1h-1zM9 21h1v1h-1zM12 21h1v1h-1zM13 21h1v1h-1zM14 21h1v1h-1zM17 21h1v1h-1zM18 21h1v1h-1zM20 21h1v1h-1zM21 21h1v1h-1zM22 21h1v1h-1zM23 21h1v1h-1zM24 21h1v1h-1zM0 22h1v1h-1zM2 22h1v1h-1zM3 22h1v1h-1zM4 22h1v1h-1zM6 22h1v1h-1zM8 22h1v1h-1zM9 22h1v1h-1zM10 22h1v1h-1zM13 22h1v1h-1zM14 22h1v1h-1zM17 22h1v1h-1zM21 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h1v1h-1zM9 23h1v1h-1zM12 23h1v1h-1zM13 23h1v1h-1zM15 23h1v1h-1zM16 23h1v1h-1zM17 23h1v1h-1zM18 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM21 23h1v1h-1zM24 23h1v1h-1zM0 24h1v1h-1zM1 24h1v1h-1zM2 24h1v1h-1zM3 24h1v1h-1zM4 24h1v1h-1zM5 24h1v1h-1zM6 24h1v1h-1zM8 24h1v1h-1zM9 24h1v1h-1zM12 24h1v1h-1zM14 24h1v1h-1zM18 24h1v1h-1zM19 24h1v1h-1zM20 24h1v1h-1zM21 24h1v1h-1zM22 24h1v1h-1zM23 24h1v1h-1zM24 24h1v1h-1z"};
const LI = {
  bell: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
  globe: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  lock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  wa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 .9c.3.1.5.2.5.3.1.1.1.7-.1 1.3z"/></svg>',
  card: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/></svg>',
  sync: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3"/><path d="M4 4v4h4M20 20v-4h-4"/></svg>',
  target: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
  gift: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8S10 3 7.5 4.5 9 8 12 8zm0 0s2-5 4.5-3.5S15 8 12 8z"/></svg>',
  zap: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
  ig: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  qr: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/></svg>',
};

export function landingPage({ brand, trialDays, demos = [], templates = [], support = '', root = '' }) {
  const year = new Date().getFullYear();
  const tplName = (id) => (id === 'mural' ? 'Mural de casamento' : (templates.find((t) => t.id === id) || {}).name || 'Página');
  const demoOf = (id) => demos.find((d) => d.tpl === id);
  const host = (u) => String(u || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const pill = (t) => `<p class="lp-pill"><span aria-hidden="true"></span>${e(t)}</p>`;
  const wa = support ? (msg) => `https://wa.me/${e(support)}?text=${encodeURIComponent(msg)}` : null;
  const thumb = (id) => (templates.find((t) => t.id === id) || {}).thumb || '';
  const segs = ['Cílios', 'Unhas', 'Cabelo', 'Sobrancelha', 'Barbearia', 'Estética', 'Maquiagem', 'Tatuagem', 'Lojas', 'Cursos online', 'Mentorias', 'Infoprodutos', 'Casamentos', 'Eventos'];
  const faqs = [
    ['Preciso saber mexer com site?', 'Não. Você escolhe um modelo e troca as fotos e os textos em formulários simples, vendo a página mudar ao vivo. Se você usa Instagram, você consegue.'],
    ['Quanto tempo leva para ficar pronta?', 'O cadastro leva uns 2 minutos e a página já nasce pronta, com textos de exemplo. Depois é só colocar as suas fotos e os seus serviços.'],
    ['Como os clientes agendam?', 'Tocam em "Agendar", escolhem o serviço, o dia e um dos horários livres. O pedido chega no seu painel e no seu WhatsApp, com a mensagem pronta.'],
    ['Posso trocar de modelo depois?', 'Pode. Seus textos, fotos e serviços continuam lá; muda só o visual.'],
    ['Posso ter mais de uma página?', 'Sim. No plano Completo você tem até 3 páginas com um único login, e troca de uma para outra com um toque.'],
    ['Funciona para vender curso ou produto?', 'Sim. Os modelos de Vendas têm oferta com vagas, depoimentos, garantia, perguntas e o botão que leva direto para o pagamento (Cakto, Hotmart, Kiwify e outros).'],
    ['Meus dados e os dos meus clientes ficam seguros?', 'Sim. Suas fotos, vídeos, textos e os dados dos seus clientes são só seus. Não vendemos nem compartilhamos com ninguém.'],
  ];

  // ---------- faixa de celulares com os modelos ----------
  const phones = (copy) => templates.map((t) => `<div class="lp-ph-item"${copy ? ' aria-hidden="true"' : ''}><div class="lp-ph2"><span class="lp-ph2-notch" aria-hidden="true"></span><span class="lp-scr" style="background:${e((t.theme || {}).bg || '#0c0c0c')}"><img src="${e(t.thumb)}" alt="${copy ? '' : 'Modelo ' + e(t.name) + ' no celular'}" loading="lazy" draggable="false"><span class="lp-scr-cta" style="background:${e((t.theme || {}).accent || '#CDF56A')}" aria-hidden="true">${e(PHONE_CTA[t.id] || 'Agendar pelo WhatsApp')}</span><span class="lp-scr-home" aria-hidden="true"></span></span></div></div>`).join('')
    + `<div class="lp-ph-item" aria-hidden="true"><div class="lp-ph2"><span class="lp-ph2-notch"></span><span class="lp-scr"><span class="lp-mural-thumb"><span class="lp-mt-ring">C</span><small>Mural do casamento</small><b>Clarice</b><span class="lp-mt-msg">“Felicidades ao casal!” <i>— Tia Helena</i></span><span class="lp-mt-form"><i></i><i></i><em>Enviar mensagem</em></span></span><span class="lp-scr-home" aria-hidden="true" style="background:#2b2420"></span></span></div></div>`;

  // ---------- topo: notebook + celular ao vivo, com cartões flutuando ----------
  const d0 = demos[0];
  const hero = demos.length ? `
<div class="lp-stage" id="vitrine" aria-roledescription="carrossel" aria-label="Páginas reais feitas no ${e(brand)}">
<div class="lp-glow" aria-hidden="true"></div>
<div class="lp-laptop"><div class="lp-lap-screen"><span class="lp-cam" aria-hidden="true"></span><div class="lp-vp" data-w="1366"></div></div><div class="lp-lap-base" aria-hidden="true"></div></div>
<div class="lp-phone"><div class="lp-ph-screen"><span class="lp-notch" aria-hidden="true"></span><div class="lp-vp" data-w="390"></div></div></div>
<div class="lp-fl lp-fl-url" aria-hidden="true">${LI.lock}<span class="lp-fl-host">${e(host(d0.url))}</span></div>
<div class="lp-fl lp-fl-notif" aria-hidden="true"><span class="lp-fl-wa">${LI.wa}</span><span><small>${e(brand)} · agora</small><b>Novo agendamento</b><span>Juliana M. · Volume Russo</span><small>sex, 12 · 14:00</small></span></div>
<div class="lp-fl lp-fl-stats" aria-hidden="true"><small>Hoje <em>exemplo</em></small><div class="lp-fl-nums"><span><i>Visitas</i><b>128</b></span><span><i>WhatsApp</i><b>34</b></span></div><div class="lp-fl-bars">${[30, 42, 36, 55, 48, 62, 58, 74, 66, 88, 80, 96].map((v) => `<i style="height:${v}%"></i>`).join('')}</div></div>
<a class="lp-live" href="${e(d0.url)}" target="_blank" rel="noopener"><span class="lp-dot-live" aria-hidden="true"></span><span class="lp-live-name">${e(d0.name)}</span><span class="lp-live-tpl">${e(tplName(d0.tpl))}</span>${arrow}</a>
</div>
<div class="lp-chips" role="tablist" aria-label="Escolha uma página de exemplo">${demos.map((d, i) => `<button type="button" role="tab" class="lp-chip${i ? '' : ' on'}" data-i="${i}" aria-selected="${i ? 'false' : 'true'}"><b>${e(d.name)}</b><small>${e(tplName(d.tpl))}</small><span class="lp-bar" aria-hidden="true"></span></button>`).join('')}</div>` : '';

  // ---------- 3 passos, cada um com um desenho ----------
  const step1 = `<div class="lp-ill lp-ill-1" aria-hidden="true">${['glamour', 'tatico', 'atelie'].map((id, i) => `<span class="lp-mini-tpl${i === 1 ? ' on' : ''}">${thumb(id) ? `<img src="${e(thumb(id))}" alt="" loading="lazy">` : ''}${i === 1 ? `<em>${I.check}</em>` : ''}</span>`).join('')}</div>`;
  const step2 = `<div class="lp-ill lp-ill-2" aria-hidden="true"><div class="lp-form"><small>Serviço</small><span class="lp-in on">Volume Russo<i></i></span><small>Preço</small><span class="lp-in">R$ 140</span><small>Fotos</small><span class="lp-th"><i></i><i></i><i></i></span></div><span class="lp-arr">${arrow}</span><div class="lp-tiny"><em>ao vivo</em><span class="lp-tiny-img"></span><b>Volume Russo</b><span class="lp-tiny-row"><i></i><b>R$ 140</b></span><span class="lp-tiny-btn"></span></div></div>`;
  const step3 = `<div class="lp-ill lp-ill-3" aria-hidden="true"><span class="lp-orbit"></span><span class="lp-hub">S</span><span class="lp-sat s1">${LI.wa}</span><span class="lp-sat s2">${LI.ig}</span><span class="lp-sat s3">${LI.qr}</span><span class="lp-got">Pedido recebido ${I.check}<small>Corte + barba · 16:30</small></span></div>`;

  // ---------- recursos (cada um com um desenho) ----------
  const days = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'], hours = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00'];
  const busy = { '0-1': 1, '1-0': 1, '2-3': 1, '3-1': 1, '4-0': 1, '1-4': 1, '4-5': 1, '0-4': 1, '3-4': 1 };
  const agenda = `<div class="lp-cal" aria-hidden="true"><div class="lp-cal-h"><b>Volume Russo (2h)</b><span><i class="k-busy"></i>ocupado <i class="k-pick"></i>escolhido</span></div><div class="lp-cal-g"><span></span>${days.map((d) => `<span class="lp-cal-d">${d}</span>`).join('')}${hours.map((h, r) => `<span class="lp-cal-t">${h}</span>${days.map((_, c) => {
    if (r === 2) return '<span class="c lunch">almoço</span>';
    if (c === 5 && r === 5) return '<span class="c hol">feriado</span>';
    if (c === 4 && r === 3) return `<span class="c pick">${I.check}</span>`;
    return busy[`${c}-${r}`] ? '<span class="c busy"></span>' : '<span class="c"></span>';
  }).join('')}`).join('')}</div></div>`;
  const notif = `<div class="lp-ring" aria-hidden="true"><div class="lp-ncard"><span class="lp-ni">${LI.bell}</span><div><b>Novo agendamento!</b><span>Camila R. · Design de sobrancelha</span><small>hoje às 16:30</small></div><em>agora</em><p><span>${LI.wa} também no WhatsApp</span><span class="lp-snd"><i></i><i></i><i></i><i></i><i></i></span></p></div></div>`;
  const editor = `<div class="lp-ed" aria-hidden="true"><div class="lp-form"><small>Preço</small><span class="lp-in on">R$ 140<i></i></span><small>Descrição</small><span class="lp-in lines"><i></i><i></i></span><small>Foto de capa</small><span class="lp-th"><i></i><i class="add">+</i></span></div><div class="lp-tiny"><em>ao vivo</em><span class="lp-tiny-img"></span><b>Studio</b><span class="lp-tiny-row"><i></i><b>R$ 140</b></span><span class="lp-tiny-btn"></span></div></div>`;
  const chart = `<div class="lp-chart" aria-hidden="true"><div class="lp-chart-box"><div class="lp-chart-h"><b>Agendamentos por dia</b><em>exemplo</em></div><div class="lp-bars">${[22, 30, 26, 38, 34, 46, 42, 55, 50, 64, 60, 72, 68, 92].map((v, i, a) => `<i style="height:${v}%"${i === a.length - 1 ? ' class="last"' : ''}></i>`).join('')}</div></div><div class="lp-tiles"><span><small>Visitas</small><b>1.284</b></span><span><small>Cliques WhatsApp</small><b>312</b></span><span><small>Mais procurado</small><b class="sm">Volume Russo</b></span></div></div>`;
  const appIcons = `<div class="lp-home" aria-hidden="true"><span class="lp-add">+ Adicionar à tela inicial</span><div class="lp-home-ph"><div class="lp-apps">${['#3f3f46', '#52525b', '#27272a', '#71717a', '#3f3f46', '#27272a', 'S', '#52525b', '#71717a', '#3f3f46', '#27272a', '#52525b'].map((c) => (c === 'S' ? '<span class="lp-app me">S<i>3</i></span>' : `<span class="lp-app" style="background:${c}"></span>`)).join('')}</div><small>${e(brand)}</small></div></div>`;
  const address = `<div class="lp-addr" aria-hidden="true"><div class="lp-browser"><span class="lp-dots"><i></i><i></i><i></i></span><span class="lp-bar-url">${LI.lock}<b>seunegocio</b>.${e(root || brand + '.com.br')}<i class="lp-caret"></i></span><span class="lp-tags"><em>Bio do Instagram</em><em>WhatsApp</em><em>QR Code no balcão</em></span></div><div class="lp-qr"><svg viewBox="-2 -2 ${QR_SSITE.n + 4} ${QR_SSITE.n + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${QR_SSITE.n + 4}" height="${QR_SSITE.n + 4}" fill="#fff"/><path d="${QR_SSITE.d}" fill="#111"/></svg><small>QR Code pronto</small></div></div>`;
  const feats = [
    ['wide', agenda, I.cal, 'Agenda que não deixa marcar em cima', 'Cada serviço com sua duração, horário de almoço e feriados. O cliente só vê os horários que estão livres de verdade.'],
    ['', notif, LI.bell, 'Aviso na hora, com som', 'Chegou agendamento? Você recebe no WhatsApp e no app do painel, com aviso grande que não deixa passar.'],
    ['', editor, I.edit, 'Você mesma edita, pelo celular', 'Troque fotos, vídeos, preços e textos vendo a prévia ao vivo. Sem esperar ninguém.'],
    ['wide', chart, I.chart, 'Números que mostram o resultado', 'Visitas, cliques no WhatsApp, serviços mais procurados e agendamentos por dia, mês a mês.'],
    ['', appIcons, I.phone, 'App do painel no celular', 'Instale na tela inicial e acompanhe tudo como um aplicativo, no celular ou no computador.'],
    ['wide', address, LI.globe, 'Seu nome no endereço', `seunegocio.${root || brand + '.com.br'}, pronto para a bio do Instagram, o WhatsApp e o QR Code.`],
  ];

  // ---------- painel (desenho) ----------
  const dash = `<div class="lp-dash" aria-hidden="true">
<div class="lp-dash-top"><span class="lp-dlogo">S</span><span class="lp-dpage"><i>SV</i>Studio Vitoria <small>▾</small></span><span class="lp-dsync">● sincronizado</span></div>
<div class="lp-dash-g">
<div class="lp-dstat"><small>Visitas</small><b>1.284</b><em>+12%</em></div><div class="lp-dstat"><small>Cliques WhatsApp</small><b>312</b><em>+8%</em></div>
<div class="lp-dchart"><small>Agendamentos · abril</small><div class="lp-bars">${[20, 28, 24, 36, 30, 44, 40, 52, 48, 62, 58, 70, 66, 84].map((v, i, a) => `<i style="height:${v}%"${i === a.length - 1 ? ' class="last"' : ''}></i>`).join('')}</div></div>
<div class="lp-dtoday"><small>Hoje</small>${[['JM', 'Juliana M.', 'Volume Russo', '14:00', 'confirmado'], ['CR', 'Camila R.', 'Design de sobrancelha', '16:30', 'novo'], ['BS', 'Beatriz S.', 'Fio a fio', '18:00', 'confirmado']].map(([a, n, s, t, st]) => `<div class="lp-drow"><i>${a}</i><span><b>${n}</b><small>${s}</small></span><span class="lp-dt"><b>${t}</b><small class="${st === 'novo' ? 'new' : ''}">${st}</small></span></div>`).join('')}</div>
</div>
<div class="lp-dnotif"><span class="lp-ni">${LI.bell}</span><span><b>Novo agendamento!</b><small>Camila R. · Design de sobrancelha · hoje às 16:30</small></span><span class="lp-dbtns"><em>${I.check} Confirmar</em><i>${LI.wa}</i></span></div>
<div class="lp-dwa">${LI.wa}<span><b>${e(brand)}:</b> Novo agendamento · Camila R. · Design de sobrancelha · hoje, 16:30.<small>16:02 ✓✓</small></span></div>
<p class="lp-ex">Exemplo ilustrativo</p>
</div>`;

  // ---------- vendas ----------
  const v2 = thumb('vendas2');
  const salesPhone = `<div class="lp-sphone" aria-hidden="true"><div class="lp-ph2"><span class="lp-ph2-notch"></span><span class="lp-scr" style="background:#080a09">${v2 ? `<img src="${e(v2)}" alt="" loading="lazy">` : ''}<span class="lp-scr-cta" style="background:#48d576">Garantir minha vaga</span><span class="lp-scr-home"></span></span></div>
<span class="lp-fl lp-fl-pixel"><b>● Pixel ativo</b><small>Evento: Purchase</small></span>
<span class="lp-fl lp-fl-utm"><small>Origem da venda</small><code>utm_source=instagram</code><code>utm_campaign=lote1</code></span>
<span class="lp-fl lp-fl-sold">${I.check} Venda aprovada</span></div>`;
  const salesRows = [
    [LI.card, 'Botão direto para o pagamento', 'Seu cliente toca e cai no checkout. Funciona com Cakto, Hotmart, Kiwify e qualquer link de pagamento.', ['Cakto', 'Hotmart', 'Kiwify', 'Eduzz', 'Pix']],
    [LI.sync, 'Oferta que se atualiza sozinha', 'Vagas, preço e condição mudam em um lugar e o texto da página inteira acompanha. Nada de esquecer um número antigo.', []],
    [LI.target, 'Pixel da Meta e UTMs até a compra', 'Os códigos de anúncio seguem o cliente até o pagamento. Você sabe qual campanha vendeu.', ['Pixel Meta', 'utm_source', 'utm_campaign']],
  ];

  return shell(`${brand} · Sua página profissional para vender e agendar`, `
<header class="topbar"><div class="wrap topbar-in">${logo(brand)}
<nav class="topnav"><a href="#como" class="hide-sm">Como funciona</a><a href="#modelos" class="hide-sm">Modelos</a><a href="#recursos" class="hide-sm">Recursos</a><a href="#planos" class="hide-sm">Planos</a><a href="#duvidas" class="hide-sm">Dúvidas</a><a href="/entrar" class="btn btn-line btn-sm">Entrar</a><a href="/cadastro" class="btn btn-main btn-sm hide-xs">Começar grátis</a></nav></div></header>
<main>
<section class="wrap lp-hero">
<div class="lp-copy">
${pill('Páginas profissionais para quem atende e vende')}
<h1>Sua página pronta para <span class="hl">vender, agendar</span> e encantar.</h1>
<p class="lead">Escolha um modelo, troque fotos e textos pelo celular e coloque o link na bio. Seu cliente vê seus trabalhos, escolhe um horário livre e já chega decidido.</p>
<div class="row"><a href="/cadastro" class="btn btn-main btn-lg">Criar minha página grátis ${arrow}</a><a href="#modelos" class="btn btn-line btn-lg">Ver modelos</a></div>
<ul class="lp-trust"><li><span class="lp-ti">${LI.gift}</span>${trialDays} dias grátis</li><li><span class="lp-ti">${LI.card}</span>Sem cartão de crédito</li><li><span class="lp-ti">${LI.zap}</span>Pronta em minutos</li></ul>
<p class="lp-for-who">Feito para <b>cílios, unhas, barbearia, estética</b>, cursos online e muito mais.</p>
</div>
<div class="lp-show">${hero}</div>
</section>

<div class="lp-marquee" aria-label="Para quem é"><div class="lp-mq-track">${[...segs, ...segs].map((x, i) => `<span${i >= segs.length ? ' aria-hidden="true"' : ''}>${e(x)}</span>`).join('')}</div></div>

<section id="como" class="wrap sec lp-steps">
<div class="lp-head">${pill('Simples de verdade')}<h2 class="h2">No ar em <span class="hl">3 passos</span></h2><p class="muted">Sem designer, sem programador, sem esperar ninguém. Você mesma coloca sua página no ar, pelo celular, hoje.</p></div>
<ol class="lp-steps-list">
<li class="rv"><span class="lp-n">1</span>${step1}<h3>Escolha o modelo</h3><p class="muted">Cada um feito para um tipo de negócio, já com textos de exemplo. É só escolher o que combina com você.</p></li>
<li class="rv"><span class="lp-n">2</span>${step2}<h3>Deixe com a sua cara</h3><p class="muted">Suas fotos, vídeos, serviços, preços e horários, pelo celular, vendo a prévia ao vivo.</p></li>
<li class="rv"><span class="lp-n">3</span>${step3}<h3>Compartilhe e receba</h3><p class="muted">Link na bio, no WhatsApp e no QR Code. Os pedidos chegam no seu painel e no seu WhatsApp.</p></li>
</ol>
<div class="lp-center"><a href="/cadastro" class="btn btn-main btn-lg">Começar agora, é grátis ${arrow}</a></div>
</section>

<section id="modelos" class="sec lp-models"><div class="wrap">
<div class="lp-head">${pill('Modelos')}<h2 class="h2">Modelos para <span class="hl">cada negócio</span></h2><p class="muted">Todos com fotos em carrossel, vídeos, botão de WhatsApp e lindos no celular. Toque e arraste para olhar.</p></div>
</div>
<div class="lp-tpl-mq" role="region" aria-label="Modelos de página no celular (passa sozinho; toque e arraste para olhar)"><div class="lp-tpl-track">${phones(false)}${phones(true)}</div></div>
<div class="wrap lp-center"><ul class="lp-chipset">${['Fotos em carrossel', 'Vídeos', 'Botão de WhatsApp', 'Agendamento', 'Depoimentos', 'Lindo no celular'].map((x) => `<li>${I.check}${e(x)}</li>`).join('')}</ul><a href="/cadastro" class="btn btn-main btn-lg">Escolher meu modelo ${arrow}</a></div>
</section>

<section class="wrap sec">
<div class="lp-head">${pill('Por que uma página?')}<h2 class="h2">O direct não foi feito para <span class="hl">fechar agenda</span></h2><p class="muted">Instagram e WhatsApp são ótimos para mostrar e conversar. Mas é a sua página que organiza, vende e marca, sem você ficar presa no celular.</p></div>
<div class="lp-vs">
<div class="lp-vs-col lp-vs-bad rv"><div class="lp-vs-top"><span class="lp-vs-ic"><i>${LI.ig}</i><i class="g">${LI.wa}</i></span><span><small>Hoje</small><h3>Só com Instagram e WhatsApp</h3></span></div><ul>
<li>Cliente pergunta preço no direct e some</li><li>Seus melhores trabalhos se perdem no feed</li><li>Agenda no caderno, horário marcado em dobro</li><li>Você não sabe quantas pessoas viram e não chamaram</li></ul>
<div class="lp-dm" aria-hidden="true"><span class="me">oi, quanto é o volume russo?</span><span class="you">Oi linda! R$ 140 💕 quer agendar?</span><span class="me">vou ver e te falo</span><small>visto há 3 dias · sem resposta</small></div></div>
<div class="lp-vs-col lp-vs-good rv"><div class="lp-vs-top"><span class="lp-vs-s">S</span><span><small>Com o ${e(brand)}</small><h3>Sua página trabalhando por você</h3></span></div><ul>
<li>${I.check} Serviços e preços à vista, sem precisar perguntar</li><li>${I.check} Portfólio organizado em carrosséis e vídeos</li><li>${I.check} Cliente escolhe só entre horários livres</li><li>${I.check} Visitas e cliques medidos todo dia</li></ul>
<div class="lp-booked" aria-hidden="true"><div><small>Novo agendamento</small><em>confirmado</em></div><p><i>JM</i><span><b>Juliana M.</b><small>Volume Russo · sex, 12 às 14:00 · R$ 140</small></span></p><small class="lp-booked-n">chegou sem nenhuma mensagem trocada</small></div>
<a href="/cadastro" class="btn btn-lime btn-lg btn-block">Quero a minha página ${arrow}</a></div>
</div>
</section>

<section id="recursos" class="wrap sec">
<div class="lp-head">${pill('Recursos')}<h2 class="h2">Tudo o que você precisa, <span class="hl">num lugar só</span></h2><p class="muted">Agenda inteligente, avisos que não passam despercebidos, edição pelo celular e números que mostram o resultado.</p></div>
<div class="lp-bento">${feats.map(([w, ill, ic, t, d]) => `<article class="lp-bx ${w} rv"><div class="lp-bx-ill">${ill}</div><div class="lp-bx-txt"><h3><span class="lp-bx-ic">${ic}</span>${e(t)}</h3><p class="muted">${e(d)}</p></div></article>`).join('')}</div>
</section>

<section class="sec lp-dark-sec"><div class="wrap lp-dark">
<div class="lp-dark-copy">
<p class="lp-pill dark"><span aria-hidden="true"></span>Você acompanha tudo</p>
<h2 class="h2">Agendamento novo? <span class="hl">Você fica sabendo</span> na hora.</h2>
<p>O app do painel avisa com som e um alerta grande. O pedido também chega no seu WhatsApp, com nome, serviço, dia e horário.</p>
<ul class="lp-dark-list"><li><span>${I.phone}</span>Avisos no celular e no computador, com som</li><li><span>${I.chart}</span>Visitas e cliques no WhatsApp, mês a mês</li><li><span>${I.link}</span>Até 3 negócios num só login</li></ul>
<a href="/cadastro" class="btn btn-lime btn-lg">Testar o painel grátis ${arrow}</a>
</div>
${dash}
</div></section>

<section class="wrap sec">
<div class="lp-sales2">
${salesPhone}
<div class="lp-sales-copy">
${pill('Vende curso ou produto?')}
<h2 class="h2">Página de vendas que leva <span class="hl">direto ao pagamento</span></h2>
<p class="muted lp-lead2">Oferta, depoimentos, garantia e perguntas frequentes já no lugar. Você só preenche e começa a vender.</p>
<ul class="lp-srows">${salesRows.map(([ic, t, d, chips]) => `<li><span class="lp-srow-ic">${ic}</span><div><h3>${e(t)}</h3><p class="muted">${e(d)}</p>${chips.length ? `<p class="lp-codes">${chips.map((c) => `<code>${e(c)}</code>`).join('')}</p>` : ''}</div></li>`).join('')}</ul>
<div class="row">${demoOf('vendas2') ? `<button type="button" class="btn btn-line btn-lg" data-show="${e(demoOf('vendas2').slug)}">Ver exemplo</button>` : ''}<a href="/cadastro?modelo=vendas2" class="btn btn-main btn-lg">Criar minha página de vendas ${arrow}</a></div>
</div>
</div>
</section>

<section id="planos" class="wrap sec">
<div class="lp-head">${pill('Planos')}<h2 class="h2">Preço de um <span class="hl">atendimento por mês</span></h2><p class="muted">${trialDays} dias grátis em qualquer plano, sem cartão. Depois, menos do que você cobra por um serviço.</p></div>
<div class="plans lp-plans">
<div class="plan rv"><span class="plan-tag">Essencial</span><p class="muted" style="margin:0">Para quem tem um negócio.</p><p class="plan-price"><small>R$</small>39,90<small>/mês</small></p><p class="lp-plan-note">${trialDays} dias grátis para testar</p><ul class="incl">${['1 página, com qualquer modelo', 'Agendamentos ilimitados', 'Avisos no app e no WhatsApp', 'Painel com métricas', 'Endereço com o seu nome'].map((x) => `<li>${I.check} ${e(x)}</li>`).join('')}</ul><a href="/cadastro" class="btn btn-main btn-lg">Começar grátis ${arrow}</a></div>
<div class="plan hot rv"><span class="lp-badge">Mais escolhido</span><span class="plan-tag">Completo</span><p class="muted" style="margin:0">Para quem tem mais de um negócio.</p><p class="plan-price"><small>R$</small>59,90<small>/mês</small></p><p class="lp-plan-note">${trialDays} dias grátis para testar</p><ul class="incl">${['Até 3 páginas', 'Tudo do Essencial', 'Métricas de todas as páginas juntas', 'Troca de página com um toque'].map((x) => `<li>${I.check} ${e(x)}</li>`).join('')}</ul><a href="/cadastro" class="btn btn-lime btn-lg">Começar grátis ${arrow}</a></div>
</div>
<ul class="lp-plan-trust"><li>${LI.gift}${trialDays} dias grátis em qualquer plano</li><li>${LI.card}Sem cartão para testar</li><li>${LI.zap}Página pronta em minutos</li></ul>
</section>

<section id="duvidas" class="wrap sec lp-faq">
<div class="lp-faq-l">${pill('Dúvidas')}<h2 class="h2">Perguntas <span class="hl">frequentes</span></h2><p class="muted">Não achou o que procurava? Fale com a gente, respondemos rapidinho.</p>
${wa ? `<a class="lp-support" href="${wa('Olá! Tenho uma dúvida sobre o ' + brand + '.')}" target="_blank" rel="noopener"><span class="lp-sup-ic">${LI.wa}</span><span><b>Suporte no WhatsApp</b><small>Fale com a gente</small></span>${arrow}</a>` : ''}</div>
<div class="lp-faq-r faq">${faqs.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('\n')}</div>
</section>

<section class="wrap sec">
<div class="lp-final">
<div class="lp-final-ph" aria-hidden="true">${['glamour', 'atelie', 'tatico'].map((id) => thumb(id) ? `<span><img src="${e(thumb(id))}" alt="" loading="lazy"></span>` : '').join('')}</div>
<h2 class="h2">Seu próximo cliente está <span class="hl">a um link de distância.</span></h2>
<p>Crie sua página agora e teste por ${trialDays} dias, sem cartão.</p>
<div class="row" style="justify-content:center"><a href="/cadastro" class="btn btn-lime btn-lg">Criar minha página grátis ${arrow}</a>${demos.length ? '<a href="#vitrine" class="btn btn-ghost-w btn-lg">Ver páginas reais</a>' : ''}</div>
<ul class="lp-plan-trust light"><li>${LI.gift}${trialDays} dias grátis</li><li>${LI.card}Sem cartão</li><li>${LI.zap}Pronta em minutos</li></ul>
</div>
</section>
</main>
<div class="lp-sticky" aria-hidden="true"><a href="/cadastro" class="btn btn-main btn-block" tabindex="-1">Criar minha página grátis</a></div>
<footer class="foot lp-foot"><div class="wrap">
<div class="lp-foot-g">
<div class="lp-foot-brand">${logo(brand)}<p class="muted small">Páginas profissionais para quem atende e vende. Seus dados, fotos e vídeos são protegidos e pertencem a você. Não vendemos nem compartilhamos as informações dos nossos clientes.</p></div>
<div><b>Produto</b><a href="#como">Como funciona</a><a href="#modelos">Modelos</a><a href="#recursos">Recursos</a><a href="#planos">Planos</a></div>
<div><b>Conta</b><a href="/cadastro">Criar página grátis</a><a href="/entrar">Entrar no painel</a><a href="#duvidas">Perguntas frequentes</a></div>
${wa ? `<div><b>Atendimento</b><a href="${wa('Olá! Tenho uma dúvida sobre o ' + brand + '.')}" target="_blank" rel="noopener">Suporte no WhatsApp</a><a href="${wa('Olá! Quero o Mural de casamento para o meu evento.')}" target="_blank" rel="noopener">Mural para eventos</a></div>` : ''}
</div>
<div class="lp-foot-b"><span class="muted small">© ${year} ${e(brand)}. Todos os direitos reservados.</span><a href="/admin" class="master-link">Área master</a></div>
</div></footer>
<script>window.__DEMOS=${JSON.stringify(demos.map((d) => { const t = templates.find((x) => x.id === d.tpl) || {}; return { name: d.name, tpl: tplName(d.tpl), embed: d.embed, url: d.url, slug: d.slug, host: host(d.url), thumb: t.thumb || '', bg: (t.theme || {}).bg || '#111' }; })).replace(/</g, '\\u003c')}</script>
<script src="/static/landing.js?v=6" defer></script>`,
  { desc: 'Crie sua página profissional com agendamento, carrosséis de fotos, página de vendas e métricas. Escolha um modelo e comece grátis.', headExtra: '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap&text=Clarice"><link rel="stylesheet" href="/static/landing.css?v=13">' });
}

export function signupPage({ brand, segments, trialDays, root, templates = [] }) {
  const suffix = root ? `.${root}` : '';
  const year = new Date().getFullYear();
  return shell(`Criar conta · ${brand}`, `
<main class="auth">
<div class="auth-card">
${logo(brand)}
<div class="steps-head">
<p class="step-count" id="stepCount" aria-live="polite">Etapa 1 de 5</p>
<div class="step-bar" aria-hidden="true"><span id="stepBar" style="width:20%"></span></div>
</div>
<form id="signup" class="form" novalidate>

<fieldset class="step" data-step="1">
<legend><h1>Sobre o seu negócio</h1><p class="muted">${trialDays} dias grátis, com tudo liberado.</p></legend>
<label>Nome do negócio<input name="business_name" required maxlength="80" autocomplete="organization" placeholder="Ex.: Studio Vitória Lash"></label>
<label>Segmento<select name="segment">${segments.map((s) => `<option>${e(s)}</option>`).join('')}</select></label>
<label>Cidade <span class="opt">(opcional)</span><input name="city" maxlength="60" autocomplete="address-level2" placeholder="Ex.: Campo Grande · MS"></label>
</fieldset>

<fieldset class="step" data-step="2" hidden>
<legend><h1>Escolha o modelo</h1><p class="muted">Você pode trocar quando quiser, sem perder nada.</p></legend>
<div class="models">${templates.map((t, i) => `<label class="model"><input type="radio" name="template" value="${e(t.id)}"${i === 0 ? ' checked' : ''}><span class="model-card"><span class="model-img"><img src="${e(t.thumb)}" alt="" loading="lazy"></span><span class="model-txt"><b>${e(t.name)}</b><small>${e(t.desc)}</small></span><span class="model-ok" aria-hidden="true">${I.check}</span></span></label>`).join('')}</div>
<script>(function(){var m=new URLSearchParams(location.search).get('modelo');var r=m&&document.querySelector('input[name=template][value="'+m.replace(/[^a-z0-9]/g,'')+'"]');if(r)r.checked=true;})();</script>
</fieldset>

<fieldset class="step" data-step="3" hidden>
<legend><h1>O link da sua página</h1><p class="muted">É o endereço que você vai colocar na bio do Instagram.</p></legend>
<label>Link da sua página
<span class="slug-field"><input name="slug" required maxlength="30" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-lpignore="true" data-1p-ignore placeholder="seunegocio"><span class="slug-suffix">${e(suffix || ' (link)')}</span></span>
<small id="slugMsg" class="hint" aria-live="polite">Só letras, números e hífen.</small></label>
<div class="url-card"><span class="muted small">Sua página vai ficar assim:</span><b id="slugPreview" data-root="${e(root)}">${root ? 'seunegocio.' + e(root) : 'seunegocio'}</b></div>
</fieldset>

<fieldset class="step" data-step="4" hidden>
<legend><h1>Seus dados</h1><p class="muted">Para os agendamentos chegarem até você.</p></legend>
<label>Seu nome<input name="owner_name" required maxlength="80" autocomplete="name"></label>
<label>WhatsApp<input name="whatsapp" required inputmode="tel" autocomplete="tel" placeholder="(67) 99999-9999"></label>
<label>E-mail<input name="email" type="email" required autocomplete="email"></label>
</fieldset>

<fieldset class="step" data-step="5" hidden>
<legend><h1>Crie sua senha</h1><p class="muted">Para entrar no painel com seu telefone ou e-mail.</p></legend>
<label>Senha<input name="password" type="password" required minlength="4" maxlength="8" autocomplete="new-password" aria-describedby="pwHint">
<span class="pw-meter" aria-hidden="true"><span id="pwBar"></span></span>
<small class="hint" id="pwHint" aria-live="polite">De 4 a 8 caracteres.</small></label>
<label>Repita a senha<input name="password2" type="password" required minlength="4" maxlength="8" autocomplete="new-password"></label>
</fieldset>

<p class="err" role="alert"></p>
<div class="step-nav">
<button class="btn btn-line btn-lg" type="button" id="stepBack" hidden>Voltar</button>
<button class="btn btn-main btn-lg" type="submit" id="stepNext">Continuar</button>
</div>
<p class="muted center small">Já tem conta? <a href="/entrar">Entrar</a></p>
</form>
</div>
<p class="auth-foot">© ${year} ${e(brand)}. Todos os direitos reservados.</p>
</main>`, { scripts: '<script src="/static/auth.js" defer></script>' });
}

export function loginPage({ brand }) {
  return shell(`Entrar · ${brand}`, `
<main class="auth">
<div class="auth-card">
${logo(brand)}
<h1>Entrar</h1>
<form id="login" class="form" novalidate>
<label>Telefone, e-mail ou usuário<input name="login" required autocapitalize="off" autocomplete="username" placeholder="Ex.: (67) 99999-9999"></label>
<label>Senha<input name="password" type="password" required autocomplete="current-password"></label>
<p class="err" role="alert"></p>
<button class="btn btn-main btn-block btn-lg" type="submit">Entrar</button>
<p class="muted center small">Ainda não tem conta? <a href="/cadastro">Começar grátis</a></p>
</form>
</div>
<p class="auth-foot">© ${new Date().getFullYear()} ${e(brand)}. Todos os direitos reservados.</p>
</main>`, { scripts: '<script src="/static/auth.js" defer></script>' });
}

export function appShell({ brand, kind }) {
  const isAdmin = kind === 'admin';
  const pwa = isAdmin ? '' : `<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icons/icon-180.png?v=3"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="${e(brand)}"><meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="mobile-web-app-capable" content="yes">`;
  return shell(`${isAdmin ? 'Admin' : 'Painel'} · ${brand}`, `<div id="app" data-brand="${e(brand)}"><p class="loading">Carregando…</p></div>`,
    { viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover', headExtra: `${pwa}<link rel="stylesheet" href="/static/panel.css">`, scripts: `<script src="/static/${isAdmin ? 'admin' : 'panel'}.js" defer></script>` });
}
