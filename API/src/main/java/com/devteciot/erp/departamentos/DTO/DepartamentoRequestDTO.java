
package com.devteciot.erp.departamentos.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DepartamentoRequestDTO {

 @NotBlank(message = "O nome do departamento é obrigatório")
 @Size(max = 150, message = "O nome deve possuir no máximo 150 caracteres")
 private String nome;

 @Size(max = 500, message = "A descrição deve possuir no máximo 500 caracteres")
 private String descricao;
}
