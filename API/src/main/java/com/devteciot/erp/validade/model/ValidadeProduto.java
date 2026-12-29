package com.devteciot.erp.validade.model;

import com.devteciot.erp.entrada.entrada_estoque.model.EntradaEstoqueItem;
import com.devteciot.erp.produtos.model.Produto;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "validade_produto",
    indexes = {
        @Index(name = "idx_validade_produto", columnList = "produto_id"),
        @Index(name = "idx_validade_data", columnList = "data_validade")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ValidadeProduto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "produto_id", nullable = false)
    private Produto produto;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "entrada_estoque_item_id",
        nullable = false,
        unique = true
    )
    private EntradaEstoqueItem entradaEstoqueItem;

    @Column(name = "data_validade", nullable = false)
    private LocalDate dataValidade;

    @Column(name = "quantidade_inicial", nullable = false)
    private Integer quantidadeInicial;

    @Column(name = "quantidade_disponivel", nullable = false)
    private Integer quantidadeDisponivel;

    @Builder.Default
    @Column(name = "data_criacao", nullable = false, updatable = false)
    private LocalDateTime dataCriacao = LocalDateTime.now();

    @PrePersist
    public void prePersist() {
        if (dataCriacao == null) {
            dataCriacao = LocalDateTime.now();
        }
    }
}