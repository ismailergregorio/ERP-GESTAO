
package com.devteciot.erp.departamentos.controllers;

import com.devteciot.erp.departamentos.DTO.DepartamentoRequestDTO;
import com.devteciot.erp.departamentos.DTO.DepartamentoResponseDTO;
import com.devteciot.erp.departamentos.services.DepartamentoService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/departamentos")
@RequiredArgsConstructor
public class DepartamentoController {

 private final DepartamentoService departamentoService;

 @PostMapping
 public ResponseEntity<DepartamentoResponseDTO> cadastrar(
   @Valid @RequestBody DepartamentoRequestDTO dto) {

  return ResponseEntity.status(HttpStatus.CREATED)
    .body(departamentoService.cadastrar(dto));
 }

 @GetMapping
 public ResponseEntity<List<DepartamentoResponseDTO>> listarTodos() {

  return ResponseEntity.ok(departamentoService.listarTodos());
 }

 @GetMapping("/{id}")
 public ResponseEntity<DepartamentoResponseDTO> buscarPorId(
   @PathVariable Long id) {

  return ResponseEntity.ok(departamentoService.buscarPorId(id));
 }

 @PutMapping("/{id}")
 public ResponseEntity<DepartamentoResponseDTO> atualizar(
   @PathVariable Long id,
   @Valid @RequestBody DepartamentoRequestDTO dto) {

  return ResponseEntity.ok(
    departamentoService.atualizar(id, dto));
 }

 @PatchMapping("/{id}/inativar")
 public ResponseEntity<Void> inativar(
   @PathVariable Long id) {

  departamentoService.inativar(id);

  return ResponseEntity.noContent().build();
 }
}
