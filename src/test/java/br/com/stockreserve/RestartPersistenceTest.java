package br.com.stockreserve;

import br.com.stockreserve.api.Requisicoes.*;
import br.com.stockreserve.domain.*;
import br.com.stockreserve.repository.DadosLoja;
import br.com.stockreserve.security.AuthService;
import br.com.stockreserve.service.LojaService;
import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import java.math.BigDecimal;
import java.util.*;
import static org.assertj.core.api.Assertions.*;

class RestartPersistenceTest extends MySqlSupport {
    private ConfigurableApplicationContext iniciar(String senha) {
        return new SpringApplicationBuilder(StockReserveApplication.class).run(
                "--server.port=0", "--spring.datasource.url=" + MYSQL.getJdbcUrl(),
                "--spring.datasource.username=" + MYSQL.getUsername(), "--spring.datasource.password=" + MYSQL.getPassword(),
                "--app.admin.email=admin@local.test", "--app.admin.senha=" + senha);
    }

    @Test void cicloCompletoPermaneceAposReiniciarContextoEConexoes() {
        long clienteId, produtoId, confirmadoId, canceladoId, adminId; String hash;
        try (var contexto = iniciar("SenhaApenasDeTeste123")) {
            var dados = contexto.getBean(DadosLoja.class); var loja = contexto.getBean(LojaService.class);
            var admin = dados.usuarioPorEmail("admin@local.test").orElseThrow(); adminId = admin.id(); hash = admin.senhaHash();
            clienteId = loja.criarCliente(new ClienteInput("Cliente persistente", UUID.randomUUID() + "@teste.com")).id();
            produtoId = loja.criarProduto(new ProdutoInput(UUID.randomUUID().toString(), "Produto persistente", "Descrição", new BigDecimal("25.50"))).id();
            loja.registrarEntrada(new EntradaInput(produtoId, 5), adminId);
            confirmadoId = loja.criarPedido(new PedidoInput(clienteId, List.of(new ItemInput(produtoId, 2)))).id();
            assertThat(loja.estoque(produtoId)).isEqualTo(new Estoque(produtoId, 5, 2, 3));
            loja.confirmarPedido(confirmadoId, adminId);
            canceladoId = loja.criarPedido(new PedidoInput(clienteId, List.of(new ItemInput(produtoId, 1)))).id();
            loja.cancelarPedido(canceladoId);
            loja.atualizarProduto(produtoId, new ProdutoInput(loja.produto(produtoId).sku(), "Produto persistente", "Descrição", new BigDecimal("40.00")));
            assertThat(loja.estoque(produtoId)).isEqualTo(new Estoque(produtoId, 3, 0, 3));
        }
        try (var contexto = iniciar("SenhaDiferenteIgnorada123")) {
            var dados = contexto.getBean(DadosLoja.class); var loja = contexto.getBean(LojaService.class);
            assertThat(loja.cliente(clienteId).nome()).isEqualTo("Cliente persistente");
            assertThat(loja.produto(produtoId).precoAtual()).isEqualByComparingTo("40.00");
            assertThat(loja.pedido(confirmadoId).status()).isEqualTo(StatusPedido.CONFIRMADO);
            assertThat(loja.pedido(confirmadoId).total()).isEqualByComparingTo("51.00");
            assertThat(loja.pedido(canceladoId).status()).isEqualTo(StatusPedido.CANCELADO);
            assertThat(loja.estoque(produtoId)).isEqualTo(new Estoque(produtoId, 3, 0, 3));
            assertThat(loja.movimentacoes(produtoId)).hasSize(2).allSatisfy(m -> assertThat(m.usuarioId()).isEqualTo(adminId));
            var admin = dados.usuarioPorEmail("admin@local.test").orElseThrow();
            assertThat(admin.id()).isEqualTo(adminId); assertThat(admin.senhaHash()).isEqualTo(hash);
            assertThat(contexto.getBean(AuthService.class).login(new LoginInput(admin.email(), "SenhaApenasDeTeste123")).accessToken()).isNotBlank();
        }
    }
}
