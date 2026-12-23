
package com.devteciot.erp.entrada.entrada_estoque.DTO;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntradaEstoqueItemResponseDTO {

    private Long id;

    private Long produtoId;
    private String produtoNome;

    private Long produtoNFeId;

    private String codigoFornecedor;
    private String descricaoNota;

    private Integer quantidadeNota;
    private Integer quantidadeRecebida;

    private String unidade;

    private BigDecimal valorUnitario;
    private BigDecimal valorTotal;

    private String cfop;
    private String ncm;
}
