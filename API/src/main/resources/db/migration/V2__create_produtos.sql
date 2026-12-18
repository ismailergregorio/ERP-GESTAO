
CREATE TABLE produtos (

    id BIGSERIAL PRIMARY KEY,

    nome VARCHAR(150) NOT NULL,

    id_categoria BIGINT NOT NULL,

    data_criacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    data_atualizacao TIMESTAMP,

    quant_min INTEGER NOT NULL,

    quant_max INTEGER NOT NULL,

    estoque_atual INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT fk_produtos_categoria
        FOREIGN KEY (id_categoria)
        REFERENCES categoria_produto(id),

    CONSTRAINT chk_produtos_quant_min
        CHECK (quant_min >= 0),

    CONSTRAINT chk_produtos_quant_max
        CHECK (quant_max >= quant_min),

    CONSTRAINT chk_produtos_estoque
        CHECK (estoque_atual >= 0)
);

CREATE INDEX idx_produtos_categoria
    ON produtos(id_categoria);

CREATE INDEX idx_produtos_nome
    ON produtos(nome);
