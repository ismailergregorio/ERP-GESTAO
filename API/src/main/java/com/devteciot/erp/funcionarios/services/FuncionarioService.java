
package com.devteciot.erp.funcionarios.services;

import com.devteciot.erp.departamentos.model.Departamento;
import com.devteciot.erp.departamentos.repository.DepartamentoRepository;
import com.devteciot.erp.funcionarios.DTO.FuncionarioRequestDTO;
import com.devteciot.erp.funcionarios.DTO.FuncionarioResponseDTO;
import com.devteciot.erp.funcionarios.model.Funcionario;
import com.devteciot.erp.funcionarios.repository.FuncionarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FuncionarioService {

    private final FuncionarioRepository funcionarioRepository;
    private final DepartamentoRepository departamentoRepository;

    @Transactional
    public FuncionarioResponseDTO cadastrar(FuncionarioRequestDTO dto) {

        validarCpfPrefixo(dto.getCpfPrefixo());

        Departamento departamento =
                buscarDepartamentoAtivo(dto.getDepartamentoId());

        Funcionario funcionario = Funcionario.builder()
                .nome(normalizar(dto.getNome()))
                .cpfPrefixo(dto.getCpfPrefixo().trim())
                .departamento(departamento)
                .ativo(true)
                .build();

        return converterParaDTO(
                funcionarioRepository.save(funcionario)
        );
    }

    @Transactional(readOnly = true)
    public List<FuncionarioResponseDTO> listarTodos() {

        return funcionarioRepository.findByAtivoTrueOrderByNomeAsc()
                .stream()
                .map(this::converterParaDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public FuncionarioResponseDTO buscarPorId(Long id) {

        return converterParaDTO(buscarFuncionarioAtivo(id));
    }

    @Transactional
    public FuncionarioResponseDTO atualizar(
            Long id,
            FuncionarioRequestDTO dto) {

        Funcionario funcionario = buscarFuncionarioAtivo(id);

        validarCpfPrefixo(dto.getCpfPrefixo());

        Departamento departamento =
                buscarDepartamentoAtivo(dto.getDepartamentoId());

        funcionario.setNome(normalizar(dto.getNome()));
        funcionario.setCpfPrefixo(dto.getCpfPrefixo().trim());
        funcionario.setDepartamento(departamento);

        return converterParaDTO(
                funcionarioRepository.save(funcionario)
        );
    }

    @Transactional
    public void inativar(Long id) {

        Funcionario funcionario = buscarFuncionarioAtivo(id);

        funcionario.setAtivo(false);

        funcionarioRepository.save(funcionario);
    }

    private Funcionario buscarFuncionarioAtivo(Long id) {

        return funcionarioRepository.findByIdAndAtivoTrue(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Funcionário não encontrado ou inativo."
                ));
    }

    private Departamento buscarDepartamentoAtivo(Long id) {

        return departamentoRepository.findByIdAndAtivoTrue(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Departamento não encontrado ou inativo."
                ));
    }

    private String normalizar(String valor) {

        if (valor == null || valor.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Informe o nome do funcionário."
            );
        }

        return valor.trim();
    }

    private void validarCpfPrefixo(String cpfPrefixo) {

        if (cpfPrefixo == null ||
                !cpfPrefixo.trim().matches("\\d{3}")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O CPF deve conter exatamente três números."
            );
        }
    }

    private FuncionarioResponseDTO converterParaDTO(
            Funcionario funcionario) {

        return FuncionarioResponseDTO.builder()
                .id(funcionario.getId())
                .nome(funcionario.getNome())
                .cpfPrefixo(funcionario.getCpfPrefixo())
                .departamentoId(funcionario.getDepartamento().getId())
                .departamentoNome(funcionario.getDepartamento().getNome())
                .ativo(funcionario.getAtivo())
                .dataCriacao(funcionario.getDataCriacao())
                .dataAtualizacao(funcionario.getDataAtualizacao())
                .build();
    }
}
