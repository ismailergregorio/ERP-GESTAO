package com.devteciot.erp.entrada.entrada_estoque.model;

import com.devteciot.erp.produtos.model.Produto;
import com.devteciot.erp.produtos_nfe.model.ProdutoNFe;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "entrada_estoque_item")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntradaEstoqueItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "entrada_id", nullable = false)
    private EntradaEstoque entrada;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "produto_id", nullable = false)
    private Produto produto;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "produto_nfe_id")
    private ProdutoNFe produtoNFe;

    @Column(name = "codigo_fornecedor", length = 60)
    private String codigoFornecedor;

    @Column(name = "descricao_nota", nullable = false, length = 255)
    private String descricaoNota;

    @Column(name = "quantidade_nota", nullable = false)
    private Integer quantidadeNota;

    @Column(name = "quantidade_recebida", nullable = false)
    private Integer quantidadeRecebida;

    @Column(length = 10)
    private String unidade;

    @Column(name = "valor_unitario", nullable = false, precision = 15, scale = 4)
    private BigDecimal valorUnitario;

    @Column(name = "valor_total", nullable = false, precision = 15, scale = 2)
    private BigDecimal valorTotal;

    @Column(length = 10)
    private String cfop;

    @Column(length = 8)
    private String ncm;
}
