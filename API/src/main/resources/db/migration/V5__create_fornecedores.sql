
CREATE TABLE fornecedores (
    id BIGSERIAL PRIMARY KEY,

    -- Dados fiscais
    documento VARCHAR(14) NOT NULL,
    razao_social VARCHAR(200) NOT NULL,
    nome_fantasia VARCHAR(200),

    inscricao_estadual VARCHAR(30),
    inscricao_municipal VARCHAR(30),

    cnae VARCHAR(10),
    crt INTEGER,

    -- Endereço
    cep VARCHAR(10),
    logradouro VARCHAR(200),
    numero VARCHAR(30),
    complemento VARCHAR(100),
    bairro VARCHAR(100),

    municipio VARCHAR(100),
    codigo_ibge VARCHAR(10),
    uf VARCHAR(2),
    pais VARCHAR(100),

    -- Contato
    telefone VARCHAR(30),
    email VARCHAR(150),
    nome_contato VARCHAR(150),

    -- Categoria
    categoria_id BIGINT,

    -- Controle interno
    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    data_criacao TIMESTAMP NOT NULL,
    data_atualizacao TIMESTAMP,

    CONSTRAINT fk_fornecedor_categoria
        FOREIGN KEY (categoria_id)
        REFERENCES categoria_fornecedor(id)
);

CREATE UNIQUE INDEX uk_fornecedor_documento_ativo
ON fornecedores (documento)
WHERE ativo = TRUE;

CREATE INDEX idx_fornecedor_razao_social
ON fornecedores (razao_social);

CREATE INDEX idx_fornecedor_categoria
ON fornecedores (categoria_id);
