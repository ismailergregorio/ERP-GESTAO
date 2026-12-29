
package com.devteciot.erp.entrada.entrada_estoque.controllers;

import com.devteciot.erp.entrada.entrada_estoque.DTO.EntradaEstoqueItemResponseDTO;
import com.devteciot.erp.entrada.entrada_estoque.DTO.EntradaEstoqueResponseDTO;
import com.devteciot.erp.entrada.entrada_estoque.DTO.EntradaNFeFinalizarRequestDTO;
import com.devteciot.erp.entrada.entrada_estoque.DTO.EntradaNFePreviewResponseDTO;
import com.devteciot.erp.entrada.entrada_estoque.DTO.EntradaSemNFeRequestDTO;
import com.devteciot.erp.entrada.entrada_estoque.model.EntradaEstoque;
import com.devteciot.erp.entrada.entrada_estoque.services.EntradaEstoqueService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/entradas")
@RequiredArgsConstructor
public class EntradaEstoqueController {

    private final EntradaEstoqueService entradaEstoqueService;

    // =========================================================
    // PRÉVIA DA NF-e
    // =========================================================

    @PostMapping(value = "/nfe/preview", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<EntradaNFePreviewResponseDTO> previewNFe(
            @RequestPart("arquivo") MultipartFile arquivo) {

        return ResponseEntity.ok(
                entradaEstoqueService.preview(arquivo));
    }

    // =========================================================
    // FINALIZAR ENTRADA COM NF-e
    // =========================================================

    @PostMapping(value = "/nfe/finalizar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> finalizarEntrada(
            @RequestPart("arquivo") MultipartFile arquivo,
            @Valid @RequestPart("request") EntradaNFeFinalizarRequestDTO request) {

        EntradaEstoque entrada = entradaEstoqueService.finalizar(arquivo, request);

        Map<String, Object> resposta = Map.of(
                "sucesso", true,
                "mensagem", "Entrada de estoque realizada com sucesso.",
                "id", entrada.getId(),
                "tipoEntrada", entrada.getTipoEntrada().name(),
                "numeroNf", entrada.getNumeroNf(),
                "serieNf", entrada.getSerieNf(),
                "chaveAcesso", entrada.getChaveAcesso(),
                "valorTotal", entrada.getValorTotal(),
                "quantidadeItens", entrada.getQuantidadeItens(),
                "rateioStatus", entrada.getRateioStatus().name());

        return ResponseEntity.status(HttpStatus.CREATED).body(resposta);
    }

    // =========================================================
    // LISTAR ENTRADAS
    // =========================================================

    @GetMapping
    public ResponseEntity<List<EntradaEstoqueResponseDTO>> listarEntradas() {

        return ResponseEntity.ok(
                entradaEstoqueService.listarEntradas());
    }

    // =========================================================
    // BUSCAR ENTRADA POR ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<EntradaEstoqueResponseDTO> buscarPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                entradaEstoqueService.buscarPorId(id));
    }

    // =========================================================
    // LISTAR ITENS DA ENTRADA
    // =========================================================

    @GetMapping("/{id}/itens")
    public ResponseEntity<List<EntradaEstoqueItemResponseDTO>> listarItens(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                entradaEstoqueService.listarItens(id));
    }

    // =========================================================
    // ATUALIZAR ENTRADA
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<EntradaEstoqueResponseDTO> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody EntradaNFeFinalizarRequestDTO request) {

        return ResponseEntity.ok(
                entradaEstoqueService.atualizar(id, request));
    }

    // =========================================================
    // CANCELAR ENTRADA
    // =========================================================

    @PatchMapping("/{id}/cancelar")
    public ResponseEntity<Map<String, Object>> cancelar(
            @PathVariable Long id) {

        entradaEstoqueService.cancelar(id);

        return ResponseEntity.ok(Map.of(
                "sucesso", true,
                "mensagem", "Entrada cancelada e estoque estornado com sucesso.",
                "id", id));
    }

    @PostMapping("/sem-nf")
    public ResponseEntity<?> finalizarSemNFe(
            @Valid @RequestBody EntradaSemNFeRequestDTO request) {
        EntradaEstoque entrada = entradaEstoqueService.finalizarSemNFe(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "sucesso", true,
                        "mensagem", "Entrada sem NF-e realizada com sucesso.",
                        "id", entrada.getId(),
                        "tipoEntrada", entrada.getTipoEntrada().name(),
                        "motivo", entrada.getMotivo().name(),
                        "valorTotal", entrada.getValorTotal(),
                        "quantidadeItens", entrada.getQuantidadeItens()));
    }
}
