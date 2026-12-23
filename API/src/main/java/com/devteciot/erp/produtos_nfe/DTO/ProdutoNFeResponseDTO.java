package com.devteciot.erp.produtos_nfe.DTO;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProdutoNFeResponseDTO {

    private Long id;

    private Long fornecedorId;
    private String razaoSocialFornecedor;

    private String codigoFornecedor;
    private String descricao;

    private String ean;
    private String ncm;
    private String cest;
    private String unidade;

    private Long produtoId;

    private Boolean ativo;

    private LocalDateTime dataCriacao;
    private LocalDateTime dataAtualizacao;
}