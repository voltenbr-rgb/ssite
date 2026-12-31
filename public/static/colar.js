/* Colar dados: lê um texto solto (Instagram, Google, conversa) e separa negócio, pessoa, WhatsApp, cidade e ramo.
   Também arruma o WhatsApp: tira espaços e símbolos, põe o 9 que falta e o DDD 67 quando não vier. */
(function (root) {
  'use strict';
  const UF = 'AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO';
  const CIDADES_MS = ['Campo Grande', 'Corumbá', 'Ladário', 'Dourados', 'Três Lagoas', 'Ponta Porã', 'Aquidauana', 'Anastácio', 'Miranda', 'Bonito', 'Naviraí', 'Nova Andradina', 'Sidrolândia', 'Maracaju', 'Coxim', 'Rio Brilhante', 'Paranaíba', 'Amambai', 'Jardim', 'Chapadão do Sul', 'Cassilândia', 'Terenos', 'Rio Verde de Mato Grosso', 'Bela Vista', 'Caarapó', 'Ivinhema'];
  const BIZ = /\b(studio|st[uú]dio|sal[aã]o|espa[cç]o|ateli[eê]|nails?|unhas?|beauty|beleza|design|designer|est[eé]tica|cabelos?|cabeleireira?|hair|barbearia|barber|lash|c[ií]lios|sobrancelhas?|brows?|makeup|maquiagem|manicure|pedicure|spa|cl[ií]nica|massagem|depila[cç][aã]o|esmalteria|ink|tattoo|store|loja|boutique|&)\b/i;
  const LABELS = [
    ['ig', /^(instagram|insta|ig)\s*[:\-–]\s*/i],
    ['wa', /^(whats(app)?|wpp|zap|telefone|fone|cel(ular)?|contato|n[uú]mero)\s*[:\-–]\s*/i],
    ['person', /^(nome( da pessoa| da profissional| dela)?|pessoa|respons[aá]vel|profissional|dona|propriet[aá]ria)\s*[:\-–]\s*/i],
    ['name', /^(neg[oó]cio|empresa|nome do neg[oó]cio|studio|sal[aã]o|loja|marca|perfil)\s*[:\-–]\s*/i],
    ['city', /^(cidade|local(iza[cç][aã]o)?|endere[cç]o|regi[aã]o)\s*[:\-–]\s*/i],
  ];
  const cap = (s) => s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g, (x) => x.toLowerCase());
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  /** "67 9 9999-9999", "+55 (67) 99999 9999", "6799999999", "9999-9999" → "(67) 99999-9999" */
  function fixPhone(raw, ddd) {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.length < 8) return '';
    if (d.length >= 12 && d.startsWith('55')) d = d.slice(2);
    if (d.startsWith('0') && d.length >= 11) d = d.replace(/^0+/, '');
    if (d.length === 8 || d.length === 9) d = (ddd || '67') + d;           // sem DDD: usa 67
    if (d.length === 10 && /[6-9]/.test(d[2])) d = d.slice(0, 2) + '9' + d.slice(2); // celular sem o 9
    if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`; // fixo
    if (d.length !== 11) return String(raw).trim();
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }
  function fixCity(s) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    const m = new RegExp(`^(.+?)\\s*(?:[-–/·,|]|\\s)\\s*(${UF})\\b`, 'i').exec(s);
    if (m) return cap(m[1].replace(/^(cidade|em)\s+/i, '').trim()) + ' · ' + m[2].toUpperCase();
    const known = CIDADES_MS.find((c) => norm(s).includes(norm(c)));
    if (known) return known + ' · MS';
    return cap(s);
  }
  function findCity(line) {
    const m = new RegExp(`([A-Za-zÀ-ÿ'][A-Za-zÀ-ÿ' ]{1,40}?)\\s*(?:-|–|/|·|,)\\s*(${UF})\\b`).exec(line);
    if (m) return fixCity(m[1].replace(/^.*\b(em|de|no|na)\s+/i, '') + ' - ' + m[2]);
    const known = CIDADES_MS.find((c) => new RegExp('\\b' + norm(c) + '\\b').test(norm(line)));
    return known ? known + ' · MS' : '';
  }
  const looksPerson = (s) => /^[\p{L}' .]{2,40}$/u.test(s) && s.split(/\s+/).length <= 4 && !BIZ.test(s);

  /** Lista com várias pessoas ("**1. Nome**" ou blocos com Negócio:/Nome:/WhatsApp:) → uma entrada por pessoa */
  function parseMany(text) {
    const blocks = [];
    let cur = [];
    const flush = () => { if (cur.length) blocks.push(cur.join('\n')); cur = []; };
    String(text || '').split(/\r?\n/).forEach((l) => {
      const t = l.trim();
      if (/^\**\s*\d{1,3}\s*[.)\-–]\s*\S/.test(t)) { flush(); cur.push(t.replace(/^\**\s*\d{1,3}\s*[.)\-–]\s*/, '').replace(/\*+$/, '')); return; }
      if (!t) { if (cur.some((x) => LABELS.some(([, re]) => re.test(x)))) flush(); return; }
      cur.push(t);
    });
    flush();
    // só blocos com dados de verdade (rótulos ou telefone); textos de conversa ficam de fora
    const items = blocks.filter((b) => LABELS.some(([, re]) => b.split('\n').some((x) => re.test(x.trim())))).map((b) => {
      const head = b.split('\n')[0];
      const r = parse(b.split('\n').filter((x) => LABELS.some(([, re]) => re.test(x.trim())) || /^\s*@[\w.]+\s*$|instagram\.com\//i.test(x)).join('\n') || b);
      if (!r.person && looksPerson(head)) r.person = cap(head).split(/\s+/).slice(0, 2).join(' ');
      if (!r.name) r.name = head.slice(0, 60);
      return r;
    });
    return items;
  }

  /** Lê o texto colado e devolve { name, person, wa, city, ramo, ig } */
  function igOf(x) { const t = String(x || '').trim().replace(/^.*instagram\.com\//i, '').replace(/^@/, '').split(/[/?#\s]/)[0]; return /^[\w.]{1,30}$/.test(t) ? t.toLowerCase() : ''; }
  function parse(text) {
    const out = { name: '', person: '', wa: '', city: '', ramo: '', ig: '' };
    // linhas com rótulo (Negócio:, Nome:…) ficam inteiras; as outras se dividem em "·", "•", "|"
    const lines = String(text || '').split(/\r?\n/).flatMap((l) => { const t = l.replace(/^\*+|\*+$/g, '').trim(); return LABELS.some(([, re]) => re.test(t)) ? [t] : t.split(/\s{3,}|\s+[•|·]\s+/); })
      .map((l) => l.replace(/^[\s\-–•*>]+|[\s]+$/g, '')).filter(Boolean);
    const rest = [];
    for (let l of lines) {
      let used = false;
      l = l.replace(/^\*+|\*+$/g, '').trim();
      for (const [k, re] of LABELS) if (re.test(l)) { const v = l.replace(re, '').trim(); if (v && !out[k]) out[k] = v; used = true; break; }
      if (used) continue;
      // telefone no meio da linha
      const ph = /(\+?\d[\d\s().-]{7,}\d)/.exec(l);
      if (ph && ph[1].replace(/\D/g, '').length >= 8 && ph[1].replace(/\D/g, '').length <= 13) {
        if (!out.wa) out.wa = ph[1];
        l = l.replace(ph[1], '').replace(/^[\s:–-]+|[\s:–-]+$/g, '');
        if (!l || /^(whats|wpp|zap|tel|fone|cel|contato)/i.test(l)) continue;
      }
      if (/^@[\w.]+$/.test(l) || /instagram\.com\//i.test(l) || /^https?:\/\//i.test(l)) { if (!out._ig) out._ig = l.replace(/^.*instagram\.com\//i, '').replace(/[/?].*$/, '').replace(/^@/, ''); continue; }
      const c = findCity(l);
      if (c && !out.city) { out.city = c; const left = l.replace(new RegExp('\\s*(?:em\\s+)?' + c.split(' · ')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '.*$', 'i'), '').trim(); if (left.length > 2) rest.push(left); continue; }
      rest.push(l);
    }
    // negócio e pessoa entre as linhas que sobraram
    for (const l of rest) {
      if (!out.name && BIZ.test(l)) { out.name = l; continue; }
      if (!out.person && looksPerson(l) && l !== out.name) { out.person = l; continue; }
      if (!out.name) out.name = l;
    }
    if (!out.name && out._ig) out.name = cap(out._ig.replace(/[._]+/g, ' ').trim());
    if (out.name && (out.name === out.name.toLowerCase() || out.name === out.name.toUpperCase())) out.name = cap(out.name);
    // tira a cidade do nome do negócio ("Cílios Campo Grande | Priscila" → "Cílios | Priscila")
    const cityName = (out.city ? fixCity(out.city) : findCity(out.name) || '').split(' · ')[0];
    if (cityName) out.name = out.name.replace(new RegExp('\\s*' + cityName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\s*[-–/]\\s*[A-Z]{2})?', 'i'), '').replace(/^[\s|•·,–-]+|[\s|•·,–-]+$/g, '').replace(/\s+([|•·])\s+[|•·]\s+/g, ' $1 ').trim();
    // negócio genérico ("Nail Designer", "Sobrancelhas") ganha o nome da pessoa na frente
    const GEN = /^(studio|st[uú]dio|sal[aã]o|espa[cç]o|nails?|nail|unhas?|beauty|beleza|design|designer|de|da|do|e|est[eé]tica|cabelos?|cabeleireira?|hair|barbearia|lash|c[ií]lios|sobrancelhas?|brows?|makeup|maquiagem|manicure|pedicure|spa|[|•·&,-])$/i;
    const pname = (out.person || '').trim();
    if (pname && (!out.name || out.name.split(/\s+/).every((w) => GEN.test(w))) && !norm(out.name).includes(norm(pname.split(' ')[0]))) out.name = (pname + (out.name ? ' · ' + out.name : '')).slice(0, 60);
    out.name = out.name.slice(0, 60);
    out.person = out.person ? cap(out.person).split(/\s+/).slice(0, 2).join(' ') : '';
    out.wa = out.wa ? fixPhone(out.wa) : '';
    out.city = out.city ? fixCity(out.city) : '';
    const all = norm(text);
    out.ramo = /\b(unha|nail|manicur|pedicur|esmalt|gel|alongamento|blindagem)/.test(all) ? 'unhas' : /\b(cilio|lash|extensao de cilios)/.test(all) ? 'cilios' : /\b(barbearia|barber|barba)/.test(all) ? 'barbearia' : /\b(cabel|hair|cachos|loiro|mechas|escova|progressiva)/.test(all) ? 'cabelo' : /\b(sobrancelha|brow|makeup|maquiag|estetica|beauty)/.test(all) ? 'beleza' : '';
    out.ig = igOf(out.ig) || igOf(out._ig);
    // "Perfil: instagram.com/…" veio no lugar do nome
    if (/instagram\.com\/|^@[\w.]+$/i.test(out.name)) { out.ig = out.ig || igOf(out.name); out.name = cap(out.ig.replace(/[._]+/g, ' ').trim()); }
    delete out._ig;
    return out;
  }
  root.ssColar = { parse, parseMany, fixPhone, fixCity, igOf };
})(typeof window !== 'undefined' ? window : globalThis);
