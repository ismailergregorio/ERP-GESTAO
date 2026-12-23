
package com.devteciot.erp.entrada.entrada_estoque.DTO;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntradaEstoqueResponseDTO {

    private Long id;

    private String tipoEntrada;

    private Long fornecedorId;
    private String fornecedorNome;
    private String fornecedorDocumento;

    private String numeroNf;
    private String serieNf;
    private String chaveAcesso;

    private LocalDate dataEmissao;

    private BigDecimal valorTotal;

    private Integer quantidadeItens;

    private String motivo;

    private String rateioStatus;

    private LocalDateTime dataCriacao;

    private Boolean ativo;

    private List<EntradaEstoqueItemResponseDTO> itens;
}
