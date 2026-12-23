package com.devteciot.erp.produtos_nfe.services;

import com.devteciot.erp.produtos_nfe.DTO.ProdutoNFeXMLResponseDTO;
import com.devteciot.erp.produtos_nfe.DTO.ProdutoNFeXMLResponseDTO.ItemXMLDTO;

import lombok.extern.slf4j.Slf4j;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import org.w3c.dom.*;

import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;

import java.io.InputStream;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
public class ProdutoNFeXMLService {

    private static final long TAMANHO_MAXIMO = 5 * 1024 * 1024;

    public ProdutoNFeXMLResponseDTO lerXML(MultipartFile arquivo) {

        validarArquivo(arquivo);

        try (InputStream input = arquivo.getInputStream()) {

            DocumentBuilderFactory factory =
                DocumentBuilderFactory.newInstance();

            factory.setNamespaceAware(true);
            factory.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
            factory.setFeature(
                "http://apache.org/xml/features/disallow-doctype-decl", true
            );
            factory.setFeature(
                "http://xml.org/sax/features/external-general-entities", false
            );
            factory.setFeature(
                "http://xml.org/sax/features/external-parameter-entities", false
            );

            factory.setXIncludeAware(false);
            factory.setExpandEntityReferences(false);
            factory.setAttribute(XMLConstants.ACCESS_EXTERNAL_DTD, "");
            factory.setAttribute(XMLConstants.ACCESS_EXTERNAL_SCHEMA, "");

            DocumentBuilder builder = factory.newDocumentBuilder();

            Document document = builder.parse(input);

            Element raiz = document.getDocumentElement();

            // Aceita XML NFe e nfeProc.
            Element nfe = "NFe".equals(nomeElemento(raiz))
                ? raiz
                : primeiroElemento(raiz, "NFe");

            if (nfe == null) {
                throw new IllegalArgumentException(
                    "O XML não contém uma estrutura NF-e válida."
                );
            }

            Element infNFe = primeiroElemento(nfe, "infNFe");

            if (infNFe == null) {
                throw new IllegalArgumentException(
                    "Não foi possível localizar os dados da NF-e."
                );
            }

            Element emit = filho(infNFe, "emit");
            Element ide = filho(infNFe, "ide");

            if (emit == null || ide == null) {
                throw new IllegalArgumentException(
                    "Dados do emitente ou identificação da NF-e não encontrados."
                );
            }

            String documentoFornecedor = primeiroTexto(
                emit, "CNPJ", "CPF"
            );

            if (documentoFornecedor == null) {
                throw new IllegalArgumentException(
                    "Documento do fornecedor não encontrado no XML."
                );
            }

            String chave = infNFe.getAttribute("Id");

            if (chave != null && chave.startsWith("NFe")) {
                chave = chave.substring(3);
            }

            List<ItemXMLDTO> produtos = extrairProdutos(infNFe);

            if (produtos.isEmpty()) {
                throw new IllegalArgumentException(
                    "A NF-e não possui produtos."
                );
            }

            return ProdutoNFeXMLResponseDTO.builder()
                .documentoFornecedor(documentoFornecedor)
                .razaoSocialFornecedor(texto(emit, "xNome"))
                .numeroNota(texto(ide, "nNF"))
                .serie(texto(ide, "serie"))
                .chaveAcesso(chave)
                .produtos(produtos)
                .build();

        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            log.error("Erro ao interpretar XML da NF-e", e);

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Não foi possível interpretar o XML da NF-e."
            );
        }
    }

    private List<ItemXMLDTO> extrairProdutos(Element infNFe) {

        List<ItemXMLDTO> produtos = new ArrayList<>();

        NodeList detalhes = infNFe.getElementsByTagNameNS("*", "det");

        for (int i = 0; i < detalhes.getLength(); i++) {

            Element det = (Element) detalhes.item(i);
            Element prod = filho(det, "prod");

            if (prod == null) {
                continue;
            }

            String ean = texto(prod, "cEAN");

            if ("SEM GTIN".equalsIgnoreCase(ean)) {
                ean = null;
            }

            produtos.add(ItemXMLDTO.builder()
                .codigoFornecedor(texto(prod, "cProd"))
                .descricao(texto(prod, "xProd"))
                .ean(ean)
                .ncm(texto(prod, "NCM"))
                .cest(texto(prod, "CEST"))
                .cfop(texto(prod, "CFOP"))
                .unidade(texto(prod, "uCom"))
                .quantidade(decimal(prod, "qCom"))
                .valorUnitario(decimal(prod, "vUnCom"))
                .valorTotal(decimal(prod, "vProd"))
                .build());
        }

        return produtos;
    }

    private void validarArquivo(MultipartFile arquivo) {

        if (arquivo == null || arquivo.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Selecione um arquivo XML."
            );
        }

        if (arquivo.getSize() > TAMANHO_MAXIMO) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "O XML não pode ultrapassar 5 MB."
            );
        }

        String nome = arquivo.getOriginalFilename();

        if (nome == null || !nome.toLowerCase().endsWith(".xml")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "O arquivo enviado deve possuir extensão XML."
            );
        }
    }

    private Element primeiroElemento(Element pai, String nome) {
        NodeList lista = pai.getElementsByTagNameNS("*", nome);
        return lista.getLength() > 0
            ? (Element) lista.item(0)
            : null;
    }

    private Element filho(Element pai, String nome) {

        NodeList filhos = pai.getChildNodes();

        for (int i = 0; i < filhos.getLength(); i++) {

            Node node = filhos.item(i);

            if (node instanceof Element elemento
                    && nome.equals(nomeElemento(elemento))) {
                return elemento;
            }
        }

        return null;
    }

    private String nomeElemento(Element elemento) {
        String nome = elemento.getLocalName();
        return nome != null ? nome : elemento.getTagName();
    }

    private String texto(Element pai, String nome) {

        Element elemento = filho(pai, nome);

        if (elemento == null) {
            return null;
        }

        String valor = elemento.getTextContent();

        return valor == null || valor.isBlank()
            ? null
            : valor.trim();
    }

    private String primeiroTexto(Element pai, String... nomes) {

        for (String nome : nomes) {
            String valor = texto(pai, nome);

            if (valor != null) {
                return valor;
            }
        }

        return null;
    }

    private BigDecimal decimal(Element pai, String nome) {

        String valor = texto(pai, nome);

        if (valor == null) {
            return null;
        }

        try {
            return new BigDecimal(valor);
        } catch (NumberFormatException e) {
            return null;
        }
    }
}