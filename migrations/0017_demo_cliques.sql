-- Prévias: cliques no Instagram do vendedor e no botão "Quero a minha"
ALTER TABLE demos ADD COLUMN ig_clicks INTEGER NOT NULL DEFAULT 0;
ALTER TABLE demos ADD COLUMN want_clicks INTEGER NOT NULL DEFAULT 0;
