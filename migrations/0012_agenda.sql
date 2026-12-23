-- Agenda nova: dias bloqueados (folga, férias) e de onde veio o agendamento (página ou link direto)
CREATE TABLE IF NOT EXISTS booking_blocks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id INTEGER NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  reason TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_blocks_tenant ON booking_blocks (tenant_id, end_date);
ALTER TABLE bookings ADD COLUMN source TEXT;
