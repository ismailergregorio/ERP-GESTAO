
package com.devteciot.erp.entrada.entrada_estoque.services;

import com.devteciot.erp.entrada.entrada_estoque.DTO.EntradaNFePreviewResponseDTO;
import com.devteciot.erp.entrada.entrada_estoque.DTO.EntradaEstoqueItemResponseDTO;
import com.devteciot.erp.entrada.entrada_estoque.DTO.EntradaEstoqueResponseDTO;
import com.devteciot.erp.entrada.entrada_estoque.DTO.EntradaNFeFinalizarRequestDTO;
import com.devteciot.erp.entrada.entrada_estoque.model.EntradaEstoque;
import com.devteciot.erp.entrada.entrada_estoque.model.EntradaEstoqueItem;
import com.devteciot.erp.entrada.entrada_estoque.model.MovimentacaoEstoque;
import com.devteciot.erp.entrada.entrada_estoque.repository.EntradaEstoqueRepository;
import com.devteciot.erp.entrada.entrada_estoque.repository.MovimentacaoEstoqueRepository;
import com.devteciot.erp.fornecedor.model.Fornecedor;
import com.devteciot.erp.fornecedor.repository.FornecedorRepository;
import com.devteciot.erp.produtos.model.Produto;
import com.devteciot.erp.produtos.repository.ProdutoRepository;
import com.devteciot.erp.produtos_nfe.model.ProdutoNFe;
import com.devteciot.erp.produtos_nfe.repository.ProdutoNFeRepository;
import com.devteciot.erp.produtos_nfe.services.ProdutoNFeXMLService;
import com.devteciot.erp.produtos_nfe.DTO.ProdutoNFeXMLResponseDTO;
import com.devteciot.erp.produtos_nfe.DTO.ProdutoNFeXMLResponseDTO.ItemXMLDTO;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EntradaEstoqueService {

 private final ProdutoNFeXMLService xmlService;
 private final EntradaEstoqueRepository entradaRepository;
 private final MovimentacaoEstoqueRepository movimentacaoRepository;
 private final ProdutoNFeRepository produtoNFeRepository;
 private final ProdutoRepository produtoRepository;
 private final FornecedorRepository fornecedorRepository;

 // =========================================================
 // PRÉVIA DA NF-e
 // =========================================================

 @Transactional(readOnly = true)
 public EntradaNFePreviewResponseDTO preview(MultipartFile arquivo) {

  ProdutoNFeXMLResponseDTO xml = xmlService.lerXML(arquivo);

  String documento = normalizarDocumento(
    xml.getDocumentoFornecedor());

  Fornecedor fornecedor = fornecedorRepository
    .findByDocumentoAndAtivoTrue(documento)
    .orElse(null);

  boolean chaveJaImportada = entradaRepository.existsByChaveAcesso(xml.getChaveAcesso());

  List<EntradaNFePreviewResponseDTO.ItemPreviewDTO> itens = new ArrayList<>();

  BigDecimal valorTotal = BigDecimal.ZERO;

  for (ItemXMLDTO item : xml.getProdutos()) {

   ProdutoNFe produtoNFe = null;
   Produto produto = null;

   if (fornecedor != null) {

    produtoNFe = produtoNFeRepository
      .findByFornecedor_IdAndCodigoFornecedor(
        fornecedor.getId(),
        item.getCodigoFornecedor())
      .orElse(null);

    if (produtoNFe != null
      && Boolean.TRUE.equals(produtoNFe.getAtivo())
      && produtoNFe.getProduto() != null
      && Boolean.TRUE.equals(
        produtoNFe.getProduto().getAtivo())) {

     produto = produtoNFe.getProduto();
    }
   }

   if (item.getValorTotal() != null) {
    valorTotal = valorTotal.add(item.getValorTotal());
   }

   itens.add(
     EntradaNFePreviewResponseDTO.ItemPreviewDTO.builder()
       .codigoFornecedor(item.getCodigoFornecedor())
       .descricao(item.getDescricao())
       .ean(item.getEan())
       .ncm(item.getNcm())
       .cest(item.getCest())
       .cfop(item.getCfop())
       .unidade(item.getUnidade())
       .quantidadeNota(item.getQuantidade())
       .valorUnitario(item.getValorUnitario())
       .valorTotal(item.getValorTotal())
       .produtoNFeId(
         produtoNFe != null ? produtoNFe.getId() : null)
       .produtoId(
         produto != null ? produto.getId() : null)
       .produtoNome(
         produto != null ? produto.getNome() : null)
       .produtoVinculado(produto != null)
       .build());
  }

  return EntradaNFePreviewResponseDTO.builder()
    .documentoFornecedor(documento)
    .razaoSocialFornecedor(xml.getRazaoSocialFornecedor())
    .fornecedorId(
      fornecedor != null ? fornecedor.getId() : null)
    .fornecedorEncontrado(fornecedor != null)
    .numeroNota(xml.getNumeroNota())
    .serie(xml.getSerie())
    .chaveAcesso(xml.getChaveAcesso())
    .valorTotal(valorTotal)
    .quantidadeItens(itens.size())
    .chaveJaImportada(chaveJaImportada)
    .produtos(itens)
    .build();
 }

 // =========================================================
 // FINALIZAÇÃO DA ENTRADA
 // =========================================================

 @Transactional
 public EntradaEstoque finalizar(
   MultipartFile arquivo,
   EntradaNFeFinalizarRequestDTO request) {

  ProdutoNFeXMLResponseDTO xml = xmlService.lerXML(arquivo);

  // Confere se a chave enviada corresponde ao XML.
  if (!xml.getChaveAcesso().equals(request.getChaveAcesso())) {
   throw new ResponseStatusException(
     HttpStatus.BAD_REQUEST,
     "A chave de acesso informada não corresponde ao XML.");
  }

  // Impede duplicidade da NF-e.
  if (entradaRepository.existsByChaveAcesso(xml.getChaveAcesso())) {
   throw new ResponseStatusException(
     HttpStatus.CONFLICT,
     "Esta NF-e já foi registrada no estoque.");
  }

  String documento = normalizarDocumento(
    xml.getDocumentoFornecedor());

  Fornecedor fornecedor = fornecedorRepository
    .findByDocumentoAndAtivoTrue(documento)
    .orElseThrow(() -> new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "Fornecedor não encontrado ou inativo."));

  if (request.getProdutos() == null
    || request.getProdutos().size() != xml.getProdutos().size()) {
   throw new ResponseStatusException(
     HttpStatus.BAD_REQUEST,
     "A quantidade de itens informados não corresponde à NF-e.");
  }

  BigDecimal valorTotal = BigDecimal.ZERO;

  for (ItemXMLDTO item : xml.getProdutos()) {
   if (item.getValorTotal() != null) {
    valorTotal = valorTotal.add(item.getValorTotal());
   }
  }

  EntradaEstoque entrada = EntradaEstoque.builder()
    .tipoEntrada(EntradaEstoque.TipoEntrada.COM_NF)
    .fornecedor(fornecedor)
    .numeroNf(xml.getNumeroNota())
    .serieNf(xml.getSerie())
    .chaveAcesso(xml.getChaveAcesso())
    .valorTotal(valorTotal)
    .quantidadeItens(xml.getProdutos().size())
    .rateioStatus(EntradaEstoque.RateioStatus.PENDENTE)
    .ativo(true)
    .build();

  Set<String> codigosProcessados = new HashSet<>();

  for (ItemXMLDTO itemXML : xml.getProdutos()) {

   EntradaNFeFinalizarRequestDTO.ItemFinalizarDTO itemRequest = request.getProdutos().stream()
     .filter(item -> item.getCodigoFornecedor().equals(
       itemXML.getCodigoFornecedor()))
     .findFirst()
     .orElseThrow(() -> new ResponseStatusException(
       HttpStatus.BAD_REQUEST,
       "Produto não informado: "
         + itemXML.getCodigoFornecedor()));

   if (!codigosProcessados.add(itemXML.getCodigoFornecedor())) {
    throw new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "Existem códigos de fornecedor repetidos na NF-e. "
        + "É necessário identificar os itens individualmente.");
   }

   Integer quantidadeNota = converterQuantidade(
     itemXML.getQuantidade());

   if (quantidadeNota == null) {
    throw new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "Quantidade da nota inválida para o produto: "
        + itemXML.getCodigoFornecedor());
   }

   Produto produto = produtoRepository
     .findByIdAndAtivoTrue(itemRequest.getProdutoId())
     .orElseThrow(() -> new ResponseStatusException(
       HttpStatus.BAD_REQUEST,
       "Produto do ERP não encontrado ou inativo. ID: "
         + itemRequest.getProdutoId()));

   Integer quantidadeRecebida = itemRequest.getQuantidadeRecebida();

   if (quantidadeRecebida == null || quantidadeRecebida < 0) {
    throw new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "Quantidade recebida inválida para o produto: "
        + itemXML.getCodigoFornecedor());
   }

   ProdutoNFe produtoNFe = produtoNFeRepository
     .findByFornecedor_IdAndCodigoFornecedor(
       fornecedor.getId(),
       itemXML.getCodigoFornecedor())
     .orElseGet(() -> ProdutoNFe.builder()
       .fornecedor(fornecedor)
       .codigoFornecedor(itemXML.getCodigoFornecedor())
       .descricao(itemXML.getDescricao())
       .ean(itemXML.getEan())
       .ncm(itemXML.getNcm())
       .cest(itemXML.getCest())
       .unidade(itemXML.getUnidade())
       .ativo(true)
       .build());

   // Mantém o vínculo do produto da NF-e com o ERP.
   produtoNFe.setProduto(produto);
   produtoNFe.setAtivo(true);

   produtoNFeRepository.save(produtoNFe);

   EntradaEstoqueItem item = EntradaEstoqueItem.builder()
     .entrada(entrada)
     .produto(produto)
     .produtoNFe(produtoNFe)
     .codigoFornecedor(itemXML.getCodigoFornecedor())
     .descricaoNota(itemXML.getDescricao())
     .quantidadeNota(quantidadeNota)
     .quantidadeRecebida(quantidadeRecebida)
     .unidade(itemXML.getUnidade())
     .valorUnitario(itemXML.getValorUnitario())
     .valorTotal(itemXML.getValorTotal())
     .cfop(itemXML.getCfop())
     .ncm(itemXML.getNcm())
     .build();

   entrada.getItens().add(item);
  }

  // Persiste cabeçalho e itens através do cascade.
  entrada = entradaRepository.saveAndFlush(entrada);

  // Atualiza estoque e registra movimentações.
  List<MovimentacaoEstoque> movimentacoes = new ArrayList<>();

  for (EntradaEstoqueItem item : entrada.getItens()) {

   Produto produto = item.getProduto();

   Integer saldoAnterior = produto.getEstoqueAtual() == null
     ? 0
     : produto.getEstoqueAtual();

   Integer quantidade = item.getQuantidadeRecebida();

   Integer saldoPosterior = Math.addExact(
     saldoAnterior,
     quantidade);

   produto.setEstoqueAtual(saldoPosterior);

   produtoRepository.save(produto);

   MovimentacaoEstoque movimentacao = MovimentacaoEstoque.builder()
     .produto(produto)
     .entrada(entrada)
     .entradaItem(item)
     .tipoMovimentacao(
       MovimentacaoEstoque.TipoMovimentacao.ENTRADA)
     .quantidade(quantidade)
     .saldoAnterior(saldoAnterior)
     .saldoPosterior(saldoPosterior)
     .build();

   movimentacoes.add(movimentacao);
  }

  movimentacaoRepository.saveAll(movimentacoes);

  return entrada;
 }

 // =========================================================
 // MÉTODOS AUXILIARES
 // =========================================================

 private String normalizarDocumento(String documento) {

  if (documento == null) {
   throw new ResponseStatusException(
     HttpStatus.BAD_REQUEST,
     "Documento do fornecedor não informado.");
  }

  return documento.replaceAll("\\D", "");
 }

 private Integer converterQuantidade(BigDecimal quantidade) {

  if (quantidade == null) {
   return null;
  }

  try {
   return quantidade.setScale(0, RoundingMode.UNNECESSARY)
     .intValueExact();
  } catch (ArithmeticException e) {
   return null;
  }
 }

 // =========================================================
 // LISTAR ENTRADAS
 // =========================================================

 @Transactional(readOnly = true)
 public List<EntradaEstoqueResponseDTO> listarEntradas() {

  return entradaRepository
    .findAllByAtivoTrueOrderByDataCriacaoDesc()
    .stream()
    .map(this::converterParaResponse)
    .collect(Collectors.toList());
 }

 // =========================================================
 // BUSCAR ENTRADA POR ID
 // =========================================================

 @Transactional(readOnly = true)
 public EntradaEstoqueResponseDTO buscarPorId(Long id) {

  EntradaEstoque entrada = entradaRepository.findById(id)
    .filter(e -> Boolean.TRUE.equals(e.getAtivo()))
    .orElseThrow(() -> new ResponseStatusException(
      HttpStatus.NOT_FOUND,
      "Entrada de estoque não encontrada."));

  return converterParaResponse(entrada);
 }

 // =========================================================
 // LISTAR ITENS DA ENTRADA
 // =========================================================

 @Transactional(readOnly = true)
 public List<EntradaEstoqueItemResponseDTO> listarItens(Long entradaId) {

  EntradaEstoque entrada = entradaRepository.findById(entradaId)
    .filter(e -> Boolean.TRUE.equals(e.getAtivo()))
    .orElseThrow(() -> new ResponseStatusException(
      HttpStatus.NOT_FOUND,
      "Entrada de estoque não encontrada."));

  return entrada.getItens()
    .stream()
    .map(this::converterItemParaResponse)
    .collect(Collectors.toList());
 }

 // =========================================================
 // CONVERTER ENTRADA PARA DTO
 // =========================================================

 private EntradaEstoqueResponseDTO converterParaResponse(
   EntradaEstoque entrada) {

  List<EntradaEstoqueItemResponseDTO> itens = entrada.getItens()
    .stream()
    .map(this::converterItemParaResponse)
    .collect(Collectors.toList());

  return EntradaEstoqueResponseDTO.builder()
    .id(entrada.getId())
    .tipoEntrada(entrada.getTipoEntrada().name())
    .fornecedorId(entrada.getFornecedor().getId())
    .fornecedorNome(entrada.getFornecedor().getRazaoSocial())
    .fornecedorDocumento(entrada.getFornecedor().getDocumento())
    .numeroNf(entrada.getNumeroNf())
    .serieNf(entrada.getSerieNf())
    .chaveAcesso(entrada.getChaveAcesso())
    .dataEmissao(entrada.getDataEmissao())
    .valorTotal(entrada.getValorTotal())
    .quantidadeItens(entrada.getQuantidadeItens())
    .motivo(entrada.getMotivo())
    .rateioStatus(entrada.getRateioStatus().name())
    .dataCriacao(entrada.getDataCriacao())
    .ativo(entrada.getAtivo())
    .itens(itens)
    .build();
 }

 // =========================================================
 // CONVERTER ITEM PARA DTO
 // =========================================================

 private EntradaEstoqueItemResponseDTO converterItemParaResponse(
   EntradaEstoqueItem item) {

  return EntradaEstoqueItemResponseDTO.builder()
    .id(item.getId())
    .produtoId(item.getProduto().getId())
    .produtoNome(item.getProduto().getNome())
    .produtoNFeId(
      item.getProdutoNFe() != null
        ? item.getProdutoNFe().getId()
        : null)
    .codigoFornecedor(item.getCodigoFornecedor())
    .descricaoNota(item.getDescricaoNota())
    .quantidadeNota(item.getQuantidadeNota())
    .quantidadeRecebida(item.getQuantidadeRecebida())
    .unidade(item.getUnidade())
    .valorUnitario(item.getValorUnitario())
    .valorTotal(item.getValorTotal())
    .cfop(item.getCfop())
    .ncm(item.getNcm())
    .build();
 }

 // =========================================================
 // ATUALIZAR ENTRADA
 // =========================================================

 @Transactional
 public EntradaEstoqueResponseDTO atualizar(
   Long id,
   EntradaNFeFinalizarRequestDTO request) {

  EntradaEstoque entrada = entradaRepository.findById(id)
    .filter(e -> Boolean.TRUE.equals(e.getAtivo()))
    .orElseThrow(() -> new ResponseStatusException(
      HttpStatus.NOT_FOUND,
      "Entrada não encontrada ou já cancelada."));

  if (request.getProdutos() == null || request.getProdutos().isEmpty()) {
   throw new ResponseStatusException(
     HttpStatus.BAD_REQUEST,
     "Informe os produtos da entrada.");
  }

  // Monta um mapa para localizar cada item pelo código do fornecedor.
  Map<String, EntradaNFeFinalizarRequestDTO.ItemFinalizarDTO> itensRequest = new HashMap<>();

  for (EntradaNFeFinalizarRequestDTO.ItemFinalizarDTO itemRequest : request.getProdutos()) {

   if (itemRequest.getCodigoFornecedor() == null
     || itemRequest.getCodigoFornecedor().isBlank()) {
    throw new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "Código do fornecedor não informado.");
   }

   if (itensRequest.put(
     itemRequest.getCodigoFornecedor(),
     itemRequest) != null) {

    throw new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "Existem códigos de fornecedor repetidos na atualização.");
   }
  }

  if (itensRequest.size() != entrada.getItens().size()) {
   throw new ResponseStatusException(
     HttpStatus.BAD_REQUEST,
     "A quantidade de itens informados não corresponde à entrada.");
  }

  // 1. Reverte as quantidades anteriormente adicionadas ao estoque.
  for (EntradaEstoqueItem item : entrada.getItens()) {

   Integer quantidadeAnterior = item.getQuantidadeRecebida() == null
     ? 0
     : item.getQuantidadeRecebida();

   if (quantidadeAnterior > 0) {
    movimentarEstoque(
      entrada,
      item,
      item.getProduto(),
      quantidadeAnterior,
      MovimentacaoEstoque.TipoMovimentacao.SAIDA);
   }
  }

  // 2. Atualiza os itens e aplica as novas quantidades.
  for (EntradaEstoqueItem item : entrada.getItens()) {

   EntradaNFeFinalizarRequestDTO.ItemFinalizarDTO itemRequest = itensRequest.get(item.getCodigoFornecedor());

   if (itemRequest == null) {
    throw new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "Item não encontrado: " + item.getCodigoFornecedor());
   }

   if (itemRequest.getQuantidadeRecebida() == null
     || itemRequest.getQuantidadeRecebida() < 0) {
    throw new ResponseStatusException(
      HttpStatus.BAD_REQUEST,
      "Quantidade recebida inválida para o produto: "
        + item.getCodigoFornecedor());
   }

   Produto novoProduto = produtoRepository
     .findByIdAndAtivoTrue(itemRequest.getProdutoId())
     .orElseThrow(() -> new ResponseStatusException(
       HttpStatus.BAD_REQUEST,
       "Produto não encontrado ou inativo. ID: "
         + itemRequest.getProdutoId()));

   // Atualiza o vínculo do produto da NF-e com o produto ERP.
   ProdutoNFe produtoNFe = null;

   if (item.getProdutoNFe() != null) {

    produtoNFe = item.getProdutoNFe();

   } else if (entrada.getFornecedor() != null) {

    produtoNFe = produtoNFeRepository
      .findByFornecedor_IdAndCodigoFornecedor(
        entrada.getFornecedor().getId(),
        item.getCodigoFornecedor())
      .orElseGet(() -> ProdutoNFe.builder()
        .fornecedor(entrada.getFornecedor())
        .codigoFornecedor(item.getCodigoFornecedor())
        .descricao(item.getDescricaoNota())
        .unidade(item.getUnidade())
        .ativo(true)
        .build());
   }

   if (produtoNFe != null) {
    produtoNFe.setProduto(novoProduto);
    produtoNFe.setAtivo(true);
    produtoNFeRepository.save(produtoNFe);
   }

   item.setProduto(novoProduto);
   item.setProdutoNFe(produtoNFe);
   item.setQuantidadeRecebida(itemRequest.getQuantidadeRecebida());

   // Aplica a nova quantidade ao estoque.
   if (itemRequest.getQuantidadeRecebida() > 0) {
    movimentarEstoque(
      entrada,
      item,
      novoProduto,
      itemRequest.getQuantidadeRecebida(),
      MovimentacaoEstoque.TipoMovimentacao.ENTRADA);
   }
  }

  entradaRepository.save(entrada);

  return converterParaResponse(entrada);
 }

 // =========================================================
 // CANCELAR ENTRADA
 // =========================================================

 @Transactional
 public void cancelar(Long id) {

  EntradaEstoque entrada = entradaRepository.findById(id)
    .orElseThrow(() -> new ResponseStatusException(
      HttpStatus.NOT_FOUND,
      "Entrada de estoque não encontrada."));

  if (!Boolean.TRUE.equals(entrada.getAtivo())) {
   throw new ResponseStatusException(
     HttpStatus.CONFLICT,
     "Esta entrada já foi cancelada.");
  }

  // Reverte todas as quantidades recebidas.
  for (EntradaEstoqueItem item : entrada.getItens()) {

   Integer quantidade = item.getQuantidadeRecebida() == null
     ? 0
     : item.getQuantidadeRecebida();

   if (quantidade > 0) {
    movimentarEstoque(
      entrada,
      item,
      item.getProduto(),
      quantidade,
      MovimentacaoEstoque.TipoMovimentacao.SAIDA);
   }
  }

  // Mantém o registro no banco, mas marca como cancelado.
  entrada.setAtivo(false);

  entradaRepository.save(entrada);
 }

 // =========================================================
 // MOVIMENTAR ESTOQUE
 // =========================================================

 private void movimentarEstoque(
   EntradaEstoque entrada,
   EntradaEstoqueItem item,
   Produto produto,
   Integer quantidade,
   MovimentacaoEstoque.TipoMovimentacao tipo) {

  if (quantidade == null || quantidade <= 0) {
   return;
  }

  Integer saldoAnterior = produto.getEstoqueAtual() == null
    ? 0
    : produto.getEstoqueAtual();

  Integer saldoPosterior;

  if (tipo == MovimentacaoEstoque.TipoMovimentacao.SAIDA) {

   if (saldoAnterior < quantidade) {
    throw new ResponseStatusException(
      HttpStatus.CONFLICT,
      "Não é possível estornar a entrada. "
        + "Estoque insuficiente para o produto: "
        + produto.getNome()
        + ". Saldo atual: "
        + saldoAnterior
        + ". Quantidade para estorno: "
        + quantidade);
   }

   saldoPosterior = Math.subtractExact(
     saldoAnterior,
     quantidade);

  } else {

   saldoPosterior = Math.addExact(
     saldoAnterior,
     quantidade);
  }

  produto.setEstoqueAtual(saldoPosterior);

  produtoRepository.save(produto);

  MovimentacaoEstoque movimentacao = MovimentacaoEstoque.builder()
    .produto(produto)
    .entrada(entrada)
    .entradaItem(item)
    .tipoMovimentacao(tipo)
    .quantidade(quantidade)
    .saldoAnterior(saldoAnterior)
    .saldoPosterior(saldoPosterior)
    .build();

  movimentacaoRepository.save(movimentacao);
 }

}
