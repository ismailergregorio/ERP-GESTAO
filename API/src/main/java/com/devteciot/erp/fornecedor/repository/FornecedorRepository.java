package com.devteciot.erp.fornecedor.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.devteciot.erp.fornecedor.model.Fornecedor;

import java.util.List;
import java.util.Optional;

public interface FornecedorRepository
        extends JpaRepository<Fornecedor, Long> {

    List<Fornecedor> findByAtivoTrue();

    Optional<Fornecedor> findByIdAndAtivoTrue(Long id);

    boolean existsByDocumentoAndAtivoTrue(String documento);
    
    Optional<Fornecedor> findByDocumentoAndAtivoTrue(String documento);

    boolean existsByDocumentoAndAtivoTrueAndIdNot(
            String documento,
            Long id
    );
}
