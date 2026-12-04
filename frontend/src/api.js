export async function api(
  path,
  body,
  method = body === undefined ? "GET" : "POST",
) {
  const token = sessionStorage.getItem("stockreserve-token");
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error(
      "Não foi possível conectar ao servidor. Confira a conexão e tente novamente.",
    );
  }
  const data =
    response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && path !== "/auth/login")
      window.dispatchEvent(new Event("sessao-expirada"));
    const fields = data?.erros
      ?.map((e) => `${e.campo}: ${e.mensagem}`)
      .join("; ");
    throw new Error(
      fields ||
        data?.detail ||
        "Não foi possível concluir a operação. Tente novamente.",
    );
  }
  return data;
}
export const dinheiro = (value) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    value,
  );
export const dataHora = (value) => new Date(value).toLocaleString("pt-BR");
export const numero = (value) => Number(value);
