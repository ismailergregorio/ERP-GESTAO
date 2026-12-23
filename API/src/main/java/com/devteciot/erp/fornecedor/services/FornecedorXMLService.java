package com.devteciot.erp.fornecedor.services;

import lombok.extern.slf4j.Slf4j;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;

import com.devteciot.erp.fornecedor.DTO.FornecedorXMLResponseDTO;

import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;

import java.io.InputStream;

@Service
@Slf4j
public class FornecedorXMLService {

 private static final long TAMANHO_MAXIMO = 5 * 1024 * 1024;

 public FornecedorXMLResponseDTO extrairDados(MultipartFile arquivo) {

  if (arquivo == null || arquivo.isEmpty()) {
   throw new ResponseStatusException(
     HttpStatus.BAD_REQUEST,
     "Selecione um arquivo XML.");
  }

  if (arquivo.getSize() > TAMANHO_MAXIMO) {
   throw new ResponseStatusException(
     HttpStatus.BAD_REQUEST,
     "O arquivo XML não pode ultrapassar 5 MB.");
  }

  String nomeArquivo = arquivo.getOriginalFilename();

  if (nomeArquivo == null ||
    !nomeArquivo.toLowerCase().endsWith(".xml")) {

   throw new ResponseStatusException(
     HttpStatus.BAD_REQUEST,
     "O arquivo enviado deve possuir extensão XML.");
  }

  try (InputStream inputStream = arquivo.getInputStream()) {

   DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();

   factory.setNamespaceAware(true);
   factory.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
   factory.setFeature(
     "http://apache.org/xml/features/disallow-doctype-decl",
     true);
   factory.setFeature(
     "http://xml.org/sax/features/external-general-entities",
     false);
   factory.setFeature(
     "http://xml.org/sax/features/external-parameter-entities",
     false);

   factory.setXIncludeAware(false);
   factory.setExpandEntityReferences(false);

   factory.setAttribute(
     XMLConstants.ACCESS_EXTERNAL_DTD,
     "");

   factory.setAttribute(
     XMLConstants.ACCESS_EXTERNAL_SCHEMA,
     "");

   DocumentBuilder builder = factory.newDocumentBuilder();

   Document document = builder.parse(inputStream);

   document.getDocumentElement().normalize();

   // Verifica se é um XML de NF-e
   Element raiz = document.getDocumentElement();

   if (!"nfeProc".equals(raiz.getLocalName())
     && !"NFe".equals(raiz.getLocalName())) {

    throw new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "O XML enviado não corresponde a uma NF-e.");
   }

   Element emitente = obterElemento(raiz, "emit");

   if (emitente == null) {
    throw new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "Não foi possível localizar o emitente no XML.");
   }

   Element endereco = obterElementoFilho(
     emitente,
     "enderEmit");

   if (endereco == null) {
    throw new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "Não foi possível localizar o endereço do emitente.");
   }

   String cnpj = obterTexto(emitente, "CNPJ");
   String cpf = obterTexto(emitente, "CPF");

   String documentoFornecedor = cnpj != null ? cnpj : cpf;

   if (documentoFornecedor == null ||
     documentoFornecedor.isBlank()) {

    throw new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "O XML não contém CNPJ ou CPF do emitente.");
   }

   return FornecedorXMLResponseDTO.builder()

     .documento(documentoFornecedor)

     .razaoSocial(obterTexto(emitente, "xNome"))
     .nomeFantasia(obterTexto(emitente, "xFant"))

     .inscricaoEstadual(obterTexto(emitente, "IE"))
     .inscricaoMunicipal(obterTexto(emitente, "IM"))

     .cnae(obterTexto(emitente, "CNAE"))
     .crt(obterInteiro(emitente, "CRT"))

     .cep(obterTexto(endereco, "CEP"))
     .logradouro(obterTexto(endereco, "xLgr"))
     .numero(obterTexto(endereco, "nro"))
     .complemento(obterTexto(endereco, "xCpl"))
     .bairro(obterTexto(endereco, "xBairro"))

     .municipio(obterTexto(endereco, "xMun"))
     .codigoIbge(obterTexto(endereco, "cMun"))
     .uf(obterTexto(endereco, "UF"))

     .pais(obterTexto(endereco, "xPais"))

     .telefone(obterTexto(endereco, "fone"))

     // Não são campos padrão obrigatórios do emitente na NF-e.
     .email(obterTexto(emitente, "email"))
     .nomeContato(null)

     .build();

  } catch (ResponseStatusException e) {

   throw e;

  } catch (Exception e) {

   log.error("Erro ao processar XML do fornecedor", e);

   throw new ResponseStatusException(
     HttpStatus.BAD_REQUEST,
     "Não foi possível interpretar o XML enviado.");
  }
 }

 private Element obterElemento(
   Element elemento,
   String nome) {

  NodeList lista = elemento.getElementsByTagNameNS("*", nome);

  if (lista.getLength() == 0) {
   return null;
  }

  return (Element) lista.item(0);
 }

 private Element obterElementoFilho(
   Element elemento,
   String nome) {

  NodeList filhos = elemento.getChildNodes();

  for (int i = 0; i < filhos.getLength(); i++) {

   if (filhos.item(i) instanceof Element filho) {

    if (nome.equals(filho.getLocalName())) {
     return filho;
    }
   }
  }

  return null;
 }

 private String obterTexto(
   Element elemento,
   String nome) {

  Element filho = obterElementoFilho(elemento, nome);

  if (filho == null) {
   return null;
  }

  String valor = filho.getTextContent();

  if (valor == null || valor.isBlank()) {
   return null;
  }

  return valor.trim();
 }

 private Integer obterInteiro(
   Element elemento,
   String nome) {

  String valor = obterTexto(elemento, nome);

  if (valor == null) {
   return null;
  }

  try {
   return Integer.valueOf(valor);
  } catch (NumberFormatException e) {
   return null;
  }
 }
}
