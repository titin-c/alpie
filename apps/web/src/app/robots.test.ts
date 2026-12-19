import type { MetadataRoute } from 'next';
import { afterEach, describe, expect, it, vi } from 'vitest';

type Group = {
  userAgent?: string | string[];
  allow?: string | string[];
  disallow?: string | string[];
};
const list = <T>(v: T | T[] | undefined): T[] =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];

/**
 * Lectura de robots.txt como la hace un rastreador (RFC 9309): el grupo de su nombre o, si no hay,
 * el de "*"; dentro, la regla más larga que case con la ruta; a igualdad, gana allow.
 */
function isAllowed(robots: MetadataRoute.Robots, userAgent: string, path: string): boolean {
  const groups = list(robots.rules as Group | Group[] | undefined);
  const named = groups.filter((g) =>
    list(g.userAgent).some((ua) => ua.toLowerCase() === userAgent.toLowerCase()),
  );
  const chosen = named.length > 0 ? named : groups.filter((g) => list(g.userAgent).includes('*'));
  let best: { len: number; allow: boolean } = { len: -1, allow: true };
  for (const group of chosen) {
    for (const [rules, allow] of [
      [list(group.allow), true],
      [list(group.disallow), false],
    ] as const) {
      for (const rule of rules) {
        if (
          rule &&
          path.startsWith(rule) &&
          (rule.length > best.len || (rule.length === best.len && allow))
        ) {
          best = { len: rule.length, allow };
        }
      }
    }
  }
  return best.allow;
}

async function loadRobots(vercelEnv: string | undefined) {
  vi.resetModules();
  vi.stubEnv('VERCEL_ENV', vercelEnv);
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://web.example');
  const { default: robots } = await import('./robots');
  return robots();
}

afterEach(() => {
  vi.unstubAllEnvs();
});

// CLAUDE.md (SEO, decisiones del paso 3): permitir búsqueda y respuesta de IA; bloquear entrenamiento.
const SEARCH_AND_ANSWER = [
  'Googlebot',
  'Bingbot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Claude-SearchBot',
  'Claude-User',
];
const TRAINING = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot'];

describe('robots.txt en producción', () => {
  it.each(SEARCH_AND_ANSWER)('permite %s en las páginas públicas', async (bot) => {
    const robots = await loadRobots('production');
    expect(isAllowed(robots, bot, '/')).toBe(true);
    expect(isAllowed(robots, bot, '/botas-de-futbol/ninos/')).toBe(true);
    expect(isAllowed(robots, bot, '/producto/bota-a/')).toBe(true);
  });

  it.each(TRAINING)('bloquea %s en toda la web', async (bot) => {
    const robots = await loadRobots('production');
    expect(isAllowed(robots, bot, '/')).toBe(false);
    expect(isAllowed(robots, bot, '/guias/talla-de-balon/')).toBe(false);
  });

  it('búsqueda interna, comparador, salida a tienda y API, fuera para todos', async () => {
    const robots = await loadRobots('production');
    for (const path of [
      '/buscar/?q=botas',
      '/comparar/?ids=1,2',
      '/mi-lista/?ids=1',
      '/ir/oferta-1/',
      '/api/x',
    ]) {
      expect(isAllowed(robots, 'Googlebot', path)).toBe(false);
    }
  });

  it('anuncia el sitemap con la URL del entorno', async () => {
    expect((await loadRobots('production')).sitemap).toBe('https://web.example/sitemap.xml');
  });
});

describe('robots.txt fuera de producción', () => {
  it.each([['preview'], ['development'], [undefined]])(
    'VERCEL_ENV=%s: todo bloqueado',
    async (env) => {
      const robots = await loadRobots(env);
      for (const bot of [...SEARCH_AND_ANSWER, ...TRAINING]) {
        expect(isAllowed(robots, bot, '/')).toBe(false);
      }
      expect(robots.sitemap).toBeUndefined();
    },
  );
});
