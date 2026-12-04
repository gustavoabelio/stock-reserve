package br.com.stockreserve.infra.jpa;

import br.com.stockreserve.domain.*;
import br.com.stockreserve.repository.DadosLoja;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Repository
@Transactional(readOnly = true)
public class JpaDadosLoja implements DadosLoja {
    private final ClienteJpaRepository clientes;
    private final ProdutoJpaRepository produtos;
    private final PedidoJpaRepository pedidos;
    private final MovimentacaoJpaRepository movimentos;
    private final UsuarioJpaRepository usuarios;
    private static final Sort ORDEM = Sort.by("id");

    public JpaDadosLoja(ClienteJpaRepository clientes, ProdutoJpaRepository produtos, PedidoJpaRepository pedidos,
                        MovimentacaoJpaRepository movimentos, UsuarioJpaRepository usuarios) {
        this.clientes = clientes; this.produtos = produtos; this.pedidos = pedidos;
        this.movimentos = movimentos; this.usuarios = usuarios;
    }

    // Os IDs da API continuam long; o modelo físico usa INT no MySQL.
    private Integer id(long id) { return id > 0 && id <= Integer.MAX_VALUE ? (int) id : -1; }

    @Override @Transactional
    public Cliente salvar(Cliente c) {
        var e = new ClienteEntity(); e.id = c.id() == 0 ? null : id(c.id()); e.nome = c.nome(); e.email = c.email();
        return cliente(clientes.saveAndFlush(e));
    }
    @Override @Transactional
    public Produto salvar(Produto p) {
        var e = new ProdutoEntity(); e.id = p.id() == 0 ? null : id(p.id()); e.sku = p.sku(); e.nome = p.nome();
        e.descricao = p.descricao(); e.precoAtual = p.precoAtual();
        return produto(produtos.saveAndFlush(e));
    }
    @Override @Transactional
    public Usuario salvar(Usuario u) {
        var e = new UsuarioEntity(); e.id = u.id() == 0 ? null : id(u.id()); e.nome = u.nome(); e.email = u.email();
        e.senhaHash = u.senhaHash(); e.perfil = u.perfil();
        return usuario(usuarios.saveAndFlush(e));
    }
    @Override @Transactional
    public Pedido salvar(Pedido p) {
        if (p.id() != 0) {
            var e = (PedidoEntity) org.hibernate.Hibernate.unproxy(pedidos.findById(id(p.id())).orElseThrow());
            e.status = p.status(); pedidos.flush(); return pedido(e);
        }
        var e = new PedidoEntity(); e.cliente = clientes.getReferenceById(id(p.clienteId()));
        e.dataCriacao = p.dataCriacao(); e.status = p.status();
        for (var item : p.itens()) {
            var i = new ItemPedidoEntity(); i.id = new ItemPedidoEntity.Id(null, id(item.produtoId()));
            i.pedido = e; i.produto = produtos.getReferenceById(id(item.produtoId()));
            i.quantidade = item.quantidade(); i.precoUnitario = item.precoUnitario(); e.itens.add(i);
        }
        return pedido(pedidos.saveAndFlush(e));
    }
    @Override @Transactional
    public MovimentacaoEstoque salvar(MovimentacaoEstoque m) {
        var e = new MovimentacaoEntity();
        e.produto = produtos.getReferenceById(id(m.produtoId()));
        e.pedido = m.pedidoId() == null ? null : pedidos.getReferenceById(id(m.pedidoId()));
        e.usuario = usuarios.getReferenceById(id(m.usuarioId())); e.tipo = m.tipo();
        e.quantidade = m.quantidade(); e.dataMovimentacao = m.dataMovimentacao();
        return movimento(movimentos.saveAndFlush(e));
    }
    @Override public void bloquearProdutos(Collection<Long> ids) {
        // Ordem estável evita deadlocks entre pedidos com vários produtos.
        ids.stream().distinct().sorted().forEach(id -> produtos.bloquear(id(id)));
    }
    @Override public Optional<Pedido> pedidoParaAtualizar(long id) { return pedidos.bloquear(id(id)).map(this::pedido); }
    @Override public Optional<Cliente> cliente(long id) { return clientes.findById(id(id)).map(this::cliente); }
    @Override public Optional<Produto> produto(long id) { return produtos.findById(id(id)).map(this::produto); }
    @Override public Optional<Pedido> pedido(long id) { return pedidos.findById(id(id)).map(this::pedido); }
    @Override public Optional<Usuario> usuario(long id) { return usuarios.findById(id(id)).map(this::usuario); }
    @Override public Optional<Usuario> usuarioPorEmail(String email) { return usuarios.findByEmail(email).map(this::usuario); }
    @Override public List<Cliente> clientes() { return clientes.findAll(ORDEM).stream().map(this::cliente).toList(); }
    @Override public List<Produto> produtos() { return produtos.findAll(ORDEM).stream().map(this::produto).toList(); }
    @Override public List<Pedido> pedidos() { return pedidos.findAll(ORDEM).stream().map(this::pedido).toList(); }
    @Override public List<MovimentacaoEstoque> movimentacoes() { return movimentos.findAll(ORDEM).stream().map(this::movimento).toList(); }
    @Override public List<Usuario> usuarios() { return usuarios.findAll(ORDEM).stream().map(this::usuario).toList(); }

    private Cliente cliente(ClienteEntity e) {
        e = (ClienteEntity) org.hibernate.Hibernate.unproxy(e); return new Cliente(e.id, e.nome, e.email); }
    private Produto produto(ProdutoEntity e) {
        e = (ProdutoEntity) org.hibernate.Hibernate.unproxy(e); return new Produto(e.id, e.sku, e.nome, e.descricao, e.precoAtual); }
    private Usuario usuario(UsuarioEntity e) {
        e = (UsuarioEntity) org.hibernate.Hibernate.unproxy(e); return new Usuario(e.id, e.nome, e.email, e.senhaHash, e.perfil); }
    private Pedido pedido(PedidoEntity e) {
        e = (PedidoEntity) org.hibernate.Hibernate.unproxy(e);
        return new Pedido(e.id, e.cliente.getId(), e.dataCriacao, e.status,
                e.itens.stream().map(i -> new ItemPedido(i.id.produtoId, i.quantidade, i.precoUnitario)).toList());
    }
    private MovimentacaoEstoque movimento(MovimentacaoEntity e) {
        e = (MovimentacaoEntity) org.hibernate.Hibernate.unproxy(e);
        return new MovimentacaoEstoque(e.id, e.produto.getId(), e.pedido == null ? null : e.pedido.getId().longValue(),
                e.usuario.getId(), e.tipo, e.quantidade, e.dataMovimentacao);
    }
}
