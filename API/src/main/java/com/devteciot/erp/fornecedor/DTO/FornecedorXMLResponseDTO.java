package com.devteciot.erp.fornecedor.DTO;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class FornecedorXMLResponseDTO {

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
}
