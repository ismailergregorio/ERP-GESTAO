package com.devteciot.erp.produtos_nfe.DTO;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProdutoNFeXMLResponseDTO {

    private String documentoFornecedor;
    private String razaoSocialFornecedor;
    private String numeroNota;
    private String serie;
    private String chaveAcesso;
    private List<ItemXMLDTO> produtos;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemXMLDTO {

        private String codigoFornecedor;
        private String descricao;
        private String ean;
        private String ncm;
        private String cest;
        private String cfop;
        private String unidade;

        private BigDecimal quantidade;
        private BigDecimal valorUnitario;
        private BigDecimal valorTotal;
    }
}