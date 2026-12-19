import 'server-only';

export type RevalidateOutcome = 'done' | 'not_configured' | 'failed';

/**
 * Pide a la web que regenere sus páginas tras publicar (una sola llamada; ARCHITECTURE.md §4.5).
 * Sin `SITE_URL` o `REVALIDATE_SECRET` no se llama: la web lo enseña al caducar su caché (una hora).
 * Un fallo no deshace la publicación: se avisa en pantalla.
 */
export async function revalidateWeb(
  env: Record<string, string | undefined> = process.env,
  fetchImpl: typeof fetch = fetch,
): Promise<RevalidateOutcome> {
  const site = env.SITE_URL?.replace(/\/$/, '');
  const secret = env.REVALIDATE_SECRET;
  if (!site || !secret || !/^https?:\/\//.test(site)) return 'not_configured';
  try {
    const response = await fetchImpl(`${site}/api/revalidate`, {
      method: 'POST',
      headers: { authorization: `Bearer ${secret}`, 'content-type': 'application/json' },
      body: JSON.stringify({ tags: ['listing'] }),
      signal: AbortSignal.timeout(5000),
      cache: 'no-store',
    });
    return response.ok ? 'done' : 'failed';
  } catch {
    return 'failed';
  }
}
