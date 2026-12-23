package com.devteciot.erp.identificacoes.categoria_fornecedores.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.devteciot.erp.identificacoes.categoria_fornecedores.model.CategoriaFornecedor;

import java.util.List;
import java.util.Optional;

public interface CategoriaFornecedorRepository
        extends JpaRepository<CategoriaFornecedor, Long> {

    List<CategoriaFornecedor> findByAtivoTrue();

    Optional<CategoriaFornecedor> findByIdAndAtivoTrue(Long id);

    boolean existsByNomeIgnoreCaseAndAtivoTrue(String nome);

    boolean existsByNomeIgnoreCaseAndAtivoTrueAndIdNot(
            String nome,
            Long id
    );
}
