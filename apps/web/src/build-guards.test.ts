import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

/**
 * Bloqueos de producción (13-security A-3): Vercel tiene que ejecutar el script `build` de
 * apps/web/package.json, que lleva el aviso de Amazon y el de textos legales. vercel.json fija el
 * comando (prevalece sobre el del panel de Vercel) para que nadie lo cambie sin verlo en el repositorio.
 */
describe('compilación de la web en Vercel', () => {
  it('vercel.json fija el comando de compilación al script build', () => {
    const vercel = JSON.parse(read('../vercel.json')) as { buildCommand?: string };
    expect(vercel.buildCommand).toBe('pnpm run build');
  });

  it('el script build lleva los avisos de Amazon, de la dirección y de textos legales', () => {
    const pkg = JSON.parse(read('../package.json')) as { scripts: Record<string, string> };
    expect(pkg.scripts.build).toMatch(/check-amazon-disclosure\.mjs/);
    expect(pkg.scripts.build).toMatch(/check-site-url\.mjs/);
    expect(pkg.scripts.build).toMatch(/next build/);
    expect(pkg.scripts.build).toMatch(/check-legal\.mjs/);
  });
});
