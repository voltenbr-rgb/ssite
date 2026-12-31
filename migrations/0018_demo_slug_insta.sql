-- Prévia com endereço pelo nome da pessoa (lidiane.ssite.com.br) e o Instagram dela
ALTER TABLE demos ADD COLUMN slug TEXT;
ALTER TABLE demos ADD COLUMN instagram TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_demos_slug ON demos (slug) WHERE slug IS NOT NULL;
