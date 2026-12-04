import { test, expect } from "@playwright/test";

async function entrar(page, email, senha) {
  await expect(
    page.getByRole("button", { name: "Entrar", exact: true }),
  ).toBeVisible();
  await page.getByLabel("E-mail", { exact: true }).fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(senha);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Estoque", exact: true }),
  ).toBeVisible();
}
async function navegar(page, nome) {
  await page
    .getByRole("navigation")
    .getByRole("button", { name: nome, exact: true })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: nome, exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Carregando dados…", { exact: true }),
  ).toBeHidden();
}
async function selecionar(page, campo, texto) {
  const select = page.getByLabel(campo, { exact: true });
  const value = await select
    .locator("option")
    .filter({ hasText: texto })
    .getAttribute("value");
  await select.selectOption(value);
}

test("fluxo completo pelos formulários, permissões e tela móvel", async ({
  page,
}) => {
  const senha = process.env.APP_ADMIN_PASSWORD;
  if (!senha)
    throw new Error(
      "Defina APP_ADMIN_PASSWORD ou configure o .env antes de executar o teste.",
    );
  const sufixo = Date.now();
  const cliente = `Cliente navegador ${sufixo}`;
  const produto = `Produto navegador ${sufixo}`;
  const operadorEmail = `operador-${sufixo}@teste.com`;
  const falhas = [];
  page.on("pageerror", (e) => falhas.push(e.message));
  await page.goto("/");
  await entrar(page, process.env.APP_ADMIN_EMAIL || "admin@local.test", senha);
  await navegar(page, "Clientes");
  await page.getByLabel("Nome", { exact: true }).fill(cliente);
  await page
    .getByLabel("E-mail", { exact: true })
    .fill(`cliente-${sufixo}@teste.com`);
  await page
    .getByRole("button", { name: "Cadastrar cliente", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Cliente cadastrado." }),
  ).toBeVisible();
  await navegar(page, "Produtos");
  await page.getByLabel("SKU", { exact: true }).fill(`WEB-${sufixo}`);
  await page.getByLabel("Nome do produto").fill(produto);
  await page.getByLabel("Preço (R$)", { exact: true }).fill("25.50");
  await page
    .getByRole("button", { name: "Cadastrar produto", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Produto cadastrado." }),
  ).toBeVisible();
  await navegar(page, "Estoque");
  await selecionar(page, "Produto da entrada", produto);
  await page.getByLabel("Quantidade", { exact: true }).fill("5");
  await page
    .getByRole("button", { name: "Registrar entrada", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Entrada registrada." }),
  ).toBeVisible();
  await navegar(page, "Pedidos");
  await selecionar(page, "Cliente do pedido", cliente);
  await selecionar(page, "Produto 1", produto);
  await page.getByLabel("Quantidade 1", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Criar pedido e reservar" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Pedido criado." }),
  ).toBeVisible();
  await navegar(page, "Estoque");
  const saldo = page
    .getByRole("table")
    .first()
    .getByRole("row")
    .filter({ hasText: produto });
  await expect(saldo.getByRole("cell")).toHaveText([produto, "5", "2", "3"]);
  await navegar(page, "Pedidos");
  let pedido = page.locator("article").filter({ hasText: cliente }).first();
  await pedido.getByText(/Ver itens do pedido/).click();
  await expect(pedido.getByRole("cell")).toHaveText([
    produto,
    "2",
    /25,50/,
    /51,00/,
  ]);
  await pedido.getByRole("button", { name: /Confirmar pedido/ }).click();
  await expect(pedido.getByText("CONFIRMADO", { exact: true })).toBeVisible();
  await selecionar(page, "Cliente do pedido", cliente);
  await selecionar(page, "Produto 1", produto);
  await page.getByRole("button", { name: "Criar pedido e reservar" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Pedido criado." }),
  ).toBeVisible();
  pedido = page.locator("article").filter({ hasText: cliente }).first();
  await pedido.getByRole("button", { name: /Cancelar pedido/ }).click();
  await expect(pedido.getByText("CANCELADO", { exact: true })).toBeVisible();
  // Erro real de disponibilidade é exibido, sem apagar o formulário.
  await selecionar(page, "Cliente do pedido", cliente);
  await selecionar(page, "Produto 1", produto);
  await page.getByLabel("Quantidade 1", { exact: true }).fill("4");
  await page.getByRole("button", { name: "Criar pedido e reservar" }).click();
  await expect(page.getByRole("alert")).toContainText("Estoque insuficiente");
  await navegar(page, "Estoque");
  await expect(saldo.getByRole("cell")).toHaveText([produto, "3", "0", "3"]);
  await page.reload();
  await expect(saldo.getByRole("cell")).toHaveText([produto, "3", "0", "3"]);
  await navegar(page, "Produtos");
  await page
    .getByRole("button", { name: `Editar ${produto}`, exact: true })
    .click();
  await page.getByLabel("Preço (R$)", { exact: true }).fill("40.00");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Produto atualizado." }),
  ).toBeVisible();
  await navegar(page, "Pedidos");
  const confirmado = page
    .locator("article")
    .filter({ hasText: cliente })
    .filter({ hasText: "CONFIRMADO" });
  await expect(confirmado).toContainText("51,00");
  await navegar(page, "Usuários");
  await page.getByLabel("Nome", { exact: true }).fill("Operador navegador");
  await page.getByLabel("E-mail", { exact: true }).fill(operadorEmail);
  await page.getByLabel("Senha inicial").fill("SenhaOperador12345");
  await page
    .getByRole("button", { name: "Cadastrar usuário", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "Usuário cadastrado." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sair", exact: true }).click();
  await entrar(page, operadorEmail, "SenhaOperador12345");
  await expect(
    page.getByRole("navigation").getByRole("button", { name: "Usuários" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Registrar entrada", exact: true }),
  ).toHaveCount(0);
  await navegar(page, "Produtos");
  await expect(
    page.getByRole("button", { name: "Cadastrar produto", exact: true }),
  ).toHaveCount(0);
  const token = await page.evaluate(() =>
    sessionStorage.getItem("stockreserve-token"),
  );
  const negado = await page.request.post("/api/produtos", {
    headers: { Authorization: `Bearer ${token}` },
    data: {},
  });
  expect(negado.status()).toBe(403);
  await navegar(page, "Pedidos");
  await selecionar(page, "Cliente do pedido", cliente);
  await selecionar(page, "Produto 1", produto);
  await page.getByRole("button", { name: "Criar pedido e reservar" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Pedido criado." }),
  ).toBeVisible();
  await page
    .locator("article")
    .filter({ hasText: cliente })
    .first()
    .getByRole("button", { name: /Cancelar pedido/ })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "cancelado." }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await navegar(page, "Estoque");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await expect(saldo.getByRole("cell")).toHaveText([produto, "3", "0", "3"]);
  await page.screenshot({
    path: "/tmp/stockreserve-mobile.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Sair", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Entrar", exact: true }),
  ).toBeVisible();
  expect(falhas).toEqual([]);
});
