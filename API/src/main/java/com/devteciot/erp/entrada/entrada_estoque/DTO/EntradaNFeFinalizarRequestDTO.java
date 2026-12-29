
package com.devteciot.erp.entrada.entrada_estoque.DTO;

import lombok.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;
import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntradaNFeFinalizarRequestDTO {

    @NotBlank(message = "A chave de acesso da NF-e é obrigatória.")
    @Size(min = 44, max = 44,
          message = "A chave de acesso deve possuir 44 caracteres.")
    private String chaveAcesso;

    @NotEmpty(message = "A entrada precisa possuir pelo menos um produto.")
    @Valid
    private List<ItemFinalizarDTO> produtos;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemFinalizarDTO {

        @NotBlank(message = "O código do produto do fornecedor é obrigatório.")
        private String codigoFornecedor;

        @NotNull(message = "Selecione o produto do ERP.")
        @Positive(message = "O ID do produto deve ser positivo.")
        private Long produtoId;

        @NotNull(message = "Informe a quantidade recebida.")
        @PositiveOrZero(message = "A quantidade recebida não pode ser negativa.")
        private Integer quantidadeRecebida;

        private LocalDate dataValidade;
    }
}
