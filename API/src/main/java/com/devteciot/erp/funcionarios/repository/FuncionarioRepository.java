package com.devteciot.erp.funcionarios.repository;

import com.devteciot.erp.funcionarios.model.Funcionario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FuncionarioRepository
  extends JpaRepository<Funcionario, Long> {

 List<Funcionario> findByAtivoTrueOrderByNomeAsc();

 Optional<Funcionario> findByIdAndAtivoTrue(Long id);

 boolean existsByNomeIgnoreCaseAndAtivoTrue(String nome);

}