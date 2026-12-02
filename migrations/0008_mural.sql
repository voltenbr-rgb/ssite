-- Mural interativo (recados e fotos dos convidados para o telão)
CREATE TABLE IF NOT EXISTS mural_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id INTEGER NOT NULL,
  guest_name TEXT NOT NULL,
  body TEXT NOT NULL,
  photo TEXT,
  photo_w INTEGER,
  photo_h INTEGER,
  status TEXT NOT NULL DEFAULT 'approved',
  favorite INTEGER NOT NULL DEFAULT 0,
  display_seconds INTEGER,
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_mural_tenant ON mural_messages (tenant_id, created_at);
