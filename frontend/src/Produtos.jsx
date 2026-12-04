import { useState } from "react";
import { api, dinheiro, numero } from "./api";
import { Cabecalho, Campo, Tabela, useDados } from "./common";

export default function Produtos({ admin }) {
  const estado = useDados(["/produtos"]);
  const [editando, setEditando] = useState(null);
  const produtos = estado.dados?.[0] || [];
  function salvar(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const dados = new FormData(form);
    const body = {
      sku: dados.get("sku"),
      nome: dados.get("nome"),
      descricao: dados.get("descricao"),
      precoAtual: numero(dados.get("preco")),
    };
    estado.executar(
      () =>
        api(
          editando ? `/produtos/${editando.id}` : "/produtos",
          body,
          editando ? "PUT" : "POST",
        ),
      editando ? "Produto atualizado." : "Produto cadastrado.",
      () => {
        form.reset();
        setEditando(null);
      },
    );
  }
  return (
    <>
      <Cabecalho
        titulo="Produtos"
        descricao="Catálogo e preços atuais da loja."
        estado={estado}
      />
      {admin && (
        <section className="panel">
          <h2>
            {editando ? `Editar produto #${editando.id}` : "Cadastrar produto"}
          </h2>
          <form key={editando?.id || "novo"} onSubmit={salvar}>
            <fieldset className="form-grid" disabled={estado.salvando}>
              <Campo titulo="SKU">
                <input
                  name="sku"
                  required
                  maxLength="40"
                  defaultValue={editando?.sku || ""}
                />
              </Campo>
              <Campo titulo="Nome do produto">
                <input
                  name="nome"
                  required
                  maxLength="100"
                  defaultValue={editando?.nome || ""}
                />
              </Campo>
              <Campo titulo="Preço (R$)">
                <input
                  name="preco"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="99999999.99"
                  required
                  defaultValue={editando?.precoAtual || ""}
                />
              </Campo>
              <Campo titulo="Descrição">
                <textarea
                  name="descricao"
                  rows="2"
                  defaultValue={editando?.descricao || ""}
                />
              </Campo>
              <div className="actions">
                <button type="submit">
                  {editando ? "Salvar alterações" : "Cadastrar produto"}
                </button>
                {editando && (
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => setEditando(null)}
                  >
                    Cancelar edição
                  </button>
                )}
              </div>
            </fieldset>
          </form>
        </section>
      )}
      <section className="panel">
        <h2>
          Catálogo <span className="count">{produtos.length}</span>
        </h2>
        <Tabela
          colunas={[
            "SKU",
            "Produto",
            "Descrição",
            "Preço",
            ...(admin ? ["Ações"] : []),
          ]}
          vazio={estado.dados && !produtos.length}
        >
          {produtos.map((p) => (
            <tr key={p.id}>
              <td>{p.sku}</td>
              <td>{p.nome}</td>
              <td>{p.descricao || "—"}</td>
              <td>{dinheiro(p.precoAtual)}</td>
              {admin && (
                <td>
                  <button
                    className="secondary compact"
                    disabled={estado.salvando}
                    onClick={() => {
                      setEditando(p);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    aria-label={`Editar ${p.nome}`}
                  >
                    Editar
                  </button>
                </td>
              )}
            </tr>
          ))}
        </Tabela>
      </section>
    </>
  );
}
