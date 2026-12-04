import { useState } from "react";
import { api, dataHora, numero } from "./api";
import { Cabecalho, Campo, Status, Tabela, useDados } from "./common";

export default function Estoque({ admin }) {
  const estado = useDados(["/produtos", "/estoque", "/estoque/movimentacoes"]);
  const [filtro, setFiltro] = useState("");
  const [produtos, estoques, movimentos] = estado.dados || [[], [], []];
  const nome = (id) =>
    produtos.find((p) => p.id === id)?.nome || `Produto #${id}`;
  const visiveis = estoques.filter(
    (e) => !filtro || e.produtoId === numero(filtro),
  );
  const historico = movimentos
    .filter((m) => !filtro || m.produtoId === numero(filtro))
    .slice()
    .reverse();
  function entrada(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const dados = new FormData(form);
    estado.executar(
      () =>
        api("/estoque/entradas", {
          produtoId: numero(dados.get("produto")),
          quantidade: numero(dados.get("quantidade")),
        }),
      "Entrada registrada.",
      () => form.reset(),
    );
  }
  return (
    <>
      <Cabecalho
        titulo="Estoque"
        descricao="Acompanhe os saldos e as movimentações da loja."
        estado={estado}
      />
      <div className="stock-intro">
        <p>
          O saldo disponível corresponde ao estoque físico menos as reservas dos
          pedidos pendentes.
        </p>
        <Campo titulo="Filtrar por produto">
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todos os produtos</option>
            {produtos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} · {p.sku}
              </option>
            ))}
          </select>
        </Campo>
      </div>
      <section className="panel">
        <h2>Saldos por produto</h2>
        <Tabela
          colunas={["Produto", "Físico", "Reservado", "Disponível"]}
          vazio={estado.dados && !visiveis.length}
        >
          {visiveis.map((e) => (
            <tr key={e.produtoId}>
              <td>{nome(e.produtoId)}</td>
              <td>{e.saldoFisico}</td>
              <td>{e.reservado}</td>
              <td>
                <strong className={e.disponivel === 0 ? "zero" : "available"}>
                  {e.disponivel}
                </strong>
              </td>
            </tr>
          ))}
        </Tabela>
      </section>
      {admin && (
        <section className="panel">
          <h2>Registrar entrada</h2>
          <form onSubmit={entrada}>
            <fieldset
              className="form-grid"
              disabled={estado.salvando || !produtos.length}
            >
              <Campo titulo="Produto da entrada">
                <select name="produto" required defaultValue="">
                  <option value="" disabled>
                    Selecione um produto
                  </option>
                  {produtos.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome} · {p.sku}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo titulo="Quantidade">
                <input
                  name="quantidade"
                  type="number"
                  min="1"
                  max="2147483647"
                  step="1"
                  required
                />
              </Campo>
              <div className="actions">
                <button type="submit">Registrar entrada</button>
              </div>
            </fieldset>
          </form>
          {!produtos.length && (
            <p>Cadastre um produto para registrar a primeira entrada.</p>
          )}
        </section>
      )}
      <section className="panel">
        <h2>Histórico de movimentações</h2>
        <Tabela
          colunas={[
            "Data",
            "Produto",
            "Tipo",
            "Quantidade",
            "Pedido",
            "Responsável",
          ]}
          vazio={estado.dados && !historico.length}
        >
          {historico.map((m) => (
            <tr key={m.id}>
              <td>{dataHora(m.dataMovimentacao)}</td>
              <td>{nome(m.produtoId)}</td>
              <td>
                <Status valor={m.tipo} />
              </td>
              <td>{m.quantidade}</td>
              <td>{m.pedidoId ? `#${m.pedidoId}` : "Reposição"}</td>
              <td>Usuário #{m.usuarioId}</td>
            </tr>
          ))}
        </Tabela>
      </section>
    </>
  );
}
