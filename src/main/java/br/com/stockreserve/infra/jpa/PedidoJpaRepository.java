package br.com.stockreserve.infra.jpa;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoJpaRepository extends JpaRepository<PedidoEntity, Integer> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select e from PedidoEntity e where e.id = :id")
    java.util.Optional<PedidoEntity> bloquear(@org.springframework.data.repository.query.Param("id") Integer id);
}
