'use server';

import { redirect } from 'next/navigation';
import { actorOf, requirePermission } from '@/lib/auth/session';
import { confirmSheetLoad } from '@/lib/sheet/sheet-uploads';

/** Paso 3 de "Subir hoja": cargar la hoja ya comprobada (la persona lo confirma con este botón). */
export async function confirmSheet(formData: FormData) {
  const user = await requirePermission('load_sheet');
  const id = String(formData.get('uploadId') ?? '');
  const allowMassMissing = formData.get('allowMassMissing') === 'on';
  const result = await confirmSheetLoad(id, actorOf(user), allowMassMissing);
  redirect(`/products/upload/${encodeURIComponent(id)}?resultado=${result}`);
}
