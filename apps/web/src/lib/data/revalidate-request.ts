import { timingSafeEqual } from 'node:crypto';

/**
 * Petición de regenerar páginas que manda el panel al publicar (ARCHITECTURE.md §4.4 y §4.5; ronda 12):
 * `POST /api/revalidate` con `Authorization: Bearer {REVALIDATE_SECRET}` y `{ "tags": [...] }`. Solo
 * etiquetas conocidas; sin secreto configurado, nadie puede pedirlo (falla cerrado).
 */
export const REVALIDATE_TAGS = ['listing', 'redirects'] as const;
export type RevalidateTag = (typeof REVALIDATE_TAGS)[number];

export function isAuthorized(header: string | null, secret: string | undefined): boolean {
  if (!secret || secret.length < 16 || !header?.startsWith('Bearer ')) return false;
  const given = Buffer.from(header.slice('Bearer '.length));
  const expected = Buffer.from(secret);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export function tagsOf(body: unknown): RevalidateTag[] | null {
  const tags = (body as { tags?: unknown } | null)?.tags;
  if (!Array.isArray(tags) || tags.length === 0 || tags.length > 10) return null;
  if (!tags.every((t) => (REVALIDATE_TAGS as readonly unknown[]).includes(t))) return null;
  return [...new Set(tags as RevalidateTag[])];
}
