package br.com.stockreserve.infra.jpa;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioJpaRepository extends JpaRepository<UsuarioEntity, Integer> {
    java.util.Optional<UsuarioEntity> findByEmail(String email);
}
