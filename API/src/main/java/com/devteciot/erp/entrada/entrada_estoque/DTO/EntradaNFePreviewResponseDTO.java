
package com.devteciot.erp.entrada.entrada_estoque.DTO;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntradaNFePreviewResponseDTO {

    private String documentoFornecedor;
    private String razaoSocialFornecedor;

    private Long fornecedorId;
    private Boolean fornecedorEncontrado;

    private String numeroNota;
    private String serie;
    private String chaveAcesso;

    private BigDecimal valorTotal;

    private Integer quantidadeItens;

    private Boolean chaveJaImportada;

    private List<ItemPreviewDTO> produtos;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemPreviewDTO {

        private String codigoFornecedor;
        private String descricao;

        private String ean;
        private String ncm;
        private String cest;
        private String cfop;
        private String unidade;

        private BigDecimal quantidadeNota;
        private BigDecimal valorUnitario;
        private BigDecimal valorTotal;

        private Long produtoNFeId;

        private Long produtoId;
        private String produtoNome;

        private Boolean produtoVinculado;
    }
}
