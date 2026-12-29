
package com.devteciot.erp.departamentos.DTO;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DepartamentoResponseDTO {

 private Long id;
 private String nome;
 private String descricao;
 private Boolean ativo;
 private LocalDateTime dataCriacao;
 private LocalDateTime dataAtualizacao;
}
