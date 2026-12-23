
package com.devteciot.erp.identificacoes.categoria_fornecedores.services;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.devteciot.erp.identificacoes.categoria_fornecedores.DTO.CategoriaFornecedorRequestDTO;
import com.devteciot.erp.identificacoes.categoria_fornecedores.DTO.CategoriaFornecedorResponseDTO;
import com.devteciot.erp.identificacoes.categoria_fornecedores.model.CategoriaFornecedor;
import com.devteciot.erp.identificacoes.categoria_fornecedores.repository.CategoriaFornecedorRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoriaFornecedorService {

 private final CategoriaFornecedorRepository repository;

 public CategoriaFornecedorResponseDTO cadastrar(
   CategoriaFornecedorRequestDTO dto) {

  String nome = dto.getNome().trim();

  if (repository.existsByNomeIgnoreCaseAndAtivoTrue(nome)) {
   throw new ResponseStatusException(
     HttpStatus.CONFLICT,
     "Já existe uma categoria de fornecedor com este nome.");
  }

  CategoriaFornecedor categoria = CategoriaFornecedor.builder()
    .nome(nome)
    .descricao(dto.getDescricao())
    .ativo(true)
    .build();

  return converterParaDTO(repository.saveAndFlush(categoria));
 }

 @Transactional(readOnly = true)
 public List<CategoriaFornecedorResponseDTO> listarTodas() {
  return repository.findAll()
    .stream()
    .map(this::converterParaDTO)
    .toList();
 }

 @Transactional(readOnly = true)
 public List<CategoriaFornecedorResponseDTO> listarAtivas() {
  return repository.findByAtivoTrue()
    .stream()
    .map(this::converterParaDTO)
    .toList();
 }

 @Transactional(readOnly = true)
 public CategoriaFornecedorResponseDTO buscarPorId(Long id) {
  return converterParaDTO(buscarCategoria(id));
 }

 public CategoriaFornecedorResponseDTO atualizar(
   Long id,
   CategoriaFornecedorRequestDTO dto) {

  CategoriaFornecedor categoria = buscarCategoria(id);

  String nome = dto.getNome().trim();

  if (repository.existsByNomeIgnoreCaseAndAtivoTrueAndIdNot(
    nome, id)) {

   throw new ResponseStatusException(
     HttpStatus.CONFLICT,
     "Já existe outra categoria de fornecedor com este nome.");
  }

  categoria.setNome(nome);
  categoria.setDescricao(dto.getDescricao());

  return converterParaDTO(repository.saveAndFlush(categoria));
 }

 /**
  * Exclusão lógica:
  * Não remove o registro do banco.
  * Apenas altera o campo ativo para false.
  */
 public void excluir(Long id) {

  CategoriaFornecedor categoria = repository.findById(id)
    .orElseThrow(() -> new ResponseStatusException(
      HttpStatus.NOT_FOUND,
      "Categoria de fornecedor não encontrada."));

  if (Boolean.FALSE.equals(categoria.getAtivo())) {
   throw new ResponseStatusException(
     HttpStatus.NOT_FOUND,
     "Esta categoria já está desativada.");
  }

  categoria.setAtivo(false);

  repository.saveAndFlush(categoria);
 }

 private CategoriaFornecedor buscarCategoria(Long id) {
  return repository.findByIdAndAtivoTrue(id)
    .orElseThrow(() -> new ResponseStatusException(
      HttpStatus.NOT_FOUND,
      "Categoria de fornecedor não encontrada ou desativada."));
 }

 private CategoriaFornecedorResponseDTO converterParaDTO(
   CategoriaFornecedor categoria) {

  return CategoriaFornecedorResponseDTO.builder()
    .id(categoria.getId())
    .nome(categoria.getNome())
    .descricao(categoria.getDescricao())
    .dataCriacao(categoria.getDataCriacao())
    .dataAtualizacao(categoria.getDataAtualizacao())
    .ativo(categoria.getAtivo())
    .build();
 }
}
