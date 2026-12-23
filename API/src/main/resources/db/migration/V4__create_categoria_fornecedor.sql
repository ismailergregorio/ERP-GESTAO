
CREATE TABLE categoria_fornecedor (
    id BIGSERIAL PRIMARY KEY,

    nome VARCHAR(100) NOT NULL,
    descricao VARCHAR(500),

    data_criacao TIMESTAMP NOT NULL,
    data_atualizacao TIMESTAMP,

    ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE UNIQUE INDEX uk_categoria_fornecedor_nome_ativo
ON categoria_fornecedor (LOWER(nome))
WHERE ativo = TRUE;
