package com.devteciot.erp.identificacoes.categoria_produto.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoriaRequestProdutoDTO {

 @NotBlank(message = "O nome da categoria é obrigatório.")
 @Size(max = 100, message = "O nome deve possuir no máximo 100 caracteres.")
 private String nome;

 @Size(max = 255, message = "A descrição deve possuir no máximo 255 caracteres.")
 private String descricao;

 private Boolean ativo;
}
