// Portada con su palabra clave propia, "tiendas de fútbol online" (03 §14, usuario 12-12-2026):
// title, description, H1, H2 y H3, preguntas frecuentes visibles y FAQPage con el mismo texto.
import { expect, test } from '@playwright/test';

const KEYWORD = /tiendas de fútbol online/i;

test.describe('portada: palabra clave "tiendas de fútbol online"', () => {
  test('title con la principal delante y la marca al final; description con la principal', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/^Tiendas de fútbol online: compara precios \| .+/);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description).toMatch(KEYWORD);
    const ogSiteName = await page.locator('meta[property="og:site_name"]').getAttribute('content');
    expect(ogSiteName).not.toMatch(KEYWORD);
  });

  test('H1, H2 de "Cómo comparamos…" y de preguntas, y una pregunta H3 con la principal', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Tiendas de fútbol online, comparadas con criterio',
    );
    await expect(
      page.getByRole('heading', { level: 2, name: 'Cómo comparamos las tiendas de fútbol online' }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        level: 2,
        name: 'Preguntas frecuentes sobre las tiendas de fútbol online',
      }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: KEYWORD })).toHaveCount(1);
    // "Material de fútbol" es de /material-de-entrenamiento/ (03 §14.12, P3 A).
    expect(await page.content()).not.toMatch(/material de fútbol/i);
  });

  test('las 4 preguntas se abren y el FAQPage lleva el mismo texto que se ve', async ({ page }) => {
    await page.goto('/');
    const faq = page.getByRole('region', {
      name: 'Preguntas frecuentes sobre las tiendas de fútbol online',
    });
    await expect(faq.locator('details')).toHaveCount(4);
    await faq.getByText('¿Vendéis vosotros?').click();
    const answer = faq.locator('details[open] p');
    await expect(answer).toContainText('Somos un comparador');
    const ld = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').first().textContent())!,
    ) as {
      '@graph': {
        '@type': string;
        mainEntity?: { name: string; acceptedAnswer: { text: string } }[];
      }[];
    };
    const faqPage = ld['@graph'].find((n) => n['@type'] === 'FAQPage')!;
    expect(faqPage.mainEntity).toHaveLength(4);
    expect(faqPage.mainEntity![0]!.acceptedAnswer.text).toBe(await answer.textContent());
  });

  test('las fotos de fondo son decorativas: sin alt', async ({ page }) => {
    await page.goto('/');
    const alts = await page
      .locator('[aria-hidden="true"] img')
      .evaluateAll((imgs) => imgs.map((img) => img.getAttribute('alt')));
    expect(alts.length).toBeGreaterThan(0);
    expect(alts.every((alt) => alt === '')).toBe(true);
  });
});
