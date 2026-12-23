package com.devteciot.erp.fornecedor.DTO;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class FornecedorResponseDTO {

    private Long id;

    private String documento;

    private String razaoSocial;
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
    private String email;
    private String nomeContato;

    private Long categoriaId;
    private String categoriaNome;

    private Boolean ativo;

    private LocalDateTime dataCriacao;
    private LocalDateTime dataAtualizacao;
}
