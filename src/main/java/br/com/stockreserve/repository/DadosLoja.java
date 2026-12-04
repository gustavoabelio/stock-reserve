package br.com.stockreserve.repository;

import br.com.stockreserve.domain.*;
import java.util.List;
import java.util.Optional;

public interface DadosLoja {
    Cliente salvar(Cliente cliente);
    Produto salvar(Produto produto);
    Pedido salvar(Pedido pedido);
    MovimentacaoEstoque salvar(MovimentacaoEstoque movimentacao);
    Usuario salvar(Usuario usuario);
    void bloquearProdutos(java.util.Collection<Long> ids);
    Optional<Pedido> pedidoParaAtualizar(long id);
    Optional<Cliente> cliente(long id);
    Optional<Produto> produto(long id);
    Optional<Pedido> pedido(long id);
    Optional<Usuario> usuario(long id);
    Optional<Usuario> usuarioPorEmail(String email);
    List<Cliente> clientes();
    List<Produto> produtos();
    List<Pedido> pedidos();
    List<MovimentacaoEstoque> movimentacoes();
    List<Usuario> usuarios();
}
