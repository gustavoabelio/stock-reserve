package br.com.stockreserve.infra.jpa;

import jakarta.persistence.*;

@Entity
@Table(name = "CLIENTE")
public class ClienteEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Integer id;
    public Integer getId() { return id; }
    @Column(nullable = false, length = 100) public String nome;
    @Column(nullable = false, unique = true, length = 150) public String email;
}
