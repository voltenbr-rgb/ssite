-- Preço combinado por conta (o valor que ela paga no período do plano dela).
-- Vazio = preço da tabela atual. Quem já tinha conta antes do reajuste de 27/12/2026 fica com o valor antigo.
ALTER TABLE tenants ADD COLUMN price REAL;
UPDATE tenants SET price = CASE plan WHEN 'anual' THEN 399 ELSE 39.9 END WHERE parent_id IS NULL;
