import { clearCatalogSnapshot } from '@repo/db/catalog';
import { revalidatePath, revalidateTag } from 'next/cache';
import { isAuthorized, tagsOf } from '@/lib/data/revalidate-request';

/**
 * Regenera la web tras publicar en el panel (ARCHITECTURE.md §4.4; ronda 12). `expire: 0`: la
 * siguiente visita ya ve lo publicado (con 'max' la primera vería aún lo anterior, y quien acaba de
 * publicar pensaría que no ha funcionado). Las páginas usan todas la foto del catálogo (etiqueta
 * `listing`), así que se regeneran todas al visitarlas; el tráfico de ahora lo permite.
 */
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!isAuthorized(request.headers.get('authorization'), process.env.REVALIDATE_SECRET)) {
    return Response.json({ revalidated: false }, { status: 401 });
  }
  const tags = tagsOf(await request.json().catch(() => null));
  if (!tags) return Response.json({ revalidated: false }, { status: 400 });
  clearCatalogSnapshot();
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  if (tags.includes('listing')) revalidatePath('/', 'layout');
  return Response.json({ revalidated: true, tags });
}
