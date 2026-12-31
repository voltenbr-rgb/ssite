// Modelo "mentoria": página da Mentoria do Afiliado (Erick Arruda).
// Visual da página 1 (preto, verde, Manrope/Inter) com as seções da página 2 (do "Alinhamento" ao rodapé).
// CSS/JS em /static/mentoria/. Os textos ficam no config (editáveis no painel); MENTORIA_DEFAULT é o conteúdo inicial.

const S = (inner, sw = '1.6') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
export const MENTORIA_ICONS = {
  video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  brilho: '<path d="M12 3v4"/><path d="M12 17v4"/><path d="M3 12h4"/><path d="M17 12h4"/><path d="m5.6 5.6 2.8 2.8"/><path d="m15.6 15.6 2.8 2.8"/><path d="m18.4 5.6-2.8 2.8"/><path d="m8.4 15.6-2.8 2.8"/>',
  mensagem: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8"/><path d="M8 13h5"/>',
  escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  ia: '<path d="m12 3 1.9 4.6 4.6 1.9-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/>',
  sinal: '<circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49"/><path d="M7.76 16.24a6 6 0 0 1 0-8.49"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M4.93 19.07a10 10 0 0 1 0-14.14"/>',
  presente: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
  grafico: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/>',
  pessoas: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  ideia: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  calendario: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M16 2.5v4"/><path d="M8 2.5v4"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/>',
  local: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  tela: '<rect x="2" y="3.5" width="20" height="13.5" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
  remarcar: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
  estrela: '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/>',
};
const WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.025-.52-.074-.149-.668-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>';
const CHECK = S('<path d="M20 6 9 17l-5-5"/>', '1.8');
const CHECK_C = S('<circle cx="12" cy="12" r="10"/><path d="m8.5 12.3 2.4 2.4 4.8-5"/>', '1.8');
const X_C = S('<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>', '1.8');
const IG = S('<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none"/>', '1.7');
const ARROW = S('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>', '2');
const TARGET = S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.75" fill="currentColor"/>');
const PLUS = S('<path d="M12 5v14"/><path d="M5 12h14"/>', '1.8');
const LOCK = S('<rect x="4.5" y="10.5" width="15" height="10.5" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>', '1.7');
const DASH = '<span class="tl-no" aria-label="não usado">—</span>';
const ALERT = S('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>', '1.6');
const INFO = S('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>', '1.7');
const UP = S('<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>', '2');
const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2322C55E'/%3E%3Ctext x='32' y='41' text-anchor='middle' font-family='Arial,sans-serif' font-weight='700' font-size='24' fill='%230A0A0A'%3EEA%3C/text%3E%3C/svg%3E";
const V = 19; // aumente a cada mudança em /static/mentoria/

