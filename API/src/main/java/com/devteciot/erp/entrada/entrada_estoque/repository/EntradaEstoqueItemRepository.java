
package com.devteciot.erp.entrada.entrada_estoque.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.devteciot.erp.entrada.entrada_estoque.model.EntradaEstoqueItem;

import java.util.List;

public interface EntradaEstoqueItemRepository
        extends JpaRepository<EntradaEstoqueItem, Long> {

    List<EntradaEstoqueItem> findByEntradaId(Long entradaId);
}
