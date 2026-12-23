package com.devteciot.erp.produtos_nfe.services;

import com.devteciot.erp.fornecedor.model.Fornecedor;
import com.devteciot.erp.fornecedor.repository.FornecedorRepository;
import com.devteciot.erp.produtos.model.Produto;
import com.devteciot.erp.produtos_nfe.DTO.*;
import com.devteciot.erp.produtos_nfe.model.ProdutoNFe;
import com.devteciot.erp.produtos_nfe.repository.ProdutoNFeRepository;

import jakarta.persistence.EntityManager;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ProdutoNFeService {

    private final ProdutoNFeRepository repository;
    private final FornecedorRepository fornecedorRepository;
    private final ProdutoNFeXMLService xmlService;
    private final EntityManager entityManager;

    @Transactional(readOnly = true)
    public ProdutoNFeXMLResponseDTO visualizarXML(MultipartFile arquivo) {

        ProdutoNFeXMLResponseDTO dados = xmlService.lerXML(arquivo);

        Fornecedor fornecedor = buscarFornecedorPorDocumento(
            dados.getDocumentoFornecedor()
        );

        dados.setRazaoSocialFornecedor(fornecedor.getRazaoSocial());

        return dados;
    }

    public List<ProdutoNFeResponseDTO> importarXML(MultipartFile arquivo) {

        ProdutoNFeXMLResponseDTO dados = xmlService.lerXML(arquivo);

        Fornecedor fornecedor = buscarFornecedorPorDocumento(
            dados.getDocumentoFornecedor()
        );

        return dados.getProdutos()
            .stream()
            .map(item -> importarOuAtualizar(fornecedor, item))
            .toList();
    }

    private ProdutoNFeResponseDTO importarOuAtualizar(
            Fornecedor fornecedor,
            ProdutoNFeXMLResponseDTO.ItemXMLDTO item) {

        if (item.getCodigoFornecedor() == null
                || item.getCodigoFornecedor().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Foi encontrado um produto sem código do fornecedor."
            );
        }

        if (item.getDescricao() == null || item.getDescricao().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Foi encontrado um produto sem descrição."
            );
        }

        ProdutoNFe produto = repository
            .findByFornecedor_IdAndCodigoFornecedor(
                fornecedor.getId(),
                item.getCodigoFornecedor()
            )
            .orElseGet(() -> ProdutoNFe.builder()
                .fornecedor(fornecedor)
                .codigoFornecedor(item.getCodigoFornecedor())
                .ativo(true)
                .build());

        // Atualiza os dados cadastrais.
        produto.setDescricao(item.getDescricao());
        produto.setEan(item.getEan());
        produto.setNcm(item.getNcm());
        produto.setCest(item.getCest());
        produto.setUnidade(item.getUnidade());

        // Se estava inativo e apareceu novamente em uma NF,
        // o registro será reativado.
        produto.setAtivo(true);

        // Não alterar produto.setProduto().
        // O vínculo com o ERP deve ser preservado.

        return converterParaDTO(repository.save(produto));
    }

    @Transactional(readOnly = true)
    public List<ProdutoNFeResponseDTO> listarTodos() {

        return repository.findByAtivoTrue()
            .stream()
            .map(this::converterParaDTO)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ProdutoNFeResponseDTO> listarPorFornecedor(Long fornecedorId) {

        return repository.findByFornecedor_IdAndAtivoTrue(fornecedorId)
            .stream()
            .map(this::converterParaDTO)
            .toList();
    }

    @Transactional(readOnly = true)
    public ProdutoNFeResponseDTO buscarPorId(Long id) {

        ProdutoNFe produto = repository.findByIdAndAtivoTrue(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Produto da NF-e não encontrado."
            ));

        return converterParaDTO(produto);
    }

    public ProdutoNFeResponseDTO vincular(
            Long id,
            ProdutoNFeRequestDTO dto) {

        ProdutoNFe produtoNFe = repository.findByIdAndAtivoTrue(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Produto da NF-e não encontrado."
            ));

        Produto produto = entityManager.find(
            Produto.class,
            dto.getProdutoId()
        );

        if (produto == null) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Produto do ERP não encontrado."
            );
        }

        produtoNFe.setProduto(produto);

        return converterParaDTO(repository.save(produtoNFe));
    }

    public void excluir(Long id) {

        ProdutoNFe produto = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Produto da NF-e não encontrado."
            ));

        if (Boolean.FALSE.equals(produto.getAtivo())) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Este produto já está desativado."
            );
        }

        // Exclusão lógica: não remove do banco.
        produto.setAtivo(false);

        repository.saveAndFlush(produto);
    }

    private Fornecedor buscarFornecedorPorDocumento(String documento) {

        String documentoNormalizado = normalizarDocumento(documento);

        return fornecedorRepository.findAll()
            .stream()
            .filter(f -> Boolean.TRUE.equals(f.getAtivo()))
            .filter(f -> normalizarDocumento(f.getDocumento())
                .equals(documentoNormalizado))
            .findFirst()
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "O fornecedor da NF-e não está cadastrado ou está inativo."
            ));
    }

    private String normalizarDocumento(String documento) {

        if (documento == null) {
            return "";
        }

        return documento.replaceAll("\\D", "");
    }

    private ProdutoNFeResponseDTO converterParaDTO(ProdutoNFe produto) {

        return ProdutoNFeResponseDTO.builder()
            .id(produto.getId())
            .fornecedorId(produto.getFornecedor().getId())
            .razaoSocialFornecedor(
                produto.getFornecedor().getRazaoSocial()
            )
            .codigoFornecedor(produto.getCodigoFornecedor())
            .descricao(produto.getDescricao())
            .ean(produto.getEan())
            .ncm(produto.getNcm())
            .cest(produto.getCest())
            .unidade(produto.getUnidade())
            .produtoId(
                produto.getProduto() != null
                    ? produto.getProduto().getId()
                    : null
            )
            .ativo(produto.getAtivo())
            .dataCriacao(produto.getDataCriacao())
            .dataAtualizacao(produto.getDataAtualizacao())
            .build();
    }
}