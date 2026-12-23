package com.devteciot.erp.identificacoes.categoria_fornecedores.controllers;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.devteciot.erp.identificacoes.categoria_fornecedores.DTO.CategoriaFornecedorRequestDTO;
import com.devteciot.erp.identificacoes.categoria_fornecedores.DTO.CategoriaFornecedorResponseDTO;
import com.devteciot.erp.identificacoes.categoria_fornecedores.services.CategoriaFornecedorService;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categorias-fornecedores")
@RequiredArgsConstructor
@Tag(name = "Categorias de Fornecedores", description = "Gerenciamento das categorias de fornecedores")
public class CategoriaFornecedorController {

 private final CategoriaFornecedorService service;

 @PostMapping
 @Operation(summary = "Cadastrar categoria de fornecedor")
 public ResponseEntity<CategoriaFornecedorResponseDTO> cadastrar(
   @Valid @RequestBody CategoriaFornecedorRequestDTO dto) {

  return ResponseEntity.status(HttpStatus.CREATED)
    .body(service.cadastrar(dto));
 }

 @GetMapping
 @Operation(summary = "Listar categorias de fornecedores")
 public ResponseEntity<List<CategoriaFornecedorResponseDTO>> listarTodas() {
  return ResponseEntity.ok(service.listarTodas());
 }

 @GetMapping("/ativas")
 @Operation(summary = "Listar categorias ativas")
 public ResponseEntity<List<CategoriaFornecedorResponseDTO>> listarAtivas() {
  return ResponseEntity.ok(service.listarAtivas());
 }

 @GetMapping("/{id}")
 @Operation(summary = "Buscar categoria por ID")
 public ResponseEntity<CategoriaFornecedorResponseDTO> buscarPorId(
   @PathVariable Long id) {

  return ResponseEntity.ok(service.buscarPorId(id));
 }

 @PutMapping("/{id}")
 @Operation(summary = "Atualizar categoria de fornecedor")
 public ResponseEntity<CategoriaFornecedorResponseDTO> atualizar(
   @PathVariable Long id,
   @Valid @RequestBody CategoriaFornecedorRequestDTO dto) {

  return ResponseEntity.ok(service.atualizar(id, dto));
 }

 @DeleteMapping("/{id}")
 @Operation(summary = "Inativar categoria de fornecedor")
 public ResponseEntity<Void> excluir(@PathVariable Long id) {

  service.excluir(id);

  return ResponseEntity.noContent().build();
 }
}
