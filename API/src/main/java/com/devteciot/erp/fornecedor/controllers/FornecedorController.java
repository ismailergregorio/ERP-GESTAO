package com.devteciot.erp.fornecedor.controllers;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.devteciot.erp.fornecedor.DTO.FornecedorRequestDTO;
import com.devteciot.erp.fornecedor.DTO.FornecedorResponseDTO;
import com.devteciot.erp.fornecedor.DTO.FornecedorXMLResponseDTO;
import com.devteciot.erp.fornecedor.services.FornecedorService;
import com.devteciot.erp.fornecedor.services.FornecedorXMLService;

import java.util.List;

@RestController
@RequestMapping("/api/v1/fornecedores")
@RequiredArgsConstructor
@Tag(
    name = "Fornecedores",
    description = "Gerenciamento de fornecedores"
)
public class FornecedorController {

    private final FornecedorService fornecedorService;
    private final FornecedorXMLService fornecedorXMLService;

    @PostMapping(
        value = "/xml/preview",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @Operation(summary = "Extrair dados do fornecedor através de XML")
    public ResponseEntity<FornecedorXMLResponseDTO> importarXML(
            @RequestParam("arquivo") MultipartFile arquivo) {

        return ResponseEntity.ok(
                fornecedorXMLService.extrairDados(arquivo)
        );
    }

    @PostMapping
    @Operation(summary = "Cadastrar fornecedor")
    public ResponseEntity<FornecedorResponseDTO> cadastrar(
            @Valid @RequestBody FornecedorRequestDTO dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(fornecedorService.cadastrar(dto));
    }

    @GetMapping
    @Operation(summary = "Listar todos os fornecedores")
    public ResponseEntity<List<FornecedorResponseDTO>> listarTodos() {

        return ResponseEntity.ok(
                fornecedorService.listarTodos()
        );
    }

    @GetMapping("/ativos")
    @Operation(summary = "Listar fornecedores ativos")
    public ResponseEntity<List<FornecedorResponseDTO>> listarAtivos() {

        return ResponseEntity.ok(
                fornecedorService.listarAtivos()
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Buscar fornecedor por ID")
    public ResponseEntity<FornecedorResponseDTO> buscarPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                fornecedorService.buscarPorId(id)
        );
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar fornecedor")
    public ResponseEntity<FornecedorResponseDTO> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody FornecedorRequestDTO dto) {

        return ResponseEntity.ok(
                fornecedorService.atualizar(id, dto)
        );
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Inativar fornecedor")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id) {

        fornecedorService.excluir(id);

        return ResponseEntity.noContent().build();
    }
}
