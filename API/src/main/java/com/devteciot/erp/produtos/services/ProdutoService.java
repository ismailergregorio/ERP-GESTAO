
package com.devteciot.erp.produtos.services;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.devteciot.erp.identificacoes.categoria_produto.model.CategoriaProduto;
import com.devteciot.erp.identificacoes.categoria_produto.repository.CategoriaRepositoryProduto;
import com.devteciot.erp.produtos.DTO.ProdutoRequestDTO;
import com.devteciot.erp.produtos.DTO.ProdutoResponseDTO;
import com.devteciot.erp.produtos.model.Produto;
import com.devteciot.erp.produtos.repository.ProdutoRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProdutoService {

        private final ProdutoRepository produtoRepository;
        private final CategoriaRepositoryProduto categoriaRepository;

        @Transactional
        public ProdutoResponseDTO criar(ProdutoRequestDTO dto) {

                validarQuantidades(dto);

                CategoriaProduto categoria = buscarCategoria(dto.getIdCategoria());

                validarDuplicidade(dto.getNome(), dto.getIdCategoria());

                Produto produto = Produto.builder()
                                .nome(dto.getNome().trim())
                                .categoria(categoria)
                                .quantMin(dto.getQuantMin())
                                .quantMax(dto.getQuantMax())
                                .estoqueAtual(0)
                                .possuiValidade(dto.getPossuiValidade())
                                .ativo(true)
                                .build();

                return converterParaDTO(produtoRepository.save(produto));
        }

        @Transactional(readOnly = true)
        public List<ProdutoResponseDTO> listarTodos() {

                return produtoRepository.findByAtivoTrue()
                                .stream()
                                .map(this::converterParaDTO)
                                .toList();
        }

        @Transactional(readOnly = true)
        public ProdutoResponseDTO buscarPorId(Long id) {

                Produto produto = buscarProduto(id);

                return converterParaDTO(produto);
        }

        @Transactional(readOnly = true)
        public List<ProdutoResponseDTO> listarPorCategoria(Long idCategoria) {

                buscarCategoria(idCategoria);

                return produtoRepository.findByCategoria_IdAndAtivoTrue(idCategoria)
                                .stream()
                                .map(this::converterParaDTO)
                                .toList();
        }

        @Transactional
        public ProdutoResponseDTO atualizar(
                        Long id,
                        ProdutoRequestDTO dto) {

                validarQuantidades(dto);

                Produto produto = buscarProduto(id);

                CategoriaProduto categoria = buscarCategoria(dto.getIdCategoria());

                validarDuplicidadeAtualizacao(
                                dto.getNome(),
                                dto.getIdCategoria(),
                                id);

                produto.setNome(dto.getNome().trim());
                produto.setCategoria(categoria);
                produto.setQuantMin(dto.getQuantMin());
                produto.setQuantMax(dto.getQuantMax());
                produto.setPossuiValidade(dto.getPossuiValidade());

                return converterParaDTO(produtoRepository.save(produto));
        }

        @Transactional
        public void deletar(Long id) {

                Produto produto = buscarProduto(id);

                produto.setAtivo(false);

                produtoRepository.save(produto);
        }

        private void validarQuantidades(ProdutoRequestDTO dto) {

                if (dto.getQuantMin() > dto.getQuantMax()) {
                        throw new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "A quantidade mínima não pode ser maior que a máxima");
                }
        }

        private CategoriaProduto buscarCategoria(Long idCategoria) {

                return categoriaRepository.findById(idCategoria)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Categoria não encontrada"));
        }

        private Produto buscarProduto(Long id) {

                return produtoRepository.findByIdAndAtivoTrue(id)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.NOT_FOUND,
                                                "Produto não encontrado ou inativo"));
        }

        private void validarDuplicidade(String nome, Long idCategoria) {

                if (produtoRepository.existsByNomeIgnoreCaseAndCategoria_IdAndAtivoTrue(
                                nome.trim(),
                                idCategoria)) {
                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "Já existe um produto ativo com esse nome nesta categoria");
                }
        }

        private void validarDuplicidadeAtualizacao(
                        String nome,
                        Long idCategoria,
                        Long id) {

                if (produtoRepository
                                .existsByNomeIgnoreCaseAndCategoria_IdAndAtivoTrueAndIdNot(
                                                nome.trim(),
                                                idCategoria,
                                                id)) {

                        throw new ResponseStatusException(
                                        HttpStatus.CONFLICT,
                                        "Já existe outro produto ativo com esse nome nesta categoria");
                }
        }

        private ProdutoResponseDTO converterParaDTO(Produto produto) {

                return ProdutoResponseDTO.builder()
                                .id(produto.getId())
                                .nome(produto.getNome())
                                .idCategoria(produto.getCategoria().getId())
                                .nomeCategoria(produto.getCategoria().getNome())
                                .dataCriacao(produto.getDataCriacao())
                                .dataAtualizacao(produto.getDataAtualizacao())
                                .quantMin(produto.getQuantMin())
                                .quantMax(produto.getQuantMax())
                                .estoqueAtual(produto.getEstoqueAtual())
                                .possuiValidade(produto.getPossuiValidade())
                                .ativo(produto.getAtivo())
                                .build();
        }
}
