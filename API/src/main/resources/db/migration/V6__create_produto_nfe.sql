CREATE TABLE produto_nfe (
    id BIGSERIAL PRIMARY KEY,

    fornecedor_id BIGINT NOT NULL,
    codigo_fornecedor VARCHAR(60) NOT NULL,

    descricao VARCHAR(255) NOT NULL,
    ean VARCHAR(14),
    ncm VARCHAR(8),
    cest VARCHAR(7),
    unidade VARCHAR(10),

    produto_id BIGINT,

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    data_criacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP,

    CONSTRAINT fk_produto_nfe_fornecedor
        FOREIGN KEY (fornecedor_id)
        REFERENCES fornecedores(id),

    CONSTRAINT fk_produto_nfe_produto
        FOREIGN KEY (produto_id)
        REFERENCES produtos(id),

    CONSTRAINT uk_produto_nfe_fornecedor_codigo
        UNIQUE (fornecedor_id, codigo_fornecedor)
);

CREATE INDEX idx_produto_nfe_fornecedor
    ON produto_nfe(fornecedor_id);

CREATE INDEX idx_produto_nfe_produto
    ON produto_nfe(produto_id);

CREATE INDEX idx_produto_nfe_descricao
    ON produto_nfe(descricao);