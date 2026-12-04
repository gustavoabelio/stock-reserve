import { useEffect, useState } from "react";
import { api } from "./api";
import Produtos from "./Produtos";
import Pessoas from "./Pessoas";
import Estoque from "./Estoque";
import Pedidos from "./Pedidos";
import { Campo } from "./common";

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [iniciando, setIniciando] = useState(true);
  const [pagina, setPagina] = useState("Estoque");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    function expirar() {
      sessionStorage.removeItem("stockreserve-token");
      setUsuario(null);
      setErro("Sua sessão expirou. Entre novamente para continuar.");
    }
    window.addEventListener("sessao-expirada", expirar);
    if (sessionStorage.getItem("stockreserve-token")) {
      api("/auth/me")
        .then(setUsuario)
        .catch((e) => setErro(e.message))
        .finally(() => setIniciando(false));
    } else setIniciando(false);
    return () => window.removeEventListener("sessao-expirada", expirar);
  }, []);
  async function entrar(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setOcupado(true);
    setErro("");
    try {
      const login = await api("/auth/login", {
        email: form.get("email"),
        senha: form.get("senha"),
      });
      sessionStorage.setItem("stockreserve-token", login.accessToken);
      setUsuario(login.usuario);
      setPagina("Estoque");
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupado(false);
    }
  }
  async function sair() {
    setOcupado(true);
    setErro("");
    try {
      await api("/auth/logout", {});
      sessionStorage.removeItem("stockreserve-token");
      setUsuario(null);
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupado(false);
    }
  }
  const marca = (
    <div className="brand">
      <svg
        width="30"
        height="30"
        viewBox="0 0 30 30"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3 8L15 2L27 8L15 14Z M3 15L15 21L27 15 M3 22L15 28L27 22"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      <strong>StockReserve</strong>
    </div>
  );
  if (iniciando)
    return (
      <div className="login-wrap">
        <p role="status">Verificando sessão…</p>
      </div>
    );
  if (!usuario)
    return (
      <main className="login-wrap">
        <section className="login-card">
          {marca}
          <h1>Bem-vindo de volta</h1>
          <p>Entre para gerenciar os pedidos e o estoque da loja.</p>
          {erro && (
            <p role="alert" className="notice error">
              {erro}
            </p>
          )}
          <form onSubmit={entrar}>
            <fieldset disabled={ocupado}>
              <Campo titulo="E-mail">
                <input
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  maxLength="150"
                />
              </Campo>
              <Campo titulo="Senha">
                <input
                  name="senha"
                  type="password"
                  autoComplete="current-password"
                  required
                  maxLength="64"
                />
              </Campo>
              <button type="submit">{ocupado ? "Entrando…" : "Entrar"}</button>
            </fieldset>
          </form>
        </section>
      </main>
    );
  const admin = usuario.perfil === "ADMIN";
  return (
    <div className="app-layout">
      <aside>
        {marca}
        <nav aria-label="Menu principal">
          {[
            "Estoque",
            "Produtos",
            "Clientes",
            "Pedidos",
            ...(admin ? ["Usuários"] : []),
          ].map((item) => (
            <button
              key={item}
              aria-current={pagina === item ? "page" : undefined}
              onClick={() => setPagina(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="account">
          <span>{usuario.email}</span>
          <small>{admin ? "Administrador" : "Operador"}</small>
          <button className="secondary" disabled={ocupado} onClick={sair}>
            {ocupado ? "Saindo…" : "Sair"}
          </button>
        </div>
      </aside>
      <main className="content">
        {erro && (
          <p role="alert" className="notice error">
            {erro}
          </p>
        )}
        {pagina === "Produtos" && <Produtos admin={admin} />}
        {pagina === "Clientes" && <Pessoas key="clientes" />}
        {pagina === "Usuários" && admin && <Pessoas key="usuarios" usuarios />}
        {pagina === "Estoque" && <Estoque admin={admin} />}
        {pagina === "Pedidos" && <Pedidos />}
      </main>
    </div>
  );
}
