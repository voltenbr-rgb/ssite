-- Demonstrações personalizadas: prévia da página de um possível cliente (nome dele em cima de uma página modelo)
CREATE TABLE IF NOT EXISTS demos (
  code TEXT PRIMARY KEY,
  account_id INTEGER NOT NULL,
  base_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  city TEXT,
  person TEXT,
  views INTEGER NOT NULL DEFAULT 0,
  last_view TEXT,
  converted_slug TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_demos_account ON demos (account_id, created_at);
