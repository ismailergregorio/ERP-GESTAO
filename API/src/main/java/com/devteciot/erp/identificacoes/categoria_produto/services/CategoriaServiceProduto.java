package com.devteciot.erp.identificacoes.categoria_produto.services;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.devteciot.erp.identificacoes.categoria_produto.DTO.CategoriaRequestProdutoDTO;
import com.devteciot.erp.identificacoes.categoria_produto.DTO.CategoriaResponseProdutoDTO;
import com.devteciot.erp.identificacoes.categoria_produto.model.CategoriaProduto;
import com.devteciot.erp.identificacoes.categoria_produto.repository.CategoriaRepositoryProduto;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoriaServiceProduto {

    private final CategoriaRepositoryProduto categoriaRepository;

    public CategoriaResponseProdutoDTO cadastrar(CategoriaRequestProdutoDTO dto) {

        String nome = dto.getNome().trim();

        if (categoriaRepository.existsByNomeIgnoreCase(nome)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Já existe uma categoria cadastrada com esse nome."
            );
        }

        CategoriaProduto categoria = CategoriaProduto.builder()
                .nome(nome)
                .descricao(dto.getDescricao())
                .ativo(dto.getAtivo() != null ? dto.getAtivo() : true)
                .build();

        CategoriaProduto salva = categoriaRepository.saveAndFlush(categoria);

        return converterParaResponseDTO(salva);
    }

    public CategoriaResponseProdutoDTO atualizar(Long id, CategoriaRequestProdutoDTO dto) {

        CategoriaProduto categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Categoria não encontrada."
                ));

        String nome = dto.getNome().trim();

        if (categoriaRepository.existsByNomeIgnoreCaseAndIdNot(nome, id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Já existe outra categoria cadastrada com esse nome."
            );
        }

        categoria.setNome(nome);
        categoria.setDescricao(dto.getDescricao());

        if (dto.getAtivo() != null) {
            categoria.setAtivo(dto.getAtivo());
        }

        CategoriaProduto atualizada = categoriaRepository.saveAndFlush(categoria);

        return converterParaResponseDTO(atualizada);
    }

    @Transactional(readOnly = true)
    public CategoriaResponseProdutoDTO buscarPorId(Long id) {

        CategoriaProduto categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Categoria não encontrada."
                ));

        return converterParaResponseDTO(categoria);
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponseProdutoDTO> listarTodas() {

        return categoriaRepository.findAll()
                .stream()
                .map(this::converterParaResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponseProdutoDTO> listarAtivas() {

        return categoriaRepository.findByAtivoTrue()
                .stream()
                .map(this::converterParaResponseDTO)
                .toList();
    }

    public void excluir(Long id) {

        CategoriaProduto categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Categoria não encontrada."
                ));

        categoria.setAtivo(false);

        categoriaRepository.saveAndFlush(categoria);
    }

    private CategoriaResponseProdutoDTO converterParaResponseDTO(CategoriaProduto categoria) {

        return CategoriaResponseProdutoDTO.builder()
                .id(categoria.getId())
                .nome(categoria.getNome())
                .descricao(categoria.getDescricao())
                .dataCriacao(categoria.getDataCriacao())
                .dataAtualizacao(categoria.getDataAtualizacao())
                .ativo(categoria.getAtivo())
                .build();
    }
}