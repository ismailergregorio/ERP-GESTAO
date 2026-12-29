package com.devteciot.erp.funcionarios.model;

import com.devteciot.erp.departamentos.model.Departamento;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "funcionarios")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Funcionario {

 @Id
 @GeneratedValue(strategy = GenerationType.IDENTITY)
 private Long id;

 @Column(nullable = false, length = 150)
 private String nome;

 @Column(name = "cpf_prefixo", nullable = false, length = 3)
 private String cpfPrefixo;

 @ManyToOne(fetch = FetchType.LAZY)
 @JoinColumn(name = "departamento_id", nullable = false)
 private Departamento departamento;

 @Builder.Default
 @Column(nullable = false)
 private Boolean ativo = true;

 @CreatedDate
 @Column(name = "data_criacao", nullable = false, updatable = false)
 private LocalDateTime dataCriacao;

 @LastModifiedDate
 @Column(name = "data_atualizacao")
 private LocalDateTime dataAtualizacao;
}