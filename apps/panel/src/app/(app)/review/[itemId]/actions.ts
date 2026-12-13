'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { actorOf, requirePermission } from '@/lib/auth/session';
import { getPanelSource } from '@/lib/data/panel-source';
import { withResult } from '@/lib/data/result-url';
import { queueSubject } from '@/lib/data/subject';
import { PRODUCT_FIELD_KEYS } from '@/lib/data/types';

const REVISION_KEYS = ['title', 'description', 'h1', 'body'] as const;

async function context(formData: FormData) {
  const user = await requirePermission('review');
  const id = String(formData.get('itemId') ?? '');
  const source = getPanelSource();
  const [item, products, pages] = await Promise.all([
    source.getQueueItem(id),
    source.listProducts(),
    source.listPages(),
  ]);
  const subject = item ? queueSubject(item, products, pages) : '';
  return { user, id, source, subject };
}

/** Tras decidir, al siguiente elemento de la cola (09b FP1, paso 4); si no queda, a la cola. */
async function goNext(id: string, params: Record<string, string>) {
  revalidatePath('/', 'layout');
  const next = (await getPanelSource().listQueue()).find((q) => q.id !== id);
  redirect(withResult(next ? `/review/${next.id}` : '/review', params));
}

const fail = (id: string, error: string, open?: string) => {
  redirect(withResult(`/review/${id}`, { error, abrir: open }));
};

export async function approveItem(formData: FormData) {
  const { user, id, source, subject } = await context(formData);
  const result = await source.approve(id, actorOf(user));
  if (!result.ok) return fail(id, result.error);
  await goNext(id, { hecho: 'approve', asunto: subject, cambio: result.changeId });
}

export async function requestChanges(formData: FormData) {
  const { user, id, source, subject } = await context(formData);
  const result = await source.requestChanges(
    id,
    actorOf(user),
    String(formData.get('comment') ?? ''),
  );
  if (!result.ok) return fail(id, result.error, 'cambios');
  await goNext(id, { hecho: 'request_changes', asunto: subject, cambio: result.changeId });
}

export async function discardItem(formData: FormData) {
  const { user, id, source, subject } = await context(formData);
  const result = await source.discard(id, actorOf(user), String(formData.get('comment') ?? ''));
  if (!result.ok) return fail(id, result.error, 'descartar');
  await goNext(id, { hecho: 'discard', asunto: subject, cambio: result.changeId });
}

export async function editItem(formData: FormData) {
  const { user, id, source, subject } = await context(formData);
  const values: Record<string, string> = {};
  for (const key of [...PRODUCT_FIELD_KEYS, ...REVISION_KEYS]) {
    const v = formData.get(key);
    if (typeof v === 'string') values[key] = v.trim();
  }
  const result = await source.edit(id, actorOf(user), values);
  if (!result.ok) return fail(id, result.error, 'editar');
  revalidatePath('/', 'layout');
  redirect(
    withResult(`/review/${id}`, { hecho: 'edit', asunto: subject, cambio: result.changeId }),
  );
}
