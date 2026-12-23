package com.devteciot.erp.fornecedor.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import lombok.Data;

@Data
public class FornecedorRequestDTO {

    @NotBlank(message = "O documento é obrigatório")
    @Size(max = 14)
    private String documento;

    @NotBlank(message = "A razão social é obrigatória")
    @Size(max = 200)
    private String razaoSocial;

    @Size(max = 200)
    private String nomeFantasia;

    private String inscricaoEstadual;
    private String inscricaoMunicipal;
    private String cnae;
    private Integer crt;

    private String cep;
    private String logradouro;
    private String numero;
    private String complemento;
    private String bairro;

    private String municipio;
    private String codigoIbge;
    private String uf;
    private String pais;

    private String telefone;

    @Email(message = "Informe um e-mail válido")
    private String email;

    private String nomeContato;

    @NotNull(message = "A categoria do fornecedor é obrigatória")
    private Long categoriaId;
}
