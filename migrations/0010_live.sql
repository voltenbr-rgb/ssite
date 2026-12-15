-- Telão de live (TikTok): uma linha por página, com o estado atual do telão
CREATE TABLE IF NOT EXISTS live_rooms (
  tenant_id INTEGER PRIMARY KEY,
  evento_id INTEGER NOT NULL DEFAULT 0,
  config_id INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
