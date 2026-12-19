'use server';

import { hasBlockingCheck } from '@repo/core/content/checks';
import { isEditablePageKind } from '@repo/core/content/templates';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { can } from '@/lib/auth/permissions';
import { actorOf, requirePermission } from '@/lib/auth/session';
import { getPanelSource } from '@/lib/data/panel-source';
import type { RevisionContent, SaveIntent } from '@/lib/data/types';
import { applyOp, parseOp, readEditorForm } from '@/lib/editor/form';
import { contentKey, contentTitle, emptyContent, revisionChecks } from '@/lib/editor/revision';
import { revalidateWeb } from '@/lib/web/revalidate-web';

/** Vuelta al editor con el resultado en la URL (sin JavaScript) y el ancla del bloque tocado. */
function back(pageId: string, params: Record<string, string | undefined>, anchor?: string): never {
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) query.set(k, v);
  const search = query.toString();
  redirect(`/pages/${pageId}${search ? `?${search}` : ''}${anchor ? `#${anchor}` : ''}`);
}

/** Productos elegidos que no existen (un id inventado en el formulario) se quitan antes de guardar. */
async function keepKnownProducts(
  content: RevisionContent,
  base: RevisionContent,
): Promise<RevisionContent> {
  const known = new Set(
    base.blocks.flatMap((b) =>
      b.type === 'product_list' || b.type === 'gift_section' ? (b.product_ids ?? []) : [],
    ),
  );
  const fresh = [
    ...new Set(
      content.blocks.flatMap((b) =>
        b.type === 'product_list' || b.type === 'gift_section'
          ? (b.product_ids ?? []).filter((id) => !known.has(id))
          : [],
      ),
    ),
  ];
  if (fresh.length === 0) return content;
  const found = new Set((await getPanelSource().getProductsByIds(fresh)).map((p) => p.id));
  return {
    ...content,
    blocks: content.blocks.map((b) =>
      (b.type === 'product_list' || b.type === 'gift_section') && b.product_ids
        ? { ...b, product_ids: b.product_ids.filter((id) => known.has(id) || found.has(id)) }
        : b,
    ),
  };
}

/**
 * Un solo formulario para todo el editor (09b §4, "Editor de página"): cada botón lo envía entero, así
 * nada de lo escrito se pierde. Los botones de bloque (añadir pregunta, subir un producto…) guardan el
 * borrador y vuelven al bloque; "Enviar a revisión" y "Publicar" pasan antes las comprobaciones.
 */
export async function saveEditor(formData: FormData) {
  const user = await requirePermission('edit_pages');
  const pageId = String(formData.get('pageId') ?? '');
  const version = String(formData.get('version') ?? '');
  const source = getPanelSource();
  const editor = await source.getPageEditor(pageId);
  if (!editor) back(pageId, { error: 'not_found' });
  const kind = editor.page.kind;
  if (!isEditablePageKind(kind)) back(pageId, { error: 'not_editable' });

  const base = editor.draft?.content ?? editor.published?.content ?? emptyContent();
  const op = parseOp(formData.get('op'));
  const read = readEditorForm(base, formData, kind);
  const applied = applyOp(read, op, kind);
  const content = await keepKnownProducts(applied.content, base);
  const subject = contentTitle(content, editor.page.title);
  const actor = actorOf(user);
  const term =
    op.op === 'search' ? String(formData.get(`b.${op.block}.search`) ?? '').trim() : undefined;
  const searchParams =
    op.op === 'search' && term ? { buscar: term.slice(0, 80), bloque: String(op.block) } : {};
  const anchor = op.op === 'search' ? `bloque-${op.block}` : applied.anchor;
  const changed = contentKey(content) !== contentKey(base);

  const saveDraft = () => source.saveRevision(pageId, actor, { content, version, intent: 'draft' });

  if (op.op === 'review' || op.op === 'publish') {
    const intent: SaveIntent = op.op;
    if (intent === 'publish' && !can(user.role, 'review')) back(pageId, { error: 'not_editable' });
    const owners = content.seo.keyword
      ? await source.findKeywordOwners(content.seo.keyword, pageId)
      : [];
    const blocked = hasBlockingCheck(revisionChecks(content, owners));
    if (blocked) {
      // Lo escrito no se pierde: se guarda como borrador y se explica qué falta.
      const saved = changed ? await saveDraft() : null;
      if (saved && !saved.ok) back(pageId, { error: saved.error, detalle: saved.detail });
      revalidatePath('/', 'layout');
      back(pageId, {
        error: owners.length ? 'keyword_taken_saved' : 'blocked_saved',
        detalle: owners[0]?.title,
      });
    }
    const result = await source.saveRevision(pageId, actor, { content, version, intent });
    if (!result.ok) back(pageId, { error: result.error, detalle: result.detail });
    revalidatePath('/', 'layout');
    // Publicado: la web regenera sus páginas (con la base de datos; con los datos de ejemplo, no aplica).
    const web = intent === 'publish' ? await revalidateWeb() : undefined;
    back(pageId, {
      hecho: intent === 'publish' ? 'publish' : 'submit_review',
      asunto: subject,
      cambio: result.changeId,
      web,
    });
  }

  // Guardar borrador (o un botón de bloque, que guarda y vuelve al bloque).
  if (!changed) {
    if (op.op === 'save') back(pageId, { error: 'no_changes' });
    back(pageId, searchParams, anchor);
  }
  const result = await saveDraft();
  if (!result.ok) back(pageId, { error: result.error, detalle: result.detail });
  revalidatePath('/', 'layout');
  back(
    pageId,
    op.op === 'save'
      ? { hecho: 'save', asunto: subject, cambio: result.changeId }
      : { ...searchParams, hecho: 'save', asunto: subject, cambio: result.changeId },
    anchor,
  );
}

/** Descartar la revisión en curso: la web sigue con la publicada; queda en el registro con Deshacer. */
export async function discardDraftAction(formData: FormData) {
  const user = await requirePermission('edit_pages');
  const pageId = String(formData.get('pageId') ?? '');
  const source = getPanelSource();
  const editor = await source.getPageEditor(pageId);
  if (!editor) back(pageId, { error: 'not_found' });
  const subject = contentTitle(editor.draft?.content ?? emptyContent(), editor.page.title);
  const result = await source.discardDraft(
    pageId,
    actorOf(user),
    String(formData.get('version') ?? ''),
  );
  if (!result.ok) back(pageId, { error: result.error, detalle: result.detail });
  revalidatePath('/', 'layout');
  back(pageId, { hecho: 'discard_draft', asunto: subject, cambio: result.changeId });
}
