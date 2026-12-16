// Ferramenta de afiliado: guarda os dados da página (um JSON com nichos, subcategorias, links e
// histórico) na tabela afiliado_data, para ficarem iguais em todos os aparelhos.
// Só o dono da conta (mesmo login do painel) lê e grava. O servidor não interpreta o JSON
// (economiza processamento): só confere tamanho e formato; quem valida é a própria ferramenta.
// Cada gravação informa a versão em que se baseou; se outro aparelho salvou antes, responde 409.

const MAX_BYTES = 1800000; // ~1,8 MB (dá para dezenas de milhares de links)

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const err = (erro, status = 400) => json({ erro }, status);

/** h = { getTenantBySlug, getConfig, currentCtx } */
export async function afiliadoApi(request, env, url, h) {
  const mm = url.pathname.match(/^\/api\/afiliado\/([a-z0-9-]+)\/data$/);
  if (!mm) return err('Não encontrado.', 404);
  const t = await h.getTenantBySlug(env, mm[1]);
  const cfg = t ? await h.getConfig(env, t.id) : null;
  if (!t || !cfg || cfg.template !== 'afiliado') return err('Página não encontrada.', 404);

  const ctx = await h.currentCtx(env, request);
  if (!ctx) return err('Entre com o seu login.', 401);
  if (t.id !== ctx.account.id && t.parent_id !== ctx.account.id) return err('Esta ferramenta é de outra conta.', 403);

  if (request.method === 'GET') {
    const row = await env.DB.prepare('SELECT data, version, updated_at FROM afiliado_data WHERE tenant_id = ?').bind(t.id).first();
    return json({ version: row ? row.version : 0, updated_at: row ? row.updated_at : null, data: row ? row.data : null });
  }

  if (request.method === 'PUT') {
    const base = Number(request.headers.get('x-base-version'));
    if (!Number.isInteger(base) || base < 0) return err('Versão inválida.');
    const text = await request.text();
    if (text.length > MAX_BYTES) return err('Muitos dados para guardar. Exporte um backup e apague links antigos.', 413);
    const s = text.trim();
    if (s[0] !== '{' || s[s.length - 1] !== '}' || !s.includes('"links"')) return err('Dados inválidos.');
    let r;
    if (base === 0) {
      r = await env.DB.prepare("INSERT INTO afiliado_data (tenant_id, data, version, updated_at) VALUES (?, ?, 1, datetime('now')) ON CONFLICT(tenant_id) DO NOTHING").bind(t.id, s).run();
    } else {
      r = await env.DB.prepare("UPDATE afiliado_data SET data = ?, version = version + 1, updated_at = datetime('now') WHERE tenant_id = ? AND version = ?").bind(s, t.id, base).run();
    }
    if (!r.meta || !r.meta.changes) {
      const cur = await env.DB.prepare('SELECT version FROM afiliado_data WHERE tenant_id = ?').bind(t.id).first();
      return json({ erro: 'Outro aparelho salvou antes.', version: cur ? cur.version : 0 }, 409);
    }
    return json({ ok: true, version: base + 1 });
  }
  return err('Não encontrado.', 404);
}
