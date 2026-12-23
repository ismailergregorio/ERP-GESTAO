package com.devteciot.erp.entrada.entrada_estoque.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.devteciot.erp.entrada.entrada_estoque.model.MovimentacaoEstoque;

import java.util.List;

public interface MovimentacaoEstoqueRepository
        extends JpaRepository<MovimentacaoEstoque, Long> {

    List<MovimentacaoEstoque> findByProdutoIdOrderByDataMovimentacaoDesc(
            Long produtoId
    );

    List<MovimentacaoEstoque> findByEntradaId(Long entradaId);
}
