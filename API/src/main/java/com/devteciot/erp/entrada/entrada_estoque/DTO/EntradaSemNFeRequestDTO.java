
package com.devteciot.erp.entrada.entrada_estoque.DTO;

import com.devteciot.erp.entrada.entrada_estoque.model.EntradaEstoque.MotivoEntrada;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntradaSemNFeRequestDTO {

    private Long fornecedorId;

    @NotNull(message = "O motivo da entrada é obrigatório.")
    private MotivoEntrada motivo;

    @NotEmpty(message = "Informe pelo menos um produto.")
    @Valid
    private List<ItemEntradaDTO> produtos;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemEntradaDTO {

        @NotNull(message = "O produto é obrigatório.")
        @Positive
        private Long produtoId;

        @NotNull(message = "A quantidade é obrigatória.")
        @Positive
        private Integer quantidadeRecebida;

        @NotNull(message = "O valor unitário é obrigatório.")
        @DecimalMin("0.00")
        private BigDecimal valorUnitario;

        private LocalDate dataValidade;
    }
}
