-- Ferramenta de afiliado: os dados (nichos, subcategorias, links e histórico) de cada página,
-- guardados num cantinho próprio para aparecerem igual no computador e no celular.
CREATE TABLE IF NOT EXISTS afiliado_data (
  tenant_id INTEGER PRIMARY KEY,
  data TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
