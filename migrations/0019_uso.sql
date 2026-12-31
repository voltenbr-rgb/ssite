-- Uso do sistema por dia (UTC, igual ao limite da Cloudflare): quantas requisições o Worker recebeu
CREATE TABLE IF NOT EXISTS usage_daily (
  day TEXT PRIMARY KEY,
  req INTEGER NOT NULL DEFAULT 0
);