export const MENTORIA_DEFAULT = {
  template: 'mentoria',
  brand: {
    name: 'Mentoria do Afiliado',
    tagline: 'com Erick Arruda',
    title: 'Mentoria do Afiliado – Erick Arruda',
    description: 'Aprenda o caminho para gerar renda extra como afiliado no Mercado Livre e na Shopee, começando do zero, com Erick Arruda.',
    ogImage: '/seed/mentoria/share.jpg',
    favicon: '/seed/mentoria/favicon.png',
    appleIcon: '/seed/mentoria/apple-icon.png',
  },
  wa: { number: '5567996062521', message: 'Oi Erick, quero saber mais sobre a Mentoria do Afiliado' },
  nav: { show: false, mark: 'EA', cta: 'Quero começar' },
  social: { instagram: 'https://www.instagram.com/erick_arruda_swd', handle: '@erick_arruda_swd' },
  hero: {
    badge: 'Turma piloto · vagas limitadas',
    title: 'Mentoria',
    highlight: 'do Afiliado',
    subtitle: 'Aprenda o caminho que eu percorri para gerar renda como afiliado no Mercado Livre e na Shopee — sem os erros que eu cometi.',
    author: 'Erick Arruda',
    authorRole: 'afiliado no Mercado Livre e na Shopee',
    ctaText: 'Quero começar',
    micro: 'Sem compromisso: tire suas dúvidas no WhatsApp antes de decidir.',
    checks: ['12 encontros ao vivo', '3 meses grátis do Vitrine App', 'Suporte por 30 dias'],
  },
  dash: {
    enabled: true,
    title: 'Painel do afiliado',
    badge: 'resultados reais',
    chip1: '',
    chip2: '🤖 Conteúdo criado com IA',
    prefix: 'R$',
    value: '1497',
    sub: 'de ganho estimado no Mercado Livre em 90 dias',
    stats: [],
    rows: [
      { label: 'Mercado Livre', value: 'comissões ativas', pct: '86', growing: false, check: true },
      { label: 'Shopee', value: 'em crescimento', pct: '52', growing: true },
    ],
    tickerOn: false,
    tickerLabel: 'ao vivo',
    ticker: ['🛒 Comissão registrada no Mercado Livre — R$ 12,40', '🛍️ Clique convertido na Shopee — R$ 6,80', '🔗 Novo clique rastreado no link do nicho', '📲 Conteúdo publicado no Instagram'],
    bars: ['24', '36', '32', '50', '66', '82'],
    barsLeft: 'evolução mês a mês',
    barsRight: 'constância > sorte',
  },
  proof: {
    enabled: true,
    badge: 'Print real · Últimos 90 dias',
    image: '/seed/mentoria/print-mercadolivre.jpg',
    full: '/seed/mentoria/print-mercadolivre-full.jpg',
    alt: 'Print do painel de métricas do Mercado Livre nos últimos 90 dias: 6.237 cliques, 72 compradores, 189 ordens estimadas, R$ 12.822,00 em vendas estimadas e R$ 1.497,79 de ganho estimado.',
    caption: '6.237 cliques, 72 compradores e R$ 1.497,79 de ganho estimado no Mercado Livre.',
  },
  marquee: { enabled: true, words: ['Mercado Livre', 'Shopee', 'Links rastreados', 'Escolha de nicho', 'Conteúdo com IA', 'Vitrine própria', 'Divulgação orgânica', '12 encontros ao vivo', 'Suporte no WhatsApp'] },
  quem: {
    photo: '/seed/mentoria/erick.jpg',
    badge: 'afiliado desde set/2026',
    eyebrow: '01 · Quem sou eu',
    title: 'Prazer, sou o Erick Arruda',
    paragraphs: [
      'Comecei em **setembro de 2026**, do absoluto zero. Em cerca de **3 meses**, aprendi na prática a vender com links de afiliado, criei páginas, vitrines e conteúdo com ajuda de IA — testando, errando e ajustando no caminho.',
      'Os resultados são reais: ==R$ 1.497,79 de ganho estimado no Mercado Livre em 90 dias== e a ==Shopee em crescimento==. Nada de números inflados — é o que um começo honesto e constante produz. Agora quero ensinar esse caminho para quem está começando.',
    ],
    chips: [
      { t: 'Set/2026', d: 'comecei do zero, sem experiência' },
      { t: '~3 meses', d: 'de aprendizado na prática' },
      { t: 'R$ 1.497,79', d: 'de ganho estimado no Mercado Livre em 90 dias' },
      { t: 'Shopee', d: 'em crescimento constante' },
    ],
    quote: 'Se eu tivesse um mapa quando comecei, teria economizado meses de tentativa e erro. Essa mentoria é esse mapa.',
    prints: [
      { image: '/seed/mentoria/print-shopee-insights.jpg', full: '/seed/mentoria/print-shopee-insights-full.jpg', badge: 'Shopee · Últimos 30 dias', small: false,
        alt: 'Print do painel Insights da Shopee de 16/11 a 15/12/2026: 1,8 mil cliques, 49 pedidos, 54 itens vendidos, R$ 183,30 de comissão estimada e a camisa UV como produto mais vendido.',
        caption: '1,8 mil cliques, 49 pedidos e R$ 183 em comissões. Produto campeão: camisa UV.' },
      { image: '/seed/mentoria/print-shopee-renda.jpg', full: '/seed/mentoria/print-shopee-renda-full.jpg', badge: '', small: true,
        alt: 'Print da tela Minha Renda da Shopee: R$ 104,43 em comissões a receber, com comissões concluídas a cada dia de 13 a 16 de dezembro.',
        caption: 'Comissões entrando dia a dia.' },
    ],
  },
  results: {
    enabled: true,
    eyebrow: '02 · Resultados recentes',
    title: 'Comissões chegando',
    lead: 'Prints das vendas mais recentes. Os valores aparecem como "em revisão" até a plataforma confirmar.',
    interval: '5',
    points: ['Vendas de produtos de nichos diferentes', 'Comissões entrando dia após dia'],
    prints: [
      { image: '/seed/mentoria/print-ml-comissoes-18dez.jpg', full: '/seed/mentoria/print-ml-comissoes-18dez.jpg', badge: 'Mercado Livre · Dezembro', small: false,
        alt: 'Print de vendas recentes no Mercado Livre, em revisão: R$ 419 com ganho de R$ 68,71; R$ 102,40 com ganho de R$ 10,08; e R$ 19,19 com ganho de R$ 2,20. Nomes das lojas e números dos pedidos escondidos.',
        caption: '3 vendas recentes: R$ 80,99 de ganho no Mercado Livre (ainda em revisão).' },
    ],
  },
  fit: {
    enabled: true,
    eyebrow: '03 · Alinhamento',
    title: 'Para quem é esta mentoria',
    lead: 'Antes de entrar, vale conferir se o momento e a expectativa combinam com a proposta.',
    yesTitle: 'É para você que…',
    yes: [
      'Quer **começar do zero** como afiliado no Mercado Livre e na Shopee, com um passo a passo organizado.',
      'Busca construir uma **renda extra** de forma realista, começando com divulgação orgânica.',
      'Tem **disposição para aplicar** o que aprende e cumprir as metas de cada semana.',
    ],
    noTitle: 'NÃO é para você que…',
    no: [
      'Procura **dinheiro rápido sem esforço** ou promessas exageradas de ganho fácil.',
      'Não pretende dedicar tempo e constância para colocar o conteúdo em prática.',
      'Espera resultado automático apenas assistindo aos encontros, sem divulgar os links.',
    ],
  },
  map: {
    enabled: true,
    eyebrow: '04 · Linha do tempo',
    title: 'Mapa da mentoria',
    lead: 'Quatro semanas de prática, com 3 encontros ao vivo por semana e uma meta clara ao final de cada etapa.',
    goalLabel: 'Meta da semana:',
    howTitle: 'Como funcionam os encontros',
    how: [
      { icon: 'calendario', t: 'Encontros de 1h, em dias e horários agendados juntos' },
      { icon: 'tela', t: '100% online: participe de qualquer cidade' },
      { icon: 'remarcar', t: 'Precisa remarcar? É só avisar com pelo menos 12h de antecedência' },
    ],
    weeks: [
      { tag: 'Etapa 01 · 3 encontros', t: 'Semana 1 – Base', d: 'Cadastro correto no Mercado Livre e Shopee, links rastreados, escolha de nicho, regras e produtos proibidos.', goal: 'contas aprovadas e primeiros 10 links criados.' },
      { tag: 'Etapa 02 · 3 encontros', t: 'Semana 2 – Canais', d: 'Instagram, YouTube, grupos de WhatsApp, enquetes no Facebook e mensagens prontas.', goal: '2 canais ativos com as primeiras publicações.' },
      { tag: 'Etapa 03 · 3 encontros', t: 'Semana 3 – Conteúdo com IA', d: 'Prompts para imagens, vídeos e ideias; como apresentar o produto sem promessas exageradas.', goal: 'banco de 20 conteúdos prontos.' },
      { tag: 'Etapa 04 · 3 encontros', t: 'Semana 4 – Páginas e vitrine', d: 'Landing page criada com IA, vitrine própria com hospedagem gratuita, Vitrine App, métricas de cliques e vendas.', goal: 'página no ar e plano para os próximos 30 dias.' },
    ],
  },
  tools: {
    enabled: true,
    eyebrow: '05 · Ferramentas',
    title: 'Ferramentas que você vai usar',
    lead: 'As ferramentas que vamos usar na prática durante a mentoria.',
    colTool: 'Ferramenta',
    colFree: 'Grátis',
    colPaid: 'Pago',
    items: [
      { name: 'ChatGPT', mark: 'GPT', color: '#10A37F', free: true, paid: true, tag: '' },
      { name: 'Claude', mark: 'Cl', color: '#D97757', free: true, paid: true, tag: '' },
      { name: 'Gemini', mark: 'Ge', color: 'linear-gradient(135deg,#4285F4,#9B72CB)', free: true, paid: true, tag: '' },
      { name: 'Google Flow', mark: 'Fl', color: 'linear-gradient(135deg,#1A73E8,#34A853)', free: true, paid: true, tag: '' },
      { name: 'Muse (Meta)', mark: 'Mu', color: '#0866FF', free: true, paid: true, tag: '' },
      { name: 'Ferramenta secreta', mark: '', color: '', lock: true, free: false, paid: false, tag: 'Revelada na mentoria' },
      { name: 'Prompts prontos', mark: '', icon: 'brilho', color: '', free: false, paid: false, tag: 'Incluso' },
      { name: 'Criação de prompts', mark: '', icon: 'ia', color: '', free: false, paid: false, tag: 'Incluso' },
      { name: 'Sites de inspiração', mark: '', icon: 'ideia', color: '', free: true, paid: true, tag: '' },
    ],
    note: 'Dá para começar só com as versões **gratuitas**. As pagas são opcionais, para quem quiser ir além.',
  },
  errors: {
    enabled: true,
    eyebrow: '06 · Aprendizado',
    title: 'Erros que eu cometi (para você não repetir)',
    text: 'Em dezembro de 2026, minha conta no Shopee Vídeo foi suspensa por alguns dias por reincidência em violações das diretrizes. O motivo: eu não prestei atenção às regras da plataforma e postei sem saber direito o que podia e o que não podia. Aprendi na prática que conhecer as regras vale mais do que qualquer vídeo viral.',
    shot: {
      image: '/seed/mentoria/print-shopee-banimento.jpg', full: '/seed/mentoria/print-shopee-banimento.jpg', badge: 'Erro real',
      alt: 'Avisos do Shopee Vídeo: recurso de um vídeo negado por violar as diretrizes da comunidade e conta suspensa temporariamente até 15/12/2026 por reincidência de violações.',
      caption: '',
    },
    items: ['Postar produto ou vídeo que viola as regras da plataforma', 'Fazer promessas exageradas sobre o produto', 'Focar em outra coisa e parar de divulgar'],
    close: 'Na mentoria, você recebe a lista completa desses erros e como evitar cada um.',
  },
  incl: {
    enabled: true,
    eyebrow: '07 · Entregáveis',
    title: 'O que está incluído',
    lead: 'Tudo o que você recebe para sair da teoria, montar sua estrutura e continuar avançando após as aulas.',
    items: [
      { icon: 'video', t: '12 encontros ao vivo de 1 hora', d: 'São 3 encontros por semana, ao vivo, para acompanhar cada etapa de perto e tirar dúvidas na hora.' },
      { icon: 'brilho', t: 'Prompts prontos', d: 'Prompts prontos para imagens, ideias e mensagens, facilitando sua rotina de criação de conteúdo com IA.' },
      { icon: 'mensagem', t: 'Modelos de mensagens para grupos', d: 'Estruturas prontas para adaptar e divulgar produtos nos seus grupos de forma clara e sem exagero.' },
      { icon: 'escudo', t: 'Lista dos erros que eu cometi e como evitar', d: 'Um guia direto com os erros que enfrentei no começo para você poupar tempo e já começar evitando as mesmas armadilhas.' },
      { icon: 'relogio', t: 'Suporte por WhatsApp por 30 dias após a mentoria', d: 'Depois das 4 semanas, você segue com suporte direto pelo WhatsApp, com resposta em até 24h em dias úteis.' },
    ],
  },
  bonus: {
    enabled: true,
    eyebrow: '08 · Bônus incluído',
    title: '3 meses grátis do',
    highlight: 'Vitrine App',
    text: 'Sua vitrine de afiliado pronta para cadastrar produtos e divulgar. Após o período, mensalidade a partir de **R$ 20**.',
    note: '**Opção sem mensalidade:** também ensino a criar sua própria vitrine com hospedagem gratuita.',
    mockTitle: 'Vitrine App · Exemplo',
    mockBadge: '3 meses grátis',
    mockItems: [
      { t: 'Produto cadastrado 01', d: 'Mercado Livre · Link rastreado' },
      { t: 'Produto cadastrado 02', d: 'Shopee · Link rastreado' },
      { t: 'Produto cadastrado 03', d: 'Mercado Livre · Link rastreado' },
    ],
    mockCaption: 'Um único link organizado para divulgar seus produtos',
  },
  invest: {
    enabled: true,
    eyebrow: '09 · Investimento',
    title: 'Faça parte da primeira turma',
    flag: 'Condição especial de abertura',
    label: 'Turma piloto',
    price: 'R$ 347',
    installments: 'ou 2x de R$ 173,50 sem juros no cartão',
    note: 'Valor especial para os primeiros alunos, em troca de feedback e depoimento.',
    items: [
      '12 encontros ao vivo de 1 hora (3 por semana)',
      'Prompts prontos, modelos de mensagens e lista de erros a evitar',
      'Suporte por WhatsApp por 30 dias após a mentoria',
      'Bônus: 3 meses grátis do Vitrine App + vitrine com hospedagem gratuita',
    ],
    ctaText: 'Garantir minha vaga',
    micro: 'Você fala direto comigo no WhatsApp para tirar dúvidas e confirmar sua inscrição.',
    warning: '**Aviso importante:** Esta mentoria não garante renda. Os resultados dependem da sua dedicação, constância e da aplicação do que for ensinado.',
  },
  faq: {
    enabled: true,
    eyebrow: '10 · Tire suas dúvidas',
    title: 'Perguntas frequentes',
    highlight: '',
    items: [
      { q: 'Preciso ter experiência?', a: 'Não, começamos do zero. Desde a primeira semana você aprende o cadastro correto no Mercado Livre e na Shopee, as regras, a escolha de nicho e como gerar seus primeiros links rastreados.' },
      { q: 'Preciso investir em anúncios?', a: 'Não, o foco é divulgação orgânica, utilizando canais como Instagram, YouTube, grupos de WhatsApp, enquetes no Facebook e a sua vitrine.' },
      { q: 'Quanto tempo por dia preciso dedicar?', a: 'Recomendo pelo menos 1 a 2 horas por dia para acompanhar os encontros e aplicar as metas de cada semana com constância.' },
      { q: 'E depois da mentoria?', a: 'Você tem 30 dias de suporte pelo WhatsApp, com resposta em até 24h em dias úteis, além de sair com um plano pronto para os próximos 30 dias.' },
      { q: 'Os encontros são online ou presenciais?', a: 'Os encontros são online, então você participa de qualquer cidade. Os dias e horários são agendados juntos, de acordo com a sua rotina.' },
      { q: 'Quando começa a mentoria?', a: 'Assim que combinarmos. Depois que você fala comigo no WhatsApp, definimos juntos a data de início e os dias e horários dos encontros.' },
      { q: 'Quais são as formas de pagamento?', a: 'Pix ou cartão de crédito em até **2x sem juros**. Depois que conversamos no WhatsApp, eu te envio o link de pagamento.' },
    ],
    more: 'Ficou com outra pergunta?',
    moreLink: 'Chame no WhatsApp',
  },
  gen: { enabled: false },
  footer: { line: 'Erick Arruda – Mentoria do Afiliado', owner: 'Erick Arruda', waText: 'WhatsApp: (67) 99606-2521', fab: 'Falar com o Erick' },
};

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
function merge(d, c) {
  if (!isObj(c)) return c === undefined || c === null ? d : c;
  const out = { ...(isObj(d) ? d : {}) };
  for (const k of Object.keys(c)) out[k] = isObj(c[k]) && isObj(out[k]) ? merge(out[k], c[k]) : c[k] === undefined || c[k] === null ? out[k] : c[k];
  return out;
}

