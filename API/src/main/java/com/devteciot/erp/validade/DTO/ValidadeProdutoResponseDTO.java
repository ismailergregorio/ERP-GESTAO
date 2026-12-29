package com.devteciot.erp.validade.DTO;

import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ValidadeProdutoResponseDTO {

 private Long id;

 private Long produtoId;
 private String produtoNome;

 private Long entradaEstoqueItemId;
 private Long entradaEstoqueId;

 private LocalDate dataValidade;

 private Integer quantidadeInicial;
 private Integer quantidadeDisponivel;

 private LocalDateTime dataCriacao;
}