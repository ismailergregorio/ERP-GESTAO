package com.devteciot.erp.produtos.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.devteciot.erp.produtos.model.Produto;

import java.util.List;
import java.util.Optional;

public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    List<Produto> findByAtivoTrue();

    Optional<Produto> findByIdAndAtivoTrue(Long id);

    List<Produto> findByCategoria_IdAndAtivoTrue(Long idCategoria);

    boolean existsByNomeIgnoreCaseAndCategoria_IdAndAtivoTrue(
            String nome,
            Long idCategoria
    );

    boolean existsByNomeIgnoreCaseAndCategoria_IdAndAtivoTrueAndIdNot(
            String nome,
            Long idCategoria,
            Long id
    );
}
