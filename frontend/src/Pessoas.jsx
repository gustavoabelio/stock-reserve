import { api } from "./api";
import { Cabecalho, Campo, Tabela, useDados } from "./common";

export default function Pessoas({ usuarios = false }) {
  const path = usuarios ? "/usuarios" : "/clientes";
  const estado = useDados([path]);
  const registros = estado.dados?.[0] || [];
  const singular = usuarios ? "usuário" : "cliente";
  function salvar(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const dados = new FormData(form);
    const body = {
      nome: dados.get("nome"),
      email: dados.get("email"),
      ...(usuarios
        ? { senha: dados.get("senha"), perfil: dados.get("perfil") }
        : {}),
    };
    estado.executar(
      () => api(path, body),
      `${usuarios ? "Usuário" : "Cliente"} cadastrado.`,
      () => form.reset(),
    );
  }
  return (
    <>
      <Cabecalho
        titulo={usuarios ? "Usuários" : "Clientes"}
        descricao={
          usuarios
            ? "Funcionários e permissões de acesso ao sistema."
            : "Compradores e seus dados de contato."
        }
        estado={estado}
      />
      <section className="panel">
        <h2>Cadastrar {singular}</h2>
        <form onSubmit={salvar}>
          <fieldset className="form-grid" disabled={estado.salvando}>
            <Campo titulo="Nome">
              <input name="nome" required maxLength="100" autoComplete="name" />
            </Campo>
            <Campo titulo="E-mail">
              <input
                name="email"
                type="email"
                required
                maxLength="150"
                autoComplete="email"
              />
            </Campo>
            {usuarios && (
              <>
                <Campo titulo="Senha inicial">
                  <input
                    name="senha"
                    type="password"
                    required
                    minLength="12"
                    maxLength="64"
                    autoComplete="new-password"
                  />
                  <small>De 12 a 64 caracteres, até 72 bytes em UTF-8.</small>
                </Campo>
                <Campo titulo="Perfil">
                  <select name="perfil" defaultValue="OPERADOR">
                    <option value="OPERADOR">Operador</option>
                    <option value="ADMIN">Administrador</option>
                  </select>
                </Campo>
              </>
            )}
            <div className="actions">
              <button type="submit">Cadastrar {singular}</button>
            </div>
          </fieldset>
        </form>
      </section>
      <section className="panel">
        <h2>
          {usuarios ? "Usuários cadastrados" : "Clientes cadastrados"}{" "}
          <span className="count">{registros.length}</span>
        </h2>
        <Tabela
          colunas={[
            "Código",
            "Nome",
            "E-mail",
            ...(usuarios ? ["Perfil"] : []),
          ]}
          vazio={estado.dados && !registros.length}
        >
          {registros.map((p) => (
            <tr key={p.id}>
              <td>#{p.id}</td>
              <td>{p.nome}</td>
              <td>{p.email}</td>
              {usuarios && (
                <td>{p.perfil === "ADMIN" ? "Administrador" : "Operador"}</td>
              )}
            </tr>
          ))}
        </Tabela>
      </section>
    </>
  );
}
