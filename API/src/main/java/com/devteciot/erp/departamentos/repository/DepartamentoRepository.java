
package com.devteciot.erp.departamentos.repository;

import com.devteciot.erp.departamentos.model.Departamento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DepartamentoRepository extends JpaRepository<Departamento, Long> {

 List<Departamento> findByAtivoTrueOrderByNomeAsc();

 Optional<Departamento> findByIdAndAtivoTrue(Long id);

 boolean existsByNomeIgnoreCaseAndAtivoTrue(String nome);

 boolean existsByNomeIgnoreCaseAndAtivoTrueAndIdNot(
   String nome,
   Long id);
}
