package br.com.stockreserve.infra.jpa;

import org.springframework.data.jpa.repository.JpaRepository;

public interface MovimentacaoJpaRepository extends JpaRepository<MovimentacaoEntity, Integer> {
}
