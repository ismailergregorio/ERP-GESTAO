
package com.devteciot.erp.departamentos.services;

import com.devteciot.erp.departamentos.DTO.DepartamentoRequestDTO;
import com.devteciot.erp.departamentos.DTO.DepartamentoResponseDTO;
import com.devteciot.erp.departamentos.model.Departamento;
import com.devteciot.erp.departamentos.repository.DepartamentoRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DepartamentoService {

 private final DepartamentoRepository departamentoRepository;

 @Transactional
 public DepartamentoResponseDTO cadastrar(DepartamentoRequestDTO dto) {

  String nome = normalizarNome(dto.getNome());

  if (departamentoRepository.existsByNomeIgnoreCaseAndAtivoTrue(nome)) {
   throw new ResponseStatusException(
     HttpStatus.CONFLICT,
     "Já existe um departamento ativo com este nome.");
  }

  Departamento departamento = Departamento.builder()
    .nome(nome)
    .descricao(normalizarDescricao(dto.getDescricao()))
    .ativo(true)
    .build();

  departamento = departamentoRepository.save(departamento);

  return converterParaDTO(departamento);
 }

 @Transactional(readOnly = true)
 public List<DepartamentoResponseDTO> listarTodos() {

  return departamentoRepository.findByAtivoTrueOrderByNomeAsc()
    .stream()
    .map(this::converterParaDTO)
    .toList();
 }

 @Transactional(readOnly = true)
 public DepartamentoResponseDTO buscarPorId(Long id) {

  Departamento departamento = buscarDepartamentoAtivo(id);

  return converterParaDTO(departamento);
 }

 @Transactional
 public DepartamentoResponseDTO atualizar(
   Long id,
   DepartamentoRequestDTO dto) {

  Departamento departamento = buscarDepartamentoAtivo(id);

  String nome = normalizarNome(dto.getNome());

  if (departamentoRepository
    .existsByNomeIgnoreCaseAndAtivoTrueAndIdNot(nome, id)) {

   throw new ResponseStatusException(
     HttpStatus.CONFLICT,
     "Já existe outro departamento ativo com este nome.");
  }

  departamento.setNome(nome);
  departamento.setDescricao(normalizarDescricao(dto.getDescricao()));

  departamento = departamentoRepository.save(departamento);

  return converterParaDTO(departamento);
 }

 @Transactional
 public void inativar(Long id) {

  Departamento departamento = buscarDepartamentoAtivo(id);

  departamento.setAtivo(false);

  departamentoRepository.save(departamento);
 }

 private Departamento buscarDepartamentoAtivo(Long id) {

  return departamentoRepository.findByIdAndAtivoTrue(id)
    .orElseThrow(() -> new ResponseStatusException(
      HttpStatus.NOT_FOUND,
      "Departamento não encontrado ou inativo."));
 }

 private String normalizarNome(String nome) {

  if (nome == null || nome.isBlank()) {
   throw new ResponseStatusException(
     HttpStatus.BAD_REQUEST,
     "O nome do departamento é obrigatório.");
  }

  return nome.trim();
 }

 private String normalizarDescricao(String descricao) {

  if (descricao == null || descricao.isBlank()) {
   return null;
  }

  return descricao.trim();
 }

 private DepartamentoResponseDTO converterParaDTO(
   Departamento departamento) {

  return DepartamentoResponseDTO.builder()
    .id(departamento.getId())
    .nome(departamento.getNome())
    .descricao(departamento.getDescricao())
    .ativo(departamento.getAtivo())
    .dataCriacao(departamento.getDataCriacao())
    .dataAtualizacao(departamento.getDataAtualizacao())
    .build();
 }
}
