package com.devteciot.erp.produtos_nfe.controllers;

import com.devteciot.erp.produtos_nfe.DTO.ProdutoNFeRequestDTO;
import com.devteciot.erp.produtos_nfe.DTO.ProdutoNFeResponseDTO;
import com.devteciot.erp.produtos_nfe.DTO.ProdutoNFeXMLResponseDTO;
import com.devteciot.erp.produtos_nfe.services.ProdutoNFeService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/produtos-nfe")
@RequiredArgsConstructor
@Tag(name = "Produtos da NF-e", description = "Importação e gerenciamento dos produtos extraídos das notas fiscais")
public class ProdutoNFeController {

    private final ProdutoNFeService service;

    @PostMapping(
        value = "/xml/preview",
        consumes = "multipart/form-data"
    )
    @Operation(summary = "Visualizar produtos extraídos do XML")
    public ResponseEntity<ProdutoNFeXMLResponseDTO> visualizarXML(
            @RequestParam("arquivo") MultipartFile arquivo) {

        return ResponseEntity.ok(service.visualizarXML(arquivo));
    }

    @PostMapping(
        value = "/xml/importar",
        consumes = "multipart/form-data"
    )
    @Operation(summary = "Importar produtos do XML")
    public ResponseEntity<List<ProdutoNFeResponseDTO>> importarXML(
            @RequestParam("arquivo") MultipartFile arquivo) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(service.importarXML(arquivo));
    }

    @GetMapping
    @Operation(summary = "Listar produtos ativos das NF-e")
    public ResponseEntity<List<ProdutoNFeResponseDTO>> listarTodos() {

        return ResponseEntity.ok(service.listarTodos());
    }

    @GetMapping("/fornecedor/{fornecedorId}")
    @Operation(summary = "Listar produtos de um fornecedor")
    public ResponseEntity<List<ProdutoNFeResponseDTO>> listarPorFornecedor(
            @PathVariable Long fornecedorId) {

        return ResponseEntity.ok(
            service.listarPorFornecedor(fornecedorId)
        );
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar produto da NF-e")
    public ResponseEntity<ProdutoNFeResponseDTO> buscarPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(service.buscarPorId(id));
    }

    @PutMapping("/{id}/vincular")
    @Operation(summary = "Vincular produto da NF-e ao produto do ERP")
    public ResponseEntity<ProdutoNFeResponseDTO> vincular(
            @PathVariable Long id,
            @Valid @RequestBody ProdutoNFeRequestDTO dto) {

        return ResponseEntity.ok(service.vincular(id, dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Desativar produto da NF-e")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {

        service.excluir(id);

        return ResponseEntity.noContent().build();
    }
}