export function makeMentoria(H) {
  const { e, safeUrl } = H;
  // **negrito** (branco) e ==destaque== (verde)
  const rich = (s) => e(s).replace(/R\$ (?=\d)/g, () => 'R$\u00a0').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/==(.+?)==/g, '<b class="g">$1</b>');
  const ico = (k) => S(MENTORIA_ICONS[k] || MENTORIA_ICONS.estrela);
  const list = (a) => (Array.isArray(a) ? a : []).filter((x) => x !== '' && x != null);
  const num = (v, d, max = 100) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : d; };
  const on = (x) => x && x.enabled !== false;
  // números da legenda viram contadores verdes (sobem ao aparecer na tela; m.js)
  const counters = (html) => html.replace(/(R\$[\s\u00a0])?\d[\d.]*(?:,\d+)?(?:[\s\u00a0]mil\b)?/g, (m, pre) => {
    const suf = (m.match(/[\s\u00a0]mil$/) || [''])[0];
    const core = m.slice(pre ? pre.length : 0, m.length - suf.length);
    const dec = (core.split(',')[1] || '').length;
    const to = parseFloat(core.replace(/\./g, '').replace(',', '.'));
    if (!Number.isFinite(to)) return m;
    return `<span class="cnt" data-to="${to}" data-dec="${dec}" data-pre="${pre ? 'R$\u00a0' : ''}" data-suf="${suf ? '\u00a0mil' : ''}">${m}</span>`;
  });
  // print com moldura; toque abre ampliado (m.js)
  const shot = (s, cls = '', lazy = true) => {
    const src = safeUrl(s?.image);
    if (!src) return '';
    const full = safeUrl(s.full) || src;
    return `<figure class="shot${cls ? ' ' + cls : ''}">
      ${s.badge ? `<span class="dash-badge shot-badge">${e(s.badge)}</span>` : ''}
      <button type="button" class="shot-btn" data-full="${e(full)}" data-alt="${e(s.alt || '')}" aria-label="Ampliar imagem${s.alt ? ': ' + e(s.alt) : ''}"><img src="${e(src)}" alt="${e(s.alt || '')}"${lazy ? ' loading="lazy"' : ''} decoding="async"></button>
      ${s.caption ? `<figcaption>${counters(rich(s.caption))}</figcaption>` : ''}
    </figure>`;
  };

  function render(tenant, cfg, { preview = false, offline = false } = {}) {
    const c = merge(MENTORIA_DEFAULT, cfg || {});
    const b = c.brand || {};
    let digits = String(c.wa?.number || tenant.whatsapp || '').replace(/\D/g, '');
    if (digits.length === 10 || digits.length === 11) digits = '55' + digits; // digitado sem o 55
    const waUrl = digits ? `https://wa.me/${digits}${c.wa?.message ? '?text=' + encodeURIComponent(c.wa.message) : ''}` : '#';
    const wa = (label, cls, inner, extra = '') => `<a class="${cls}" href="${e(waUrl)}" target="_blank" rel="noopener" data-track="whatsapp" data-label="${e(label)}"${extra}>${inner}</a>`;
    const name = b.name || tenant.business_name;
    const mark = c.nav?.mark || 'EA';
    const h = c.hero || {};
    const d = c.dash || {};
    const q = c.quem || {};
    const photo = safeUrl(q.photo);
    const head = (x, center = false, d0 = 0) => `<div class="sec-head${center ? ' center' : ''}">
      ${x.eyebrow ? `<span class="eyebrow reveal">${e(x.eyebrow)}</span>` : ''}
      <h2 class="reveal" style="--d:${(d0 + 0.06).toFixed(2)}s">${e(x.title)}${x.highlight ? ` <span class="g">${e(x.highlight)}</span>` : ''}</h2>
      ${x.lead ? `<p class="lead reveal" style="--d:${(d0 + 0.12).toFixed(2)}s">${rich(x.lead)}</p>` : ''}
    </div>`;

    /* ---------- topo ---------- */
    const showHeader = c.nav?.show === true;
    const fx = c.fx?.enabled === true; // efeitos extras
    const fxLite = fx && c.fx?.mode === 'leve'; // só os recomendados
    const igUrl = safeUrl(c.social?.instagram);
    const igHandle = c.social?.handle || (igUrl ? '@' + igUrl.replace(/\/+$/, '').split('/').pop() : '');
    const ig = (label, cls, inner, extra = '') => igUrl ? `<a class="${cls}" href="${e(igUrl)}" target="_blank" rel="noopener" data-track="instagram" data-label="${e(label)}"${extra}>${inner}</a>` : '';
    const header = !showHeader ? '' : `<header id="header">
  <div class="wrap nav">
    <a class="brand" href="#inicio" aria-label="${e(name)} — início">
      <span class="brand-mark">${e(mark)}</span>
      <span class="brand-text"><strong>${e(name)}</strong>${b.tagline ? `<span>${e(b.tagline)}</span>` : ''}</span>
    </a>
    ${c.nav?.cta ? wa('topo', 'nav-cta', `${WA}<span>${e(c.nav.cta)}</span>`) : ''}
  </div>
</header>`;

    /* ---------- capa + painel ---------- */
    const stats = list(d.stats).map((s) => `<div class="dstat">${ico(s.icon)}<strong>${e(s.t)}</strong><span>${e(s.d)}</span></div>`).join('');
    const rows = list(d.rows).map((r) => `<div class="drow">
        <div class="drow-top"><span>${e(r.label)}</span>${r.growing ? `<b class="growing">${e(r.value)} ${UP}</b>` : r.check ? `<b class="ok">${CHECK}${e(r.value)}</b>` : `<b>${e(r.value)}</b>`}</div>
        <div class="bar"><i style="--w:${num(r.pct, 50)}%"></i></div>
      </div>`).join('');
    const ticker = d.tickerOn ? list(d.ticker) : [];
    const bars = list(d.bars).slice(0, 12);
    const value = Math.round(num(d.value, 0, 1e9));
    const dash = !on(d) ? '' : `<div class="dash dash-now">
      ${d.chip1 ? `<span class="chip-float c1">${e(d.chip1)}</span>` : ''}
      ${d.chip2 ? `<span class="chip-float c2">${e(d.chip2)}</span>` : ''}
      <div class="dash-head">
        <span class="dash-title"><span class="live-dot" aria-hidden="true"></span>${e(d.title)}</span>
        ${d.badge ? `<span class="dash-badge">${e(d.badge)}</span>` : ''}
      </div>
      <div class="dash-count">${d.prefix ? `<small>${e(d.prefix)}</small>` : ''}<span class="count" data-count="${value}">${value.toLocaleString('pt-BR')}</span></div>
      ${d.sub ? `<p class="dash-sub">${e(d.sub)}</p>` : ''}
      ${stats ? `<div class="dash-stats">${stats}</div>` : ''}
      ${rows}
      ${ticker.length ? `<div class="dash-ticker">
        <span class="tick-dot" aria-hidden="true"></span>
        ${d.tickerLabel ? `<span class="tick-label">${e(d.tickerLabel)}</span>` : ''}
        <span class="tick-view" aria-hidden="true">${ticker.map((t) => `<span class="tick-item">${e(t)}</span>`).join('')}</span>
      </div>` : ''}
      ${bars.length ? `<div class="mc" aria-hidden="true">${bars.map((v, i) => `<i style="--h:${num(v, 50)}%;--d:${(0.35 + i * 0.1).toFixed(2)}s"></i>`).join('')}</div>
      <div class="mc-cap"><span>${e(d.barsLeft)}</span><span>${e(d.barsRight)}</span></div>` : ''}
    </div>`;
    const proofHtml = on(c.proof) ? shot(c.proof, 'shot-hero', false) : '';
    const hero = `<section class="hero" id="inicio">
  <div class="wrap hero-grid${proofHtml || dash ? '' : ' solo'}">
    <div>
      ${h.badge ? `<span class="hero-badge"><span class="pulse-dot"></span>${e(h.badge)}</span>` : ''}
      <h1>${e(h.title)}${h.highlight ? ` <span class="hl">${e(h.highlight)}</span>` : ''}</h1>
      ${h.subtitle ? `<p class="hero-sub">${rich(h.subtitle)}</p>` : ''}
      ${h.author ? `<div class="hero-author">
        <span class="mini-ava">${photo ? `<img src="${e(photo)}" alt="" width="38" height="38">` : e(mark)}</span>
        <p>com <b>${e(h.author)}</b>${h.authorRole ? ` · ${e(h.authorRole)}` : ''}</p>
      </div>` : ''}
      <div>
        ${/^#[\w-]+$/.test(h.ctaHref || '') ? `<a class="btn btn-primary" href="${e(h.ctaHref)}">${e(h.ctaText || 'Quero começar')} ${ARROW}</a>` : wa('capa', 'btn btn-primary', `${WA} ${e(h.ctaText || 'Quero começar')}`)}
        ${h.micro ? `<p class="micro">${e(h.micro)}</p>` : ''}
      </div>
      ${list(h.checks).length ? `<ul class="hero-checks">${list(h.checks).map((x) => `<li>${CHECK}${e(x)}</li>`).join('')}</ul>` : ''}
    </div>
    ${proofHtml || dash}
  </div>
</section>`;

    /* ---------- faixa ---------- */
    const words = list(c.marquee?.words);
    const group = words.map((w) => `<span>${e(w)}</span><em>◆</em>`).join('');
    const marquee = on(c.marquee) && words.length ? `<div class="marquee" aria-hidden="true"><div class="mq-track"><div class="mq-group">${group}</div><div class="mq-group">${group}</div></div></div>` : '';

    /* ---------- gerador de prévia: a pessoa vê a página com o nome dela, numa janela ---------- */
    const g = c.gen || {};
    const areas = list(g.areas).filter((a) => a && a.k && a.t);
    const gen = !on(g) || !areas.length ? '' : `<section class="sec gen" id="gerar">
  <div class="wrap">
    ${head(g, true)}
    <form class="gen-card reveal" style="--d:.15s" data-gen data-de="${e(tenant.slug)}" data-wa="${e(digits)}" data-msg="${e(g.waMsg || 'Oi Erick! Vi a prévia da página {negocio} e quero a minha.')}" novalidate>
      <label class="gen-f"><span>${e(g.nameLabel || 'Seu nome')}</span><input name="nome" type="text" maxlength="30" autocomplete="given-name" placeholder="${e(g.namePh || 'Ex.: Juliana')}" required></label>
      <label class="gen-f"><span>${e(g.areaLabel || 'Sua área')}</span><select name="area">${areas.map((a, i) => `<option value="${e(a.k)}"${i === 0 ? ' selected' : ''}>${e(a.t)}</option>`).join('')}</select></label>
      <label class="gen-f gen-wide"><span>${e(g.bizLabel || 'Nome do seu negócio')} <i>(opcional)</i></span><input name="negocio" type="text" maxlength="50" placeholder="${e(g.bizPh || 'Ex.: Studio Juliana Nails')}"></label>
      <button class="btn btn-primary btn-block gen-wide" type="submit">${e(g.ctaText || 'Ver a minha página')} ${ARROW}</button>
      ${g.micro ? `<p class="micro gen-wide">${e(g.micro)}</p>` : ''}
    </form>
  </div>
  <div class="gen-modal" hidden role="dialog" aria-modal="true" aria-label="Prévia da sua página">
    <div class="gen-sheet">
      <div class="gen-top"><span class="gen-tt">Sua prévia · <b data-gen-name></b></span><button type="button" class="gen-x" aria-label="Fechar prévia">✕</button></div>
      <div class="gen-frame"><div class="gen-load" aria-hidden="true"><i></i>Montando a sua página…</div><iframe title="Prévia da sua página" loading="lazy"></iframe></div>
      <div class="gen-foot"><a class="btn btn-primary btn-block" data-gen-wa target="_blank" rel="noopener">${WA} ${e(g.waText || 'Gostei! Quero a minha')}</a><button type="button" class="gen-again">${e(g.againText || 'Testar outro nome')}</button></div>
    </div>
  </div>
</section>`;

    /* ---------- quem sou eu ---------- */
    const chips = list(q.chips).map((x) => `<div class="stat-chip"><strong>${e(x.t)}</strong><span>${e(x.d)}</span></div>`).join('');
    // prints empilhados (2 ou mais): trocam sozinhos a cada "interval" segundos
    const stackHtml = (arr, interval) => {
      const L = list(arr).filter((s) => safeUrl(s?.image));
      if (L.length < 2) return L.map((s) => shot(s, s.small ? 'shot-sm' : '')).join('');
      const sec = Math.max(2, Math.round(num(interval, 5, 60)));
      return `<div class="stack" data-stack data-interval="${sec}">${L.map((s, i) => shot(s, 'in-stack', i > 0).replace('<figure class="shot', `<figure data-pos="${i}" class="shot`)).join('')}</div>
      <div class="stack-nav" aria-label="Trocar print"><button type="button" class="stack-prev" aria-label="Print anterior">‹</button><span class="stack-dots">${L.map((_, i) => `<i${i === 0 ? ' class="on"' : ''}></i>`).join('')}</span><button type="button" class="stack-next" aria-label="Próximo print">›</button></div>`;
    };
    const qPrints = stackHtml(q.prints, q.interval);
    const quem = `<section class="sec alt" id="quem">
  <div class="wrap quem-grid${qPrints ? ' has-prints' : ''}">
    <div class="photo-wrap reveal">
      <div class="photo">
        <div class="photo-ring">${photo ? `<img src="${e(photo)}" alt="${e(h.author || name)}" width="198" height="198" loading="lazy">` : `<div class="photo-inner"><span class="e">${e(mark.slice(0, 1))}</span><span class="a">${e(mark.slice(1))}</span></div>`}</div>
        ${q.badge ? `<span class="photo-badge">${e(q.badge)}</span>` : ''}
      </div>
      ${ig('foto', 'ig-link', `${IG}<span>${e(igHandle)}</span>`)}
    </div>
    <div class="quem-text">
      ${q.eyebrow ? `<span class="eyebrow reveal">${e(q.eyebrow)}</span>` : ''}
      <h2 class="reveal" style="--d:.06s">${e(q.title)}</h2>
      ${list(q.paragraphs).map((p, i) => `<p class="reveal" style="--d:${(0.12 + i * 0.06).toFixed(2)}s">${rich(p)}</p>`).join('')}
      ${chips ? `<div class="stat-chips reveal" style="--d:.24s">${chips}</div>` : ''}
      ${q.quote ? `<blockquote class="quote reveal" style="--d:.3s">${e(q.quote)}</blockquote>` : ''}
    </div>
    ${qPrints ? `<div class="quem-prints reveal" style="--d:.15s">${qPrints}</div>` : ''}
  </div>
</section>`;

    /* ---------- comissões chegando (prints recentes) ---------- */
    const rs = c.results || {};
    const rsStack = stackHtml(rs.prints, rs.interval);
    const results = !on(rs) || !rsStack ? '' : `<section class="sec" id="resultados">
  <div class="wrap rs-grid">
    <div>
      ${head(rs)}
      ${list(rs.points).length ? `<ul class="rs-points reveal" style="--d:.15s">${list(rs.points).map((x) => `<li>${CHECK}<span>${rich(x)}</span></li>`).join('')}</ul>` : ''}
    </div>
    <div class="rs-prints reveal" style="--d:.12s">${rsStack}</div>
  </div>
</section>`;

    /* ---------- para quem é ---------- */
    const f = c.fit || {};
    const fit = !on(f) ? '' : `<section class="sec" id="para-quem">
  <div class="wrap">
    ${head(f)}
    <div class="pq-grid">
      <div class="pq-card pq-yes reveal" style="--d:.1s">
        <h3><span class="ic">${S('<path d="M20 6 9 17l-5-5"/>', '1.8')}</span>${e(f.yesTitle)}</h3>
        <ul class="pq-list">${list(f.yes).map((x) => `<li>${CHECK_C}<span>${rich(x)}</span></li>`).join('')}</ul>
      </div>
      <div class="pq-card pq-no reveal" style="--d:.2s">
        <h3><span class="ic">${S('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', '1.8')}</span>${e(f.noTitle)}</h3>
        <ul class="pq-list">${list(f.no).map((x) => `<li>${X_C}<span>${rich(x)}</span></li>`).join('')}</ul>
      </div>
    </div>
  </div>
</section>`;

    /* ---------- mapa ---------- */
    const m = c.map || {};
    const weeks = list(m.weeks);
    const map = !on(m) || !weeks.length ? '' : `<section class="sec alt" id="mapa">
  <div class="wrap map-grid">
    <div class="map-side">
      ${head(m)}
      <nav class="wk-nav" aria-label="Etapas da mentoria">${weeks.map((w, i) => `<a class="wk-link${i === 0 ? ' is-active' : ''}" href="#semana-${i + 1}" data-week-link="semana-${i + 1}"><i aria-hidden="true"></i><span>${e(w.t)}</span></a>`).join('')}</nav>
    </div>
    <div class="map-main">
    ${list(m.how).length ? `<div class="how reveal">
      ${m.howTitle ? `<h3 class="how-title">${e(m.howTitle)}</h3>` : ''}
      <ul class="how-list">${list(m.how).map((x) => `<li><span class="how-ic">${ico(x.icon)}</span><span>${rich(x.t)}</span></li>`).join('')}</ul>
    </div>` : ''}
    <div class="tl2" id="tl2">
      <div class="tl2-track" id="tl2-track" aria-hidden="true"><div class="tl2-prog" id="tl2-prog"></div></div>
      ${weeks.map((w, i) => `<article class="step reveal${i === 0 ? ' is-active' : ''}" id="semana-${i + 1}">
        <div class="step-node">${i + 1}</div>
        <div class="step-card">
          ${w.tag ? `<span class="week-tag">${e(w.tag)}</span>` : ''}
          <h3>${e(w.t)}</h3>
          ${w.d ? `<p>${rich(w.d)}</p>` : ''}
          ${w.goal ? `<div class="meta">${TARGET}<span>${m.goalLabel ? `<b>${e(m.goalLabel)}</b> ` : ''}${rich(w.goal)}</span></div>` : ''}
        </div>
      </article>`).join('')}
    </div>
    </div>
  </div>
</section>`;

    /* ---------- ferramentas (tabela grátis / pago) ---------- */
    const tl = c.tools || {};
    const tItems = list(tl.items).filter((x) => x && x.name);
    const safeBg = (v) => /^(#[0-9a-f]{3,8}|linear-gradient\([#0-9a-z ,.%()-]+\))$/i.test(String(v || '').trim()) ? String(v).trim() : '';
    const tMark = (x) => {
      if (x.lock) return `<span class="tl-mark tl-plain">${LOCK}</span>`;
      const img = safeUrl(x.img);
      if (img) return `<span class="tl-mark tl-img"><img src="${e(img)}" alt="" width="38" height="38" loading="lazy"></span>`;
      const bg = safeBg(x.color);
      if (x.mark && bg) return `<span class="tl-mark" style="background:${bg}">${e(x.mark)}</span>`;
      return `<span class="tl-mark tl-plain">${ico(x.icon || 'estrela')}</span>`;
    };
    const tools = !on(tl) || !tItems.length ? '' : `<section class="sec" id="ferramentas">
  <div class="wrap">
    ${head(tl)}
    <div class="tl-table reveal" style="--d:.1s" role="table" aria-label="${e(tl.title || 'Ferramentas')}">
      <div class="tl-row tl-head" role="row"><span role="columnheader">${e(tl.colTool || 'Ferramenta')}</span><span role="columnheader" class="tl-c"><i class="tl-dot free"></i>${e(tl.colFree || 'Grátis')}</span><span role="columnheader" class="tl-c"><i class="tl-dot paid"></i>${e(tl.colPaid || 'Pago')}</span></div>
      ${tItems.map((x) => `<div class="tl-row" role="row">
        <span class="tl-name" role="cell">${tMark(x)}<b>${e(x.name)}</b></span>
        ${x.tag ? `<span class="tl-tag-cell" role="cell"><span class="tl-tag${x.lock ? ' secret' : ''}">${e(x.tag)}</span></span>`
          : `<span class="tl-c" role="cell">${x.free ? `<span class="tl-ok free" aria-label="${e(tl.colFree || 'Grátis')}: sim">${CHECK}</span>` : DASH}</span><span class="tl-c" role="cell">${x.paid ? `<span class="tl-ok paid" aria-label="${e(tl.colPaid || 'Pago')}: sim">${CHECK}</span>` : DASH}</span>`}
      </div>`).join('')}
    </div>
    ${tl.note ? `<p class="tl-note reveal">${rich(tl.note)}</p>` : ''}
  </div>
</section>`;

    /* ---------- erros que eu cometi ---------- */
    const er = c.errors || {};
    const erShot = shot(er.shot);
    const erItems = list(er.items);
    const errors = !on(er) ? '' : `<section class="sec" id="erros">
  <div class="wrap">
    <div class="err-grid${erShot ? '' : ' solo'}">
      <div>
        ${head({ eyebrow: er.eyebrow, title: er.title })}
        ${er.text ? `<p class="err-text reveal" style="--d:.12s">${rich(er.text)}</p>` : ''}
      </div>
      ${erShot ? `<div class="reveal" style="--d:.15s">${erShot}</div>` : ''}
    </div>
    ${erItems.length ? `<ul class="err-list">${erItems.map((x, i) => `<li class="reveal" style="--d:${(0.05 + i * 0.07).toFixed(2)}s"><span class="err-ic">${ALERT}</span><span>${rich(x)}</span></li>`).join('')}</ul>` : ''}
    ${er.close ? `<p class="err-close reveal">${rich(er.close)}</p>` : ''}
  </div>
</section>`;

    /* ---------- incluído ---------- */
    const inc = c.incl || {};
    const incItems = list(inc.items);
    const incl = !on(inc) || !incItems.length ? '' : `<section class="sec" id="incluido">
  <div class="wrap">
    ${head(inc)}
    <div class="inc-grid">${incItems.map((x, i) => `<div class="inc-card reveal" style="--d:${(0.05 + (i % 3) * 0.07).toFixed(2)}s">
      <span class="inc-ic">${ico(x.icon)}</span>
      <h3>${e(x.t)}</h3>
      ${x.d ? `<p>${rich(x.d)}</p>` : ''}
    </div>`).join('')}</div>
  </div>
</section>`;

    /* ---------- bônus ---------- */
    const bo = c.bonus || {};
    const mock = list(bo.mockItems);
    const bonus = !on(bo) ? '' : `<section class="sec alt" id="bonus">
  <div class="wrap">
    <div class="bonus-card reveal">
      <div class="bonus2">
        <div>
          ${bo.eyebrow ? `<span class="eyebrow">${e(bo.eyebrow)}</span>` : ''}
          <h2>${e(bo.title)}${bo.highlight ? ` <em>${e(bo.highlight)}</em>` : ''}</h2>
          ${bo.text ? `<p class="bonus-text">${rich(bo.text)}</p>` : ''}
          ${bo.note ? `<div class="bonus-note">${CHECK}<p>${rich(bo.note)}</p></div>` : ''}
        </div>
        ${mock.length ? `<div class="vmock" aria-hidden="true">
          <div class="vm-head"><span class="vm-title"><span class="live-dot"></span>${e(bo.mockTitle)}</span>${bo.mockBadge ? `<span class="dash-badge">${e(bo.mockBadge)}</span>` : ''}</div>
          <div class="vm-list">${mock.map((x) => `<div class="vm-item"><div class="vm-left"><span class="vm-ic">${ico('link')}</span><div style="min-width:0"><strong>${e(x.t)}</strong><small>${e(x.d)}</small></div></div><span class="vm-see">Ver</span></div>`).join('')}</div>
          ${bo.mockCaption ? `<p class="vm-cap">${e(bo.mockCaption)}</p>` : ''}
        </div>` : ''}
      </div>
    </div>
  </div>
</section>`;

    /* ---------- investimento ---------- */
    const iv = c.invest || {};
    const pm = String(iv.price || '').match(/^\s*(R\$)\s*(.+)$/);
    const invest = !on(iv) ? '' : `<section class="sec" id="investimento">
  <div class="wrap">
    ${head(iv, true)}
    <div class="price-wrap">
      <div class="price-card reveal" style="--d:.12s">
        ${iv.flag ? `<span class="price-flag">${e(iv.flag)}</span>` : ''}
        ${iv.label ? `<p class="price-label">${e(iv.label)}</p>` : ''}
        ${iv.price ? `<div class="price">${pm ? `<small>${e(pm[1])}</small><span class="val">${e(pm[2])}</span>` : `<span class="val">${e(iv.price)}</span>`}</div>` : ''}
        ${iv.installments ? `<p class="price-inst">${rich(iv.installments)}</p>` : ''}
        ${iv.note ? `<p class="price-note">${rich(iv.note)}</p>` : ''}
        ${list(iv.items).length ? `<ul class="price-list">${list(iv.items).map((x) => `<li>${CHECK}<span>${rich(x)}</span></li>`).join('')}</ul>` : ''}
        ${wa('oferta', 'btn btn-primary btn-block', `${e(iv.ctaText || 'Garantir minha vaga')} ${ARROW}`)}
        ${iv.micro ? `<p class="price-micro">${e(iv.micro)}</p>` : ''}
      </div>
    </div>
    ${iv.warning ? `<div class="aviso reveal" id="aviso">${INFO}<p>${rich(iv.warning)}</p></div>` : ''}
  </div>
</section>`;

    /* ---------- perguntas ---------- */
    const fq = c.faq || {};
    const faqItems = list(fq.items).filter((x) => x && x.q);
    const faq = !on(fq) || !faqItems.length ? '' : `<section class="sec alt" id="faq">
  <div class="wrap">
    ${head(fq, true)}
    <div class="faq-list reveal" style="--d:.15s">${faqItems.map((x) => `<div class="faq-item">
      <button class="faq-q" type="button" aria-expanded="false">${e(x.q)}<span class="faq-ic">${PLUS}</span></button>
      <div class="faq-a"><p>${rich(x.a)}</p></div>
    </div>`).join('')}</div>
    ${fq.more || fq.moreLink ? `<p class="faq-more">${e(fq.more)} ${wa('dúvidas', '', e(fq.moreLink || 'Chame no WhatsApp'))}</p>` : ''}
  </div>
</section>`;

    /* ---------- rodapé ---------- */
    const ft = c.footer || {};
    const footer = `<footer>
  <div class="wrap foot2">
    <div>
      ${ft.line ? `<p class="f-name">${e(ft.line)}</p>` : ''}
      <p class="f-copy">© <span id="year">${new Date().getFullYear()}</span> ${e(ft.owner || h.author || name)}. Todos os direitos reservados.</p>
    </div>
    <div class="f-links">
      ${ig('rodapé', 'f-ig', IG, ` aria-label="Instagram ${e(igHandle)}" title="Instagram ${e(igHandle)}"`)}
      ${ft.waText ? wa('rodapé', 'f-wa', `${WA}<span>${e(ft.waText)}</span>`) : ''}
    </div>
  </div>
</footer>
${wa('flutuante', 'fab', `${WA}${ft.fab ? `<span class="fab-tip">${e(ft.fab)}</span>` : ''}`, ` aria-label="${e(ft.fab || 'Falar no WhatsApp')}"`)}`;

    const docTitle = b.title || name;
    const desc = b.description || h.subtitle || name;
    const ogRel = safeUrl(b.ogImage) || photo;
    const og = ogRel && ogRel.startsWith('/') ? `https://${tenant.slug}.ssite.com.br${ogRel}` : ogRel; // WhatsApp lê melhor o endereço completo
    const fav = safeUrl(b.favicon) || FAVICON;
    const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
    const body = offline
      ? `<main style="min-height:100vh;display:grid;place-content:center;text-align:center;padding:24px"><h1 style="font-size:2rem">${e(tenant.business_name)}</h1><p>Esta página está temporariamente indisponível.</p></main>`
      : `${header}
<main>
${hero}
${marquee}
${gen}
${quem}
${[results, fit, map, tools, errors, incl, bonus, invest, faq].filter(Boolean).map((s, i) => s.replace(/^<section class="sec( alt)?"/, `<section class="sec${i % 2 ? ' alt' : ''}"`)).join('\n')}
</main>
${footer}
<script>window.__SS=${json({ slug: tenant.slug, preview, booking: false })}</script>
<script src="/static/page.js" defer></script>
${fx ? `<script src="/static/mentoria/fx.js?v=${V}" defer></script>\n` : ''}<script src="/static/mentoria/m.js?v=${V}" defer></script>`;
    return `<!doctype html>
<html lang="pt-BR"${(() => { const cl = [showHeader ? '' : 'no-header', fx ? 'fx' : '', fxLite ? 'fx-lite' : ''].filter(Boolean).join(' '); return cl ? ` class="${cl}"` : ''; })()}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${e(docTitle)}</title>
<meta name="description" content="${e(desc)}">
<meta name="theme-color" content="#0A0A0A">
<meta property="og:title" content="${e(docTitle)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="https://${e(tenant.slug)}.ssite.com.br/">
<meta property="og:site_name" content="${e(name)}">
<meta property="og:locale" content="pt_BR">
${og ? `<meta property="og:image" content="${e(og)}">
<meta property="og:image:secure_url" content="${e(og)}">
${/\.jpe?g$/i.test(og) ? '<meta property="og:image:type" content="image/jpeg">' : ''}
${/\/share\.jpg$/.test(og) ? '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">' : ''}
<meta property="og:image:alt" content="${e(docTitle)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${e(og)}">` : ''}
<link rel="icon" href="${e(fav)}">
${safeUrl(b.appleIcon) ? `<link rel="apple-touch-icon" href="${e(safeUrl(b.appleIcon))}">` : ''}
${preview ? '<meta name="robots" content="noindex">' : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/static/mentoria/m.css?v=${V}">
${fx ? `<link rel="stylesheet" href="/static/mentoria/fx.css?v=${V}">` : ''}
</head>
<body>
${body}
</body>
</html>`;
  }
  return { render };
}
