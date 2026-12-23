package com.devteciot.erp.fornecedor.services;

import com.devteciot.erp.fornecedor.DTO.FornecedorRequestDTO;
import com.devteciot.erp.fornecedor.DTO.FornecedorResponseDTO;
import com.devteciot.erp.fornecedor.model.Fornecedor;
import com.devteciot.erp.fornecedor.repository.FornecedorRepository;
import com.devteciot.erp.identificacoes.categoria_fornecedores.model.CategoriaFornecedor;
import com.devteciot.erp.identificacoes.categoria_fornecedores.repository.CategoriaFornecedorRepository;



import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class FornecedorService {

    private final FornecedorRepository repository;
    private final CategoriaFornecedorRepository categoriaRepository;

    public FornecedorResponseDTO cadastrar(FornecedorRequestDTO dto) {

        String documento = normalizarDocumento(dto.getDocumento());

        if (repository.existsByDocumentoAndAtivoTrue(documento)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Já existe um fornecedor ativo com este documento."
            );
        }

        CategoriaFornecedor categoria = buscarCategoria(dto.getCategoriaId());

        Fornecedor fornecedor = new Fornecedor();

        preencherFornecedor(fornecedor, dto);

        fornecedor.setDocumento(documento);
        fornecedor.setCategoria(categoria);
        fornecedor.setAtivo(true);

        return converterParaDTO(repository.saveAndFlush(fornecedor));
    }

    @Transactional(readOnly = true)
    public List<FornecedorResponseDTO> listarTodos() {

        return repository.findAll()
                .stream()
                .map(this::converterParaDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FornecedorResponseDTO> listarAtivos() {

        return repository.findByAtivoTrue()
                .stream()
                .map(this::converterParaDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public FornecedorResponseDTO buscarPorId(Long id) {

        return converterParaDTO(buscarFornecedor(id));
    }

    public FornecedorResponseDTO atualizar(
            Long id,
            FornecedorRequestDTO dto) {

        Fornecedor fornecedor = buscarFornecedor(id);

        String documento = normalizarDocumento(dto.getDocumento());

        if (repository.existsByDocumentoAndAtivoTrueAndIdNot(
                documento, id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Já existe outro fornecedor ativo com este documento."
            );
        }

        CategoriaFornecedor categoria = buscarCategoria(dto.getCategoriaId());

        preencherFornecedor(fornecedor, dto);

        fornecedor.setDocumento(documento);
        fornecedor.setCategoria(categoria);

        return converterParaDTO(repository.saveAndFlush(fornecedor));
    }

    public void excluir(Long id) {

        Fornecedor fornecedor = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Fornecedor não encontrado."
                ));

        if (Boolean.FALSE.equals(fornecedor.getAtivo())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Este fornecedor já está desativado."
            );
        }

        fornecedor.setAtivo(false);

        repository.saveAndFlush(fornecedor);
    }

    private void preencherFornecedor(
            Fornecedor fornecedor,
            FornecedorRequestDTO dto) {

        fornecedor.setRazaoSocial(dto.getRazaoSocial().trim());
        fornecedor.setNomeFantasia(dto.getNomeFantasia());

        fornecedor.setInscricaoEstadual(dto.getInscricaoEstadual());
        fornecedor.setInscricaoMunicipal(dto.getInscricaoMunicipal());

        fornecedor.setCnae(dto.getCnae());
        fornecedor.setCrt(dto.getCrt());

        fornecedor.setCep(dto.getCep());
        fornecedor.setLogradouro(dto.getLogradouro());
        fornecedor.setNumero(dto.getNumero());
        fornecedor.setComplemento(dto.getComplemento());
        fornecedor.setBairro(dto.getBairro());

        fornecedor.setMunicipio(dto.getMunicipio());
        fornecedor.setCodigoIbge(dto.getCodigoIbge());
        fornecedor.setUf(dto.getUf());
        fornecedor.setPais(dto.getPais());

        fornecedor.setTelefone(dto.getTelefone());
        fornecedor.setEmail(dto.getEmail());
        fornecedor.setNomeContato(dto.getNomeContato());
    }

    private CategoriaFornecedor buscarCategoria(Long id) {

        return categoriaRepository.findByIdAndAtivoTrue(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Categoria de fornecedor não encontrada ou desativada."
                ));
    }

    private Fornecedor buscarFornecedor(Long id) {

        return repository.findByIdAndAtivoTrue(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Fornecedor não encontrado ou desativado."
                ));
    }

    private String normalizarDocumento(String documento) {

        if (documento == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O documento do fornecedor é obrigatório."
            );
        }

        String normalizado = documento.replaceAll("\\D", "");

        if (normalizado.length() != 11 &&
                normalizado.length() != 14) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Informe um CPF ou CNPJ válido em quantidade de dígitos."
            );
        }

        return normalizado;
    }

    private FornecedorResponseDTO converterParaDTO(
            Fornecedor fornecedor) {

        return FornecedorResponseDTO.builder()

                .id(fornecedor.getId())

                .documento(fornecedor.getDocumento())

                .razaoSocial(fornecedor.getRazaoSocial())
                .nomeFantasia(fornecedor.getNomeFantasia())

                .inscricaoEstadual(fornecedor.getInscricaoEstadual())
                .inscricaoMunicipal(fornecedor.getInscricaoMunicipal())

                .cnae(fornecedor.getCnae())
                .crt(fornecedor.getCrt())

                .cep(fornecedor.getCep())
                .logradouro(fornecedor.getLogradouro())
                .numero(fornecedor.getNumero())
                .complemento(fornecedor.getComplemento())
                .bairro(fornecedor.getBairro())

                .municipio(fornecedor.getMunicipio())
                .codigoIbge(fornecedor.getCodigoIbge())
                .uf(fornecedor.getUf())
                .pais(fornecedor.getPais())

                .telefone(fornecedor.getTelefone())
                .email(fornecedor.getEmail())
                .nomeContato(fornecedor.getNomeContato())

                .categoriaId(
                        fornecedor.getCategoria().getId()
                )

                .categoriaNome(
                        fornecedor.getCategoria().getNome()
                )

                .ativo(fornecedor.getAtivo())

                .dataCriacao(fornecedor.getDataCriacao())
                .dataAtualizacao(fornecedor.getDataAtualizacao())

                .build();
    }
}
