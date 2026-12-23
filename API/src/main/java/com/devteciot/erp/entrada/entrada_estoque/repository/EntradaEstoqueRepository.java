package com.devteciot.erp.entrada.entrada_estoque.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.devteciot.erp.entrada.entrada_estoque.model.EntradaEstoque;

import java.util.List;
import java.util.Optional;

public interface EntradaEstoqueRepository
        extends JpaRepository<EntradaEstoque, Long> {

    boolean existsByChaveAcesso(String chaveAcesso);

    Optional<EntradaEstoque> findByChaveAcesso(String chaveAcesso);

    List<EntradaEstoque> findAllByAtivoTrueOrderByDataCriacaoDesc();
}
