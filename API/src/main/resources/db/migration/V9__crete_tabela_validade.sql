ALTER TABLE produtos
ADD COLUMN possui_validade BOOLEAN NOT NULL DEFAULT FALSE;


CREATE TABLE validade_produto (
    id BIGSERIAL PRIMARY KEY,

    produto_id BIGINT NOT NULL,

    entrada_estoque_item_id BIGINT NOT NULL UNIQUE,

    data_validade DATE NOT NULL,

    quantidade_inicial INTEGER NOT NULL,

    quantidade_disponivel INTEGER NOT NULL,

    data_criacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_validade_produto
        FOREIGN KEY (produto_id)
        REFERENCES produtos(id),

    CONSTRAINT fk_validade_entrada_item
        FOREIGN KEY (entrada_estoque_item_id)
        REFERENCES entrada_estoque_item(id),

    CONSTRAINT chk_validade_quantidade
        CHECK (
            quantidade_inicial >= 0
            AND quantidade_disponivel >= 0
            AND quantidade_disponivel <= quantidade_inicial
        )
);

CREATE INDEX idx_validade_produto
    ON validade_produto(produto_id);

CREATE INDEX idx_validade_data
    ON validade_produto(data_validade);