
package com.devteciot.erp.produtos.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ProdutoRequestDTO {

    @NotBlank(message = "O nome do produto é obrigatório")
    @Size(max = 150, message = "O nome deve possuir no máximo 150 caracteres")
    private String nome;

    @NotNull(message = "A categoria é obrigatória")
    private Long idCategoria;

    @NotNull(message = "A quantidade mínima é obrigatória")
    @PositiveOrZero(message = "A quantidade mínima não pode ser negativa")
    private Integer quantMin;

    @NotNull(message = "A quantidade máxima é obrigatória")
    @PositiveOrZero(message = "A quantidade máxima não pode ser negativa")
    private Integer quantMax;

    @NotNull(message = "Informe se o produto possui validade")
    private Boolean possuiValidade;
}
