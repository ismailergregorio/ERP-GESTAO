
CREATE TABLE entrada_estoque (
    id BIGSERIAL PRIMARY KEY,

    tipo_entrada VARCHAR(20) NOT NULL,
    fornecedor_id BIGINT NOT NULL,

    numero_nf VARCHAR(20),
    serie_nf VARCHAR(10),
    chave_acesso VARCHAR(44) UNIQUE,
    data_emissao DATE,

    valor_total NUMERIC(15, 2) NOT NULL DEFAULT 0,
    quantidade_itens INTEGER NOT NULL DEFAULT 0,

    motivo VARCHAR(500),

    rateio_status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',

    data_criacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_entrada_fornecedor
        FOREIGN KEY (fornecedor_id)
        REFERENCES fornecedores(id),

    CONSTRAINT ck_entrada_tipo
        CHECK (tipo_entrada IN ('COM_NF', 'SEM_NF')),

    CONSTRAINT ck_entrada_rateio
        CHECK (rateio_status IN ('PENDENTE', 'REALIZADO'))
);

CREATE INDEX idx_entrada_fornecedor
    ON entrada_estoque(fornecedor_id);

CREATE INDEX idx_entrada_data
    ON entrada_estoque(data_emissao);


CREATE TABLE entrada_estoque_item (
    id BIGSERIAL PRIMARY KEY,

    entrada_id BIGINT NOT NULL,
    produto_id BIGINT NOT NULL,
    produto_nfe_id BIGINT,

    codigo_fornecedor VARCHAR(60),
    descricao_nota VARCHAR(255) NOT NULL,

    quantidade_nota INTEGER NOT NULL,
    quantidade_recebida INTEGER NOT NULL,

    unidade VARCHAR(10),

    valor_unitario NUMERIC(15, 4) NOT NULL DEFAULT 0,
    valor_total NUMERIC(15, 2) NOT NULL DEFAULT 0,

    cfop VARCHAR(10),
    ncm VARCHAR(8),

    CONSTRAINT fk_item_entrada
        FOREIGN KEY (entrada_id)
        REFERENCES entrada_estoque(id),

    CONSTRAINT fk_item_produto
        FOREIGN KEY (produto_id)
        REFERENCES produtos(id),

    CONSTRAINT fk_item_produto_nfe
        FOREIGN KEY (produto_nfe_id)
        REFERENCES produto_nfe(id),

    CONSTRAINT ck_item_quantidade_nota
        CHECK (quantidade_nota >= 0),

    CONSTRAINT ck_item_quantidade_recebida
        CHECK (quantidade_recebida >= 0)
);

CREATE INDEX idx_item_entrada
    ON entrada_estoque_item(entrada_id);

CREATE INDEX idx_item_produto
    ON entrada_estoque_item(produto_id);


CREATE TABLE movimentacao_estoque (
    id BIGSERIAL PRIMARY KEY,

    produto_id BIGINT NOT NULL,
    entrada_id BIGINT NOT NULL,
    entrada_item_id BIGINT NOT NULL,

    tipo_movimentacao VARCHAR(20) NOT NULL,

    quantidade INTEGER NOT NULL,
    saldo_anterior INTEGER NOT NULL,
    saldo_posterior INTEGER NOT NULL,

    data_movimentacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_movimentacao_produto
        FOREIGN KEY (produto_id)
        REFERENCES produtos(id),

    CONSTRAINT fk_movimentacao_entrada
        FOREIGN KEY (entrada_id)
        REFERENCES entrada_estoque(id),

    CONSTRAINT fk_movimentacao_item
        FOREIGN KEY (entrada_item_id)
        REFERENCES entrada_estoque_item(id),

    CONSTRAINT ck_movimentacao_tipo
        CHECK (tipo_movimentacao IN ('ENTRADA', 'SAIDA', 'AJUSTE')),

    CONSTRAINT ck_movimentacao_quantidade
        CHECK (quantidade >= 0)
);

CREATE INDEX idx_movimentacao_produto
    ON movimentacao_estoque(produto_id);

CREATE INDEX idx_movimentacao_entrada
    ON movimentacao_estoque(entrada_id);
