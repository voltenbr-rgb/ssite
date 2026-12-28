// Demonstração personalizada: o Erick digita o nome do negócio de um possível cliente e o sistema
// mostra uma página modelo (de uma das páginas dele) com esse nome, a agenda funcionando e uma faixa "Quero a minha".
// Nada é criado como página até a pessoa fechar ("Criar conta").

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const jsonStr = (s) => JSON.stringify(String(s)).slice(1, -1);
const replaceAll = (txt, from, to) => (from ? txt.split(from).join(to) : txt);
export const demoSlug = (name) => String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 30) || 'seunegocio';

/** Config da página modelo com o nome (e a cidade) do possível cliente. */
export function demoConfig(baseCfg, baseTenant, demo, whatsapp) {
  const baseName = String(baseCfg?.brand?.name || baseTenant?.business_name || '').trim();
  const words = baseName.split(/\s+/);
  const newWords = String(demo.name).trim().split(/\s+/);
  let txt = JSON.stringify(baseCfg || {});
  txt = replaceAll(txt, jsonStr(baseName), jsonStr(demo.name));
  // "Prazer, Aurora" / "Enviar pra Aurora": troca o nome curto também (última palavra do nome)
  const shortOld = words.length > 1 ? words[words.length - 1] : '';
  const shortNew = String(demo.person || '').trim().split(/\s+/)[0] || (newWords.length > 1 ? newWords[newWords.length - 1] : demo.name);
  if (shortOld && shortOld.length >= 4 && !/^(studio|espaço|espaco|salão|salao|barbearia|ateliê|atelie)$/i.test(shortOld)) txt = txt.replace(new RegExp('\\b' + shortOld.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g'), jsonStr(shortNew));
  const c = JSON.parse(txt);
  c.brand = { ...(c.brand || {}), name: demo.name };
  if (demo.city) {
    if (c.hero) c.hero.eyebrow = demo.city;
    if (c.contact) c.contact.address = demo.city;
  }
  // contato da prévia vai para quem está vendendo (Erick)
  c.contact = { ...(c.contact || {}), whatsapp, instagram: '' };
  if (c.booking) { delete c.booking.whatsapp; if (c.booking.carta) delete c.booking.carta.theme; }
  delete c.domain;
  return c;
}

/** Faixa no topo da prévia, com o endereço como ficaria e o botão "Quero a minha". */
export function demoBanner(demo, root, whatsapp, seller) {
  const addr = `${demoSlug(demo.name)}.${root}`;
  const msg = `Oi${seller ? ', ' + seller : ''}! Vi a prévia da página do ${demo.name} e quero a minha.`;
  return `<div class="ssdemo" role="note" style="position:relative;z-index:2147483000;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 12px;padding:9px 14px;background:#111;color:#fff;font:500 13px/1.35 system-ui,-apple-system,'Segoe UI',sans-serif;text-align:center">
<span>Prévia da página <b>${esc(demo.name)}</b> · <span style="color:#CDF56A">${esc(addr)}</span></span>
<a href="https://wa.me/${esc(whatsapp)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" style="background:#CDF56A;color:#111;border-radius:999px;padding:6px 14px;font-weight:700;text-decoration:none;white-space:nowrap">Quero a minha</a>
</div>`;
}
