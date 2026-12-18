package com.devteciot.erp.identificacoes.categoria_produto.repository;


import org.springframework.data.jpa.repository.JpaRepository;

import com.devteciot.erp.identificacoes.categoria_produto.model.CategoriaProduto;

import java.util.List;

public interface CategoriaRepositoryProduto extends JpaRepository<CategoriaProduto, Long> {

    boolean existsByNomeIgnoreCase(String nome);

    boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);

    List<CategoriaProduto> findByAtivoTrue();
}