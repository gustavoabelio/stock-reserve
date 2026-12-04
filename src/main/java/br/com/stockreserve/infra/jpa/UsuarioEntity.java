package br.com.stockreserve.infra.jpa;

import jakarta.persistence.*;

@Entity
@Table(name = "USUARIO")
public class UsuarioEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Integer id;
    public Integer getId() { return id; }
    @Column(nullable = false, length = 100) public String nome;
    @Column(nullable = false, unique = true, length = 150) public String email;
    @Column(name = "senha_hash", nullable = false, length = 255) public String senhaHash;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20) public br.com.stockreserve.domain.Perfil perfil;
}
