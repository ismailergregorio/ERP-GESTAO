
package com.devteciot.erp.produtos.DTO;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ProdutoResponseDTO {

    private Long id;

    private String nome;

    private Long idCategoria;

    private String nomeCategoria;

    private LocalDateTime dataCriacao;

    private LocalDateTime dataAtualizacao;

    private Integer quantMin;

    private Integer quantMax;

    private Integer estoqueAtual;

    private Boolean possuiValidade;

    private Boolean ativo;
}
