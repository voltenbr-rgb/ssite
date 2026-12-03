-- Vitrine da página de apresentação: 0 = não aparece; 1, 2, 3… = ordem em que aparece
ALTER TABLE tenants ADD COLUMN showcase INTEGER NOT NULL DEFAULT 0;
