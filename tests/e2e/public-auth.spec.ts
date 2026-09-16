import { expect, test } from "@playwright/test";

test.describe("rotas públicas de autenticação", () => {
  test("redireciona visitante para o login", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login$/);
  });

  for (const path of ["/login", "/cadastro", "/recuperar-senha", "/redefinir-senha"]) {
    test(`${path} não é bloqueada pelo middleware`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBeLessThan(500);
      await expect(page).not.toHaveURL(/\/login\?next=/);
    });
  }
});
