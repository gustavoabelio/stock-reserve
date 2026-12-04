import { useState } from "react";
import { api, dinheiro, dataHora, numero } from "./api";
import { Cabecalho, Campo, Status, Tabela, useDados } from "./common";

const novoItem = () => ({ produtoId: "", quantidade: 1 });
export default function Pedidos() {
  const estado = useDados(["/pedidos", "/clientes", "/produtos", "/estoque"]);
  const [pedidos, clientes, produtos, estoques] = estado.dados || [
    [],
    [],
    [],
    [],
  ];
  const [clienteId, setClienteId] = useState("");
  const [itens, setItens] = useState([novoItem()]);
  const produto = (id) => produtos.find((p) => p.id === numero(id));
  const nomeCliente = (id) =>
    clientes.find((c) => c.id === id)?.nome || `Cliente #${id}`;
  function alterar(index, campo, valor) {
    setItens((anteriores) =>
      anteriores.map((i, n) => (n === index ? { ...i, [campo]: valor } : i)),
    );
  }
  function criar(event) {
    event.preventDefault();
    estado.executar(
      () =>
        api("/pedidos", {
          clienteId: numero(clienteId),
          itens: itens.map((i) => ({
            produtoId: numero(i.produtoId),
            quantidade: numero(i.quantidade),
          })),
        }),
      "Pedido criado. Os itens estão reservados.",
      () => {
        setClienteId("");
        setItens([novoItem()]);
      },
    );
  }
  const estimativa = itens.reduce(
    (total, i) =>
      total + (produto(i.produtoId)?.precoAtual || 0) * numero(i.quantidade),
    0,
  );
  return (
    <>
      <Cabecalho
        titulo="Pedidos"
        descricao="Reserve produtos e acompanhe a conclusão de cada pedido."
        estado={estado}
      />
      <section className="panel">
        <h2>Criar pedido</h2>
        <form onSubmit={criar}>
          <fieldset
            disabled={estado.salvando || !clientes.length || !produtos.length}
          >
            <Campo titulo="Cliente do pedido">
              <select
                required
                value={clienteId}
                onChange={(e) => setClienteId(e.target.value)}
              >
                <option value="" disabled>
                  Selecione um cliente
                </option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome} · {c.email}
                  </option>
                ))}
              </select>
            </Campo>
            <div className="order-lines">
              {itens.map((item, index) => (
                <div className="order-line" key={index}>
                  <Campo titulo={`Produto ${index + 1}`}>
                    <select
                      required
                      value={item.produtoId}
                      onChange={(e) =>
                        alterar(index, "produtoId", e.target.value)
                      }
                    >
                      <option value="" disabled>
                        Selecione um produto
                      </option>
                      {produtos.map((p) => (
                        <option
                          key={p.id}
                          value={p.id}
                          disabled={itens.some(
                            (outro, n) =>
                              n !== index && numero(outro.produtoId) === p.id,
                          )}
                        >
                          {p.nome} · {dinheiro(p.precoAtual)} · disponível:{" "}
                          {estoques.find((e) => e.produtoId === p.id)
                            ?.disponivel ?? 0}
                        </option>
                      ))}
                    </select>
                  </Campo>
                  <Campo titulo={`Quantidade ${index + 1}`}>
                    <input
                      type="number"
                      required
                      min="1"
                      max="2147483647"
                      step="1"
                      value={item.quantidade}
                      onChange={(e) =>
                        alterar(index, "quantidade", e.target.value)
                      }
                    />
                  </Campo>
                  <button
                    type="button"
                    className="secondary compact"
                    disabled={itens.length === 1}
                    onClick={() =>
                      setItens(itens.filter((_, n) => n !== index))
                    }
                    aria-label={`Remover item ${index + 1}`}
                  >
                    Remover
                  </button>
                </div>
              ))}
            </div>
            <div className="actions">
              <button
                type="button"
                className="secondary"
                disabled={itens.length >= produtos.length}
                onClick={() => setItens([...itens, novoItem()])}
              >
                Adicionar item
              </button>
              <span className="order-total">
                Total estimado: <strong>{dinheiro(estimativa)}</strong>
              </span>
              <button type="submit">Criar pedido e reservar</button>
            </div>
          </fieldset>
        </form>
        {(!clientes.length || !produtos.length) && (
          <p>
            Cadastre clientes e produtos para criar pedidos. Produtos precisam
            ter estoque disponível.
          </p>
        )}
      </section>
      <section className="orders">
        <h2>
          Pedidos registrados <span className="count">{pedidos.length}</span>
        </h2>
        {estado.dados && !pedidos.length && (
          <p className="empty">Nenhum pedido registrado.</p>
        )}
        {pedidos
          .slice()
          .reverse()
          .map((p) => (
            <article className="panel order-card" key={p.id}>
              <div className="order-heading">
                <div>
                  <h3>
                    Pedido #{p.id} · {nomeCliente(p.clienteId)}
                  </h3>
                  <p>{dataHora(p.dataCriacao)}</p>
                </div>
                <Status valor={p.status} />
                <strong>{dinheiro(p.total)}</strong>
              </div>
              <details>
                <summary>Ver itens do pedido #{p.id}</summary>
                <Tabela
                  colunas={[
                    "Produto",
                    "Quantidade",
                    "Preço unitário",
                    "Subtotal",
                  ]}
                >
                  {p.itens.map((i) => (
                    <tr key={i.produtoId}>
                      <td>
                        {produto(i.produtoId)?.nome ||
                          `Produto #${i.produtoId}`}
                      </td>
                      <td>{i.quantidade}</td>
                      <td>{dinheiro(i.precoUnitario)}</td>
                      <td>{dinheiro(i.precoUnitario * i.quantidade)}</td>
                    </tr>
                  ))}
                </Tabela>
              </details>
              {p.status === "PENDENTE" && (
                <div className="actions">
                  <button
                    disabled={estado.salvando}
                    onClick={() =>
                      estado.executar(
                        () => api(`/pedidos/${p.id}/confirmar`, {}),
                        `Pedido #${p.id} confirmado. Saída registrada.`,
                      )
                    }
                  >
                    Confirmar pedido #{p.id}
                  </button>
                  <button
                    className="danger"
                    disabled={estado.salvando}
                    onClick={() =>
                      estado.executar(
                        () => api(`/pedidos/${p.id}/cancelar`, {}),
                        `Pedido #${p.id} cancelado. Reserva liberada.`,
                      )
                    }
                  >
                    Cancelar pedido #{p.id}
                  </button>
                </div>
              )}
            </article>
          ))}
      </section>
    </>
  );
}
