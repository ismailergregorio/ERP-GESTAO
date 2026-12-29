-- Permitir fornecedor opcional na entrada de estoque.
ALTER TABLE entrada_estoque
    ALTER COLUMN fornecedor_id DROP NOT NULL;

-- Ajustar coluna motivo para armazenar o enum como texto.
ALTER TABLE entrada_estoque
    ALTER COLUMN motivo TYPE VARCHAR(40)
    USING motivo::VARCHAR(40);