package com.devteciot.erp.validade.repository;

import com.devteciot.erp.validade.model.ValidadeProduto;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ValidadeProdutoRepository
        extends JpaRepository<ValidadeProduto, Long> {

    List<ValidadeProduto> findByProduto_IdOrderByDataValidadeAsc(Long produtoId);

    List<ValidadeProduto> findByProduto_IdAndQuantidadeDisponivelGreaterThanOrderByDataValidadeAsc(
            Long produtoId,
            Integer quantidade
    );

    Optional<ValidadeProduto> findByEntradaEstoqueItem_Id(Long entradaItemId);

    List<ValidadeProduto> findByDataValidadeBeforeAndQuantidadeDisponivelGreaterThan(
            LocalDate data,
            Integer quantidade
    );

    List<ValidadeProduto> findByDataValidadeBetweenOrderByDataValidadeAsc(
            LocalDate inicio,
            LocalDate fim
    );
}