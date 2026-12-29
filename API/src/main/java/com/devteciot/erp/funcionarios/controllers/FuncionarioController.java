
package com.devteciot.erp.funcionarios.controllers;

import com.devteciot.erp.funcionarios.DTO.FuncionarioRequestDTO;
import com.devteciot.erp.funcionarios.DTO.FuncionarioResponseDTO;
import com.devteciot.erp.funcionarios.services.FuncionarioService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/funcionarios")
@RequiredArgsConstructor
public class FuncionarioController {

 private final FuncionarioService funcionarioService;

 @PostMapping
 public ResponseEntity<FuncionarioResponseDTO> cadastrar(
   @Valid @RequestBody FuncionarioRequestDTO dto) {

  return ResponseEntity.status(HttpStatus.CREATED)
    .body(funcionarioService.cadastrar(dto));
 }

 @GetMapping
 public ResponseEntity<List<FuncionarioResponseDTO>> listarTodos() {

  return ResponseEntity.ok(funcionarioService.listarTodos());
 }

 @GetMapping("/{id}")
 public ResponseEntity<FuncionarioResponseDTO> buscarPorId(
   @PathVariable Long id) {

  return ResponseEntity.ok(funcionarioService.buscarPorId(id));
 }

 @PutMapping("/{id}")
 public ResponseEntity<FuncionarioResponseDTO> atualizar(
   @PathVariable Long id,
   @Valid @RequestBody FuncionarioRequestDTO dto) {

  return ResponseEntity.ok(
    funcionarioService.atualizar(id, dto));
 }

 @PatchMapping("/{id}/inativar")
 public ResponseEntity<Void> inativar(@PathVariable Long id) {

  funcionarioService.inativar(id);

  return ResponseEntity.noContent().build();
 }
}
