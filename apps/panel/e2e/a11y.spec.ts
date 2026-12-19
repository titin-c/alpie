// Accesibilidad automatizable con axe-core (WCAG 2.2 A y AA) en todas las pantallas del panel, en
// escritorio y móvil. Complementa la revisión manual (accessibility-agent).
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { signIn } from './helpers';

const require = createRequire(import.meta.url);
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

type Violation = { id: string; impact: string; nodes: { target: string[] }[] };

async function axe(page: Page): Promise<string[]> {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async () => {
    const result = await (
      window as unknown as {
        axe: { run: (c: Document, o: object) => Promise<{ violations: Violation[] }> };
      }
    ).axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    return result.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      nodes: v.nodes.map((n) => ({ target: n.target })),
    }));
  });
  return violations.map(
    (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
}

test('login sin errores de axe', async ({ page }) => {
  await page.goto('/login');
  expect(await axe(page)).toEqual([]);
});

for (const [name, url] of [
  ['Hoy', '/'],
  ['Revisar', '/review'],
  ['Revisión: aviso del importador', '/review/cola-datos-contradictorios'],
  ['Revisión: texto con diferencias', '/review/cola-cambio-hub'],
  ['Revisión: bloqueada', '/review/cola-mas-vendidos'],
  ['Páginas', '/pages'],
  ['Editor de una guía', '/pages/pagina-talla-balon'],
  ['Editor de la portada', '/pages/pagina-portada'],
  ['Editor de un hub con revisión en curso', '/pages/pagina-guantes'],
  ['Vista previa', '/pages/pagina-guantes/preview'],
  ['Productos', '/products'],
  ['Subir hoja', '/products/upload'],
  ['Registro', '/changes'],
  ['Ajustes', '/settings'],
]) {
  test(`${name} sin errores de axe y sin errores de consola`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await signIn(page, 'Persona de ejemplo 1');
    await page.goto(url);
    expect(await axe(page)).toEqual([]);
    // Con los desplegables de acción abiertos (formularios de editar y comentar).
    for (const summary of await page.locator('main summary').all()) await summary.click();
    expect(await axe(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('el foco se ve en los enlaces del menú y hay salto al contenido', async ({ page }) => {
  await signIn(page, 'Persona de ejemplo 1');
  await page.goto('/review');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
});
