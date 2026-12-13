import { expect, test } from '@playwright/test';

// 16-wpo A2: la primera pregunta del asistente viene en el HTML (sin JavaScript también).
test('asistente: la primera pregunta llega pintada desde el servidor', async ({ request }) => {
  const html = await (await request.get('/encuentra-tu-bota/')).text();
  expect(html).toContain('id="finder-progress"');
  expect(html).toMatch(/<h2[^>]*aria-describedby="finder-progress"[^>]*>[^<]+</);
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('asistente: se ve la primera pregunta', async ({ page }) => {
    await page.goto('/encuentra-tu-bota/');
    await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
  });
});
