package com.devteciot.erp.identificacoes.categoria_fornecedores.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CategoriaFornecedorRequestDTO {

    @NotBlank(message = "O nome da categoria é obrigatório")
    @Size(max = 100, message = "O nome deve possuir no máximo 100 caracteres")
    private String nome;

    @Size(max = 500, message = "A descrição deve possuir no máximo 500 caracteres")
    private String descricao;
}
