package br.com.stockreserve.infra.jpa;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ProdutoJpaRepository extends JpaRepository<ProdutoEntity, Integer> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select e from ProdutoEntity e where e.id = :id")
    java.util.Optional<ProdutoEntity> bloquear(@org.springframework.data.repository.query.Param("id") Integer id);
}
