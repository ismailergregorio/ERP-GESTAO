
package com.devteciot.erp.entrada.entrada_estoque.model;

import com.devteciot.erp.fornecedor.model.Fornecedor;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "entrada_estoque")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntradaEstoque {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_entrada", nullable = false, length = 20)
    private TipoEntrada tipoEntrada;

    // Fornecedor obrigatório para NF-e, opcional para SEM_NF.
    @ManyToOne(fetch = FetchType.LAZY, optional = true)
    @JoinColumn(name = "fornecedor_id", nullable = true)
    private Fornecedor fornecedor;

    @Column(name = "numero_nf", length = 20)
    private String numeroNf;

    @Column(name = "serie_nf", length = 10)
    private String serieNf;

    @Column(name = "chave_acesso", length = 44, unique = true)
    private String chaveAcesso;

    @Column(name = "data_emissao")
    private LocalDate dataEmissao;

    @Column(name = "valor_total", nullable = false, precision = 15, scale = 2)
    private BigDecimal valorTotal;

    @Column(name = "quantidade_itens", nullable = false)
    private Integer quantidadeItens;

    @Enumerated(EnumType.STRING)
    @Column(name = "motivo", length = 40)
    private MotivoEntrada motivo;

    @Enumerated(EnumType.STRING)
    @Column(name = "rateio_status", nullable = false, length = 20)
    private RateioStatus rateioStatus;

    @Column(name = "data_criacao", nullable = false, updatable = false)
    private LocalDateTime dataCriacao;

    @Builder.Default
    @Column(nullable = false)
    private Boolean ativo = true;

    @Builder.Default
    @OneToMany(
        mappedBy = "entrada",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<EntradaEstoqueItem> itens = new ArrayList<>();

    @PrePersist
    public void prePersist() {

        if (dataCriacao == null) {
            dataCriacao = LocalDateTime.now();
        }

        if (valorTotal == null) {
            valorTotal = BigDecimal.ZERO;
        }

        if (quantidadeItens == null) {
            quantidadeItens = 0;
        }

        if (rateioStatus == null) {
            rateioStatus = RateioStatus.PENDENTE;
        }

        if (ativo == null) {
            ativo = true;
        }
    }

    public enum TipoEntrada {
        COM_NF,
        SEM_NF
    }

    public enum RateioStatus {
        PENDENTE,
        REALIZADO
    }

    public enum MotivoEntrada {
        COMPRA_SEM_NOTA_FISCAL,
        DEVOLUCAO_PRODUTO,
        AJUSTE_ESTOQUE,
        OUTROS
    }
}
