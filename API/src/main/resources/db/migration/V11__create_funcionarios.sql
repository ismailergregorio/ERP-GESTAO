CREATE TABLE funcionarios (
    id BIGSERIAL PRIMARY KEY,

    nome VARCHAR(150) NOT NULL,

    cpf_prefixo VARCHAR(3) NOT NULL,

    departamento_id BIGINT NOT NULL,

    ativo BOOLEAN NOT NULL DEFAULT TRUE,

    data_criacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    data_atualizacao TIMESTAMP,

    CONSTRAINT fk_funcionarios_departamento
        FOREIGN KEY (departamento_id)
        REFERENCES departamentos(id),

    CONSTRAINT chk_funcionario_cpf_prefixo
        CHECK (cpf_prefixo ~ '^[0-9]{3}$')
);

CREATE INDEX idx_funcionarios_departamento
    ON funcionarios(departamento_id);

CREATE INDEX idx_funcionarios_nome
    ON funcionarios(nome);