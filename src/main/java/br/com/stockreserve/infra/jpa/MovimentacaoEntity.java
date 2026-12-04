package br.com.stockreserve.infra.jpa;

import jakarta.persistence.*;

@Entity
@Table(name = "MOVIMENTACAO_ESTOQUE")
public class MovimentacaoEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Integer id;
    public Integer getId() { return id; }
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "pedido_id") public PedidoEntity pedido;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "produto_id") public ProdutoEntity produto;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "usuario_id") public UsuarioEntity usuario;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 10) public br.com.stockreserve.domain.TipoMovimentacao tipo;
    @Column(nullable = false) public int quantidade;
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.TIMESTAMP)
    @Column(name = "data_movimentacao", nullable = false, columnDefinition = "DATETIME") public java.time.Instant dataMovimentacao;
}
