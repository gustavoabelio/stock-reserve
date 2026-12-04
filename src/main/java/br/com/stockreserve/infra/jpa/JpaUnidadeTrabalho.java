package br.com.stockreserve.infra.jpa;

import br.com.stockreserve.repository.UnidadeTrabalho;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;
import java.util.function.Supplier;

@Component
public class JpaUnidadeTrabalho implements UnidadeTrabalho {
    private final TransactionTemplate leitura;
    private final TransactionTemplate escrita;
    public JpaUnidadeTrabalho(PlatformTransactionManager manager) {
        leitura = new TransactionTemplate(manager);
        leitura.setReadOnly(true);
        leitura.setIsolationLevel(TransactionDefinition.ISOLATION_REPEATABLE_READ);
        escrita = new TransactionTemplate(manager);
        // Depois de esperar um bloqueio, os cálculos precisam enxergar o último commit.
        escrita.setIsolationLevel(TransactionDefinition.ISOLATION_READ_COMMITTED);
    }
    @Override public <T> T consultar(Supplier<T> consulta) { return leitura.execute(status -> consulta.get()); }
    @Override public <T> T executar(Supplier<T> operacao) { return escrita.execute(status -> operacao.get()); }
}
