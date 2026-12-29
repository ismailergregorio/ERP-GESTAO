package com.devteciot.erp.funcionarios.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class FuncionarioRequestDTO {

 @NotBlank(message = "Informe o nome do funcionário")
 @Size(max = 150, message = "O nome deve possuir no máximo 150 caracteres")
 private String nome;

 @NotBlank(message = "Informe os três primeiros números do CPF")
 @Pattern(regexp = "\\d{3}", message = "Informe exatamente três números")
 private String cpfPrefixo;

 @NotNull(message = "Informe o departamento")
 private Long departamentoId;
}