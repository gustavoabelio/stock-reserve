package br.com.stockreserve;

import br.com.stockreserve.api.Requisicoes.*;
import br.com.stockreserve.domain.*;
import br.com.stockreserve.repository.*;
import br.com.stockreserve.service.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import java.math.BigDecimal;
import java.util.List;
import java.util.concurrent.*;
import static org.assertj.core.api.Assertions.*;

@SpringBootTest(properties = "app.admin.senha=SenhaApenasDeTeste123")
class MySqlLojaServiceTest extends LojaServiceTest {
    @DynamicPropertySource static void banco(DynamicPropertyRegistry r) { MySqlSupport.banco(r); }
    @Autowired DadosLoja armazenamento;
    @Autowired UnidadeTrabalho unidade;
    @Autowired LojaService servico;
    @Autowired UsuarioService usuarios;
    @Autowired JdbcTemplate jdbc;

    @Override @BeforeEach void preparar() {
        for (String tabela : List.of("MOVIMENTACAO_ESTOQUE", "ITEM_PEDIDO", "PEDIDO", "PRODUTO", "CLIENTE"))
            jdbc.update("DELETE FROM " + tabela);
        dados = armazenamento; transacao = unidade; loja = servico;
        cliente = loja.criarCliente(new ClienteInput("Cliente", "cliente@teste.com"));
        produto = loja.criarProduto(new ProdutoInput("SKU-1", "Teclado", null, new BigDecimal("100.00")));
        loja.registrarEntrada(new EntradaInput(produto.id(), 5), 1);
    }

    @Test void duasConfirmacoesGeramSomenteUmaSaida() throws Exception {
        var p = loja.criarPedido(new PedidoInput(cliente.id(), List.of(new ItemInput(produto.id(), 2))));
        disputar(() -> loja.confirmarPedido(p.id(), 1));
        assertThat(loja.estoque(produto.id())).isEqualTo(new Estoque(produto.id(), 3, 0, 3));
        assertThat(loja.movimentacoes(produto.id())).hasSize(2);
    }

    @Test void confirmarECancelarConcorrentesTemUmUnicoResultadoFinal() throws Exception {
        var p = loja.criarPedido(new PedidoInput(cliente.id(), List.of(new ItemInput(produto.id(), 2))));
        disputar(() -> loja.confirmarPedido(p.id(), 1), () -> loja.cancelarPedido(p.id()));
        var finalizado = loja.pedido(p.id());
        boolean confirmado = finalizado.status() == StatusPedido.CONFIRMADO;
        assertThat(loja.estoque(produto.id())).isEqualTo(new Estoque(produto.id(), confirmado ? 3 : 5, 0, confirmado ? 3 : 5));
        assertThat(loja.movimentacoes(produto.id())).hasSize(confirmado ? 2 : 1);
    }

    @Test void falhaDepoisDeSalvarSaidasReverteTodaConfirmacao() {
        var p = loja.criarPedido(new PedidoInput(cliente.id(), List.of(new ItemInput(produto.id(), 2))));
        assertThatThrownBy(() -> transacao.executar(() -> {
            loja.confirmarPedido(p.id(), 1);
            throw new IllegalStateException("Falha após gravar a confirmação");
        })).isInstanceOf(IllegalStateException.class);
        assertThat(loja.pedido(p.id()).status()).isEqualTo(StatusPedido.PENDENTE);
        assertThat(loja.movimentacoes(produto.id())).hasSize(1);
        assertThat(loja.estoque(produto.id())).isEqualTo(new Estoque(produto.id(), 5, 2, 3));
    }

    @Test void inicializacaoNaoDuplicaNemRedefineAdministrador() {
        var antes = dados.usuarioPorEmail("admin@local.test").orElseThrow();
        usuarios.inicializarAdministrador(new UsuarioInput("Novo nome", antes.email(), "OutraSenhaSegura123", Perfil.ADMIN));
        assertThat(dados.usuarioPorEmail(antes.email())).contains(antes);
    }

    @Test void bancoImpedeSaidaDuplicadaEVinculoInvalido() {
        var p = loja.criarPedido(new PedidoInput(cliente.id(), List.of(new ItemInput(produto.id(), 2))));
        loja.confirmarPedido(p.id(), 1);
        assertThatThrownBy(() -> jdbc.update("INSERT INTO MOVIMENTACAO_ESTOQUE (pedido_id, produto_id, usuario_id, tipo, quantidade, data_movimentacao) VALUES (?, ?, 1, 'SAIDA', 2, NOW())", p.id(), produto.id()))
                .isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
        assertThatThrownBy(() -> jdbc.update("INSERT INTO MOVIMENTACAO_ESTOQUE (produto_id, usuario_id, tipo, quantidade, data_movimentacao) VALUES (?, 1, 'SAIDA', 2, NOW())", produto.id()))
                .isInstanceOf(org.springframework.dao.DataAccessException.class).hasMessageContaining("ck_movimento_vinculo");
    }

    private void disputar(Runnable operacao) throws Exception { disputar(operacao, operacao); }
    private void disputar(Runnable primeira, Runnable segunda) throws Exception {
        var executor = Executors.newFixedThreadPool(2); var largada = new CountDownLatch(1);
        try {
            var a = executor.submit(() -> tentar(primeira, largada));
            var b = executor.submit(() -> tentar(segunda, largada)); largada.countDown();
            assertThat(List.of(a.get(15, TimeUnit.SECONDS), b.get(15, TimeUnit.SECONDS)))
                    .containsExactlyInAnyOrder(true, false);
        } finally { executor.shutdownNow(); }
    }
    private boolean tentar(Runnable operacao, CountDownLatch largada) throws InterruptedException {
        largada.await();
        try { operacao.run(); return true; }
        catch (RegraNegocioException e) { assertThat(e.status()).isEqualTo(409); return false; }
    }
}
