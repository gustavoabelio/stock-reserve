package br.com.stockreserve.infra.jpa;

import jakarta.persistence.*;

@Entity
@Table(name = "PEDIDO")
public class PedidoEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Integer id;
    public Integer getId() { return id; }
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "cliente_id") public ClienteEntity cliente;
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.TIMESTAMP)
    @Column(name = "data_criacao", nullable = false, columnDefinition = "DATETIME") public java.time.Instant dataCriacao;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public br.com.stockreserve.domain.StatusPedido status;
    @OneToMany(mappedBy = "pedido", cascade = CascadeType.PERSIST)
    @OrderBy("id.produtoId ASC") public java.util.List<ItemPedidoEntity> itens = new java.util.ArrayList<>();
}
