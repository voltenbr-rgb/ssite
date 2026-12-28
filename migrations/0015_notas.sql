-- Anotações por conta (ex.: mensagens prontas de prospecção do dono do S-Site em ssite.com.br/mensagens)
CREATE TABLE IF NOT EXISTS account_notes (
  account_id INTEGER NOT NULL,
  key TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (account_id, key)
);
