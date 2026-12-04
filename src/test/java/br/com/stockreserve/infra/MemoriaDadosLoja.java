package br.com.stockreserve.infra;

import br.com.stockreserve.domain.*;
import br.com.stockreserve.repository.DadosLoja;
import br.com.stockreserve.repository.UnidadeTrabalho;
import java.util.*;
import java.util.function.Supplier;

public class MemoriaDadosLoja implements DadosLoja, UnidadeTrabalho {
    private Map<Long, Cliente> clientes = new TreeMap<>();
    private Map<Long, Produto> produtos = new TreeMap<>();
    private Map<Long, Pedido> pedidos = new TreeMap<>();
    private Map<Long, MovimentacaoEstoque> movimentacoes = new TreeMap<>();
    private Map<Long, Usuario> usuarios = new TreeMap<>();
    private enum Registro { CLIENTE, PRODUTO, PEDIDO, MOVIMENTACAO, USUARIO }
    private final Map<Registro, Long> sequencias = new EnumMap<>(Registro.class);

    @Override
    public synchronized <T> T consultar(Supplier<T> consulta) {
        return consulta.get();
    }

    @Override
    public synchronized <T> T executar(Supplier<T> operacao) {
        var clientesAntes = new TreeMap<>(clientes);
        var produtosAntes = new TreeMap<>(produtos);
        var pedidosAntes = new TreeMap<>(pedidos);
        var movimentacoesAntes = new TreeMap<>(movimentacoes);
        var usuariosAntes = new TreeMap<>(usuarios);
        try {
            return operacao.get();
        } catch (RuntimeException e) {
            clientes = clientesAntes;
            produtos = produtosAntes;
            pedidos = pedidosAntes;
            movimentacoes = movimentacoesAntes;
            usuarios = usuariosAntes;
            throw e;
        }
    }

    private long id(long atual, Registro tipo) { return atual == 0 ? sequencias.merge(tipo, 1L, Long::sum) : atual; }
    @Override public void bloquearProdutos(Collection<Long> ids) {}
    @Override public Optional<Pedido> pedidoParaAtualizar(long id) { return pedido(id); }
    @Override public synchronized Cliente salvar(Cliente c) {
        c = new Cliente(id(c.id(), Registro.CLIENTE), c.nome(), c.email()); clientes.put(c.id(), c); return c;
    }
    @Override public synchronized Produto salvar(Produto p) {
        p = new Produto(id(p.id(), Registro.PRODUTO), p.sku(), p.nome(), p.descricao(), p.precoAtual()); produtos.put(p.id(), p); return p;
    }
    @Override public synchronized Pedido salvar(Pedido p) {
        p = new Pedido(id(p.id(), Registro.PEDIDO), p.clienteId(), p.dataCriacao(), p.status(), p.itens()); pedidos.put(p.id(), p); return p;
    }
    @Override public synchronized MovimentacaoEstoque salvar(MovimentacaoEstoque m) {
        m = new MovimentacaoEstoque(id(m.id(), Registro.MOVIMENTACAO), m.produtoId(), m.pedidoId(), m.usuarioId(), m.tipo(), m.quantidade(), m.dataMovimentacao()); movimentacoes.put(m.id(), m); return m;
    }
    @Override public synchronized Usuario salvar(Usuario u) {
        u = new Usuario(id(u.id(), Registro.USUARIO), u.nome(), u.email(), u.senhaHash(), u.perfil()); usuarios.put(u.id(), u); return u;
    }
    @Override public synchronized Optional<Cliente> cliente(long id) { return Optional.ofNullable(clientes.get(id)); }
    @Override public synchronized Optional<Produto> produto(long id) { return Optional.ofNullable(produtos.get(id)); }
    @Override public synchronized Optional<Pedido> pedido(long id) { return Optional.ofNullable(pedidos.get(id)); }
    @Override public synchronized Optional<Usuario> usuario(long id) { return Optional.ofNullable(usuarios.get(id)); }
    @Override public synchronized Optional<Usuario> usuarioPorEmail(String email) {
        return usuarios.values().stream().filter(u -> u.email().equals(email)).findFirst();
    }
    @Override public synchronized List<Cliente> clientes() { return List.copyOf(clientes.values()); }
    @Override public synchronized List<Produto> produtos() { return List.copyOf(produtos.values()); }
    @Override public synchronized List<Pedido> pedidos() { return List.copyOf(pedidos.values()); }
    @Override public synchronized List<MovimentacaoEstoque> movimentacoes() { return List.copyOf(movimentacoes.values()); }
    @Override public synchronized List<Usuario> usuarios() { return List.copyOf(usuarios.values()); }
}
