package br.com.stockreserve.infra.jpa;

import jakarta.persistence.*;

@Entity
@Table(name = "PRODUTO")
public class ProdutoEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Integer id;
    public Integer getId() { return id; }
    @Column(nullable = false, unique = true, length = 40) public String sku;
    @Column(nullable = false, length = 100) public String nome;
    @Column(columnDefinition = "TEXT") public String descricao;
    @Column(name = "preco_atual", nullable = false, precision = 10, scale = 2) public java.math.BigDecimal precoAtual;
}
