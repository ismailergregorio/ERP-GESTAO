package com.devteciot.erp.funcionarios.DTO;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class FuncionarioResponseDTO {

 private Long id;
 private String nome;
 private String cpfPrefixo;
 private Long departamentoId;
 private String departamentoNome;
 private Boolean ativo;
 private LocalDateTime dataCriacao;
 private LocalDateTime dataAtualizacao;
}