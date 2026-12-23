package com.devteciot.erp.produtos_nfe.repository;

import com.devteciot.erp.produtos_nfe.model.ProdutoNFe;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProdutoNFeRepository
        extends JpaRepository<ProdutoNFe, Long> {

    Optional<ProdutoNFe> findByFornecedor_IdAndCodigoFornecedor(
        Long fornecedorId,
        String codigoFornecedor
    );

    Optional<ProdutoNFe> findByIdAndAtivoTrue(Long id);

    List<ProdutoNFe> findByAtivoTrue();

    List<ProdutoNFe> findByFornecedor_IdAndAtivoTrue(Long fornecedorId);

    boolean existsByFornecedor_IdAndCodigoFornecedor(
        Long fornecedorId,
        String codigoFornecedor
    );
}