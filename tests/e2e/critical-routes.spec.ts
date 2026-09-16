import { expect, test } from "@playwright/test";

const email = process.env.E2E_STUDENT_EMAIL;
const password = process.env.E2E_STUDENT_PASSWORD;

test.describe("matriz crítica autenticada", () => {
  test.setTimeout(90_000);
  test.skip(!email || !password, "Credenciais E2E locais não configuradas");

  test("rotas críticas não falham no servidor", async ({ page, request }) => {
    const response = await request.post("/api/auth/login", {
      data: { email, password },
    });
    expect(response.ok()).toBeTruthy();

    const routes = [
      "/aprender",
      "/atividades",
      "/pratica",
      "/ranking",
      "/perfil",
      "/loja",
      "/aprender/computador",
      "/notificacoes",
      "/suporte",
    ];

    for (const route of routes) {
      const routeResponse = await page.goto(route);
      expect(routeResponse?.status(), route).toBeLessThan(400);
      await expect(page.locator("body")).toBeVisible();
    }
  });
});

test("API de login não expõe detalhe interno", async ({ request }) => {
  const response = await request.post("/api/auth/login", {
    data: {
      email: "inexistente@example.test",
      password: "senha-invalida",
    },
  });
  expect(response.status()).toBe(401);
  const body = await response.text();
  expect(body).not.toMatch(/stack|supabase|postgres|auth\.users/i);
});
