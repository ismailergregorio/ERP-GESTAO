package com.devteciot.erp.identificacoes.categoria_produto.controllers;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.devteciot.erp.identificacoes.categoria_produto.DTO.CategoriaRequestProdutoDTO;
import com.devteciot.erp.identificacoes.categoria_produto.DTO.CategoriaResponseProdutoDTO;
import com.devteciot.erp.identificacoes.categoria_produto.services.CategoriaServiceProduto;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categorias")
@RequiredArgsConstructor
@Tag(
        name = "Categorias de Produtos",
        description = "Endpoints para gerenciamento de categorias de produtos."
)
public class CategoriaControllerProduto {

    private final CategoriaServiceProduto categoriaService;

    @PostMapping
    @Operation(
            summary = "Cadastrar categoria",
            description = "Realiza o cadastro de uma nova categoria de produto."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Categoria cadastrada com sucesso"),
            @ApiResponse(responseCode = "400", description = "Dados inválidos"),
            @ApiResponse(responseCode = "409", description = "Categoria já cadastrada")
    })
    public ResponseEntity<CategoriaResponseProdutoDTO> cadastrar(
            @Valid @RequestBody CategoriaRequestProdutoDTO dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(categoriaService.cadastrar(dto));
    }

    @PutMapping("/{id}")
    @Operation(
            summary = "Atualizar categoria",
            description = "Atualiza os dados de uma categoria existente."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Categoria atualizada com sucesso"),
            @ApiResponse(responseCode = "404", description = "Categoria não encontrada"),
            @ApiResponse(responseCode = "409", description = "Nome já utilizado")
    })
    public ResponseEntity<CategoriaResponseProdutoDTO> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody CategoriaRequestProdutoDTO dto) {

        return ResponseEntity.ok(categoriaService.atualizar(id, dto));
    }

    @GetMapping
    @Operation(
            summary = "Listar categorias",
            description = "Retorna todas as categorias cadastradas."
    )
    @ApiResponse(responseCode = "200", description = "Lista retornada com sucesso")
    public ResponseEntity<List<CategoriaResponseProdutoDTO>> listarTodas() {

        return ResponseEntity.ok(categoriaService.listarTodas());
    }

    @GetMapping("/{id}")
    @Operation(
            summary = "Buscar categoria por ID",
            description = "Retorna os dados de uma categoria específica."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Categoria encontrada"),
            @ApiResponse(responseCode = "404", description = "Categoria não encontrada")
    })
    public ResponseEntity<CategoriaResponseProdutoDTO> buscarPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(categoriaService.buscarPorId(id));
    }

    @GetMapping("/ativas")
    @Operation(
            summary = "Listar categorias ativas",
            description = "Retorna somente as categorias com status ativo."
    )
    @ApiResponse(responseCode = "200", description = "Lista de categorias ativas")
    public ResponseEntity<List<CategoriaResponseProdutoDTO>> listarAtivas() {

        return ResponseEntity.ok(categoriaService.listarAtivas());
    }

    @DeleteMapping("/{id}")
    @Operation(
            summary = "Excluir categoria",
            description = "Realiza a exclusão lógica da categoria, alterando seu status para inativo."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Categoria desativada com sucesso"),
            @ApiResponse(responseCode = "404", description = "Categoria não encontrada")
    })
    public ResponseEntity<Void> excluir(@PathVariable Long id) {

        categoriaService.excluir(id);

        return ResponseEntity.noContent().build();
    }
}