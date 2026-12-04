package br.com.stockreserve.infra.jpa;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.Objects;

@Entity
@Table(name = "ITEM_PEDIDO")
public class ItemPedidoEntity {
    @Embeddable
    public static class Id implements Serializable {
        @Column(name = "pedido_id") public Integer pedidoId;
        @Column(name = "produto_id") public Integer produtoId;
        public Id() {}
        public Id(Integer pedidoId, Integer produtoId) { this.pedidoId = pedidoId; this.produtoId = produtoId; }
        @Override public boolean equals(Object obj) {
            return obj instanceof Id other && Objects.equals(pedidoId, other.pedidoId) && Objects.equals(produtoId, other.produtoId);
        }
        @Override public int hashCode() { return Objects.hash(pedidoId, produtoId); }
    }
    @EmbeddedId public Id id;
    @MapsId("pedidoId") @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pedido_id") public PedidoEntity pedido;
    @MapsId("produtoId") @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "produto_id") public ProdutoEntity produto;
    @Column(nullable = false) public int quantidade;
    @Column(name = "preco_unitario", nullable = false, precision = 10, scale = 2) public java.math.BigDecimal precoUnitario;
}
