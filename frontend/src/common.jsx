import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useState,
} from "react";
import { api } from "./api";

export function useDados(paths) {
  const key = JSON.stringify(paths);
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const carregar = useCallback(async () => {
    const values = await Promise.all(JSON.parse(key).map((path) => api(path)));
    setDados(values);
  }, [key]);
  const atualizar = useCallback(async () => {
    setCarregando(true);
    setErro("");
    try {
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }, [carregar]);
  useEffect(() => {
    atualizar();
  }, [atualizar]);
  async function executar(operacao, mensagem, limpar = () => {}) {
    setSalvando(true);
    setErro("");
    setSucesso("");
    try {
      await operacao();
      limpar();
      try {
        await carregar();
      } catch {
        setErro(
          "Operação concluída, mas a lista não pôde ser atualizada. Clique em Atualizar.",
        );
      }
      setSucesso(mensagem);
    } catch (e) {
      setErro(e.message);
    } finally {
      setSalvando(false);
    }
  }
  return { dados, carregando, salvando, erro, sucesso, atualizar, executar };
}
export function Estado({ estado }) {
  return (
    <>
      {estado.carregando && (
        <p role="status" className="notice">
          Carregando dados…
        </p>
      )}
      {estado.salvando && (
        <p role="status" className="notice">
          Salvando…
        </p>
      )}
      {estado.erro && (
        <p role="alert" className="notice error">
          {estado.erro}
        </p>
      )}
      {estado.sucesso && (
        <p role="status" className="notice success">
          {estado.sucesso}
        </p>
      )}
    </>
  );
}
export function Cabecalho({ titulo, descricao, estado }) {
  return (
    <>
      <header className="page-heading">
        <div>
          <h1>{titulo}</h1>
          <p>{descricao}</p>
        </div>
        <button
          className="secondary"
          disabled={estado.carregando || estado.salvando}
          onClick={estado.atualizar}
        >
          Atualizar
        </button>
      </header>
      <Estado estado={estado} />
    </>
  );
}
export function Tabela({ colunas, children, vazio }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {colunas.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
      {vazio && <p className="empty">Nenhum registro encontrado.</p>}
    </div>
  );
}
export function Campo({ titulo, children }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{titulo}</label>
      {Children.map(children, (child) =>
        isValidElement(child) &&
        ["input", "select", "textarea"].includes(child.type)
          ? cloneElement(child, { id })
          : child,
      )}
    </div>
  );
}
export function Status({ valor }) {
  return <span className={`badge ${valor.toLowerCase()}`}>{valor}</span>;
}
