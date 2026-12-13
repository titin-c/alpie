'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { actorOf, requirePermission } from '@/lib/auth/session';
import { getPanelSource } from './panel-source';
import { withResult } from './result-url';

/** Deshacer un cambio o un lote entero (Registro y mensaje "Deshacer" tras una acción). */
export async function undoChange(formData: FormData) {
  const user = await requirePermission('undo');
  const returnTo = safeReturn(formData.get('returnTo'));
  const changeId = String(formData.get('changeId') ?? '');
  const batchId = String(formData.get('batchId') ?? '');
  const source = getPanelSource();
  const subject = String(formData.get('subject') ?? '');
  const result = batchId
    ? await source.undoBatch(batchId, actorOf(user))
    : await source.undo(changeId, actorOf(user));
  revalidatePath('/', 'layout');
  redirect(
    result.ok
      ? withResult(returnTo, { hecho: 'undo', asunto: subject, cambio: result.changeId })
      : withResult(returnTo, { error: result.error, detalle: result.detail }),
  );
}

/** Solo rutas internas del panel (nunca una dirección completa: evita redirecciones abiertas). */
function safeReturn(value: FormDataEntryValue | null): string {
  const path = typeof value === 'string' ? value : '/changes';
  return path.startsWith('/') && !path.startsWith('//') ? path : '/changes';
}
