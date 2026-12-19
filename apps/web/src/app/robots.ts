import type { MetadataRoute } from 'next';
import { env } from '@/env';

/**
 * robots.txt (CLAUDE.md y 03 §7.8): se permiten los rastreadores de búsqueda y de respuesta de IA;
 * se bloquean los de entrenamiento. Búsqueda, comparador y salida a tienda, fuera. Fuera de
 * producción, todo bloqueado (además de la cabecera noindex de proxy.ts).
 */
export default function robots(): MetadataRoute.Robots {
  if (!env.isProduction) {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/buscar', '/comparar', '/mi-lista', '/ir/', '/go/', '/api/'],
      },
      {
        userAgent: [
          'GPTBot',
          'ClaudeBot',
          'Google-Extended',
          'CCBot',
          'anthropic-ai',
          'Bytespider',
          'meta-externalagent',
          'Applebot-Extended',
        ],
        disallow: '/',
      },
    ],
    sitemap: `${env.siteUrl}/sitemap.xml`,
  };
}
