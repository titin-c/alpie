import { isEditablePageKind } from '@repo/core/content/templates';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Example } from '@/components/atoms/Example';
import { PageTitle } from '@/components/atoms/PageTitle';
import { SectionTitle } from '@/components/atoms/SectionTitle';
import { Breadcrumb } from '@/components/molecules/Breadcrumb';
import { CheckList } from '@/components/molecules/CheckList';
import { PagePreview } from '@/components/organisms/PagePreview';
import { requireUser } from '@/lib/auth/session';
import { getPanelSource } from '@/lib/data/panel-source';
import { productIdsOf, productInfo } from '@/lib/editor/products';
import { emptyContent, revisionChecks } from '@/lib/editor/revision';

export const metadata: Metadata = { title: 'Vista previa' };

/** Vista previa de la revisión en curso (o de lo publicado, si no hay ninguna) antes de publicar. */
export default async function PagePreviewPage({ params }: { params: Promise<{ pageId: string }> }) {
  await requireUser();
  const { pageId } = await params;
  const t = await getTranslations('Editor');
  const tp = await getTranslations('Pages');
  const source = getPanelSource();
  const editor = await source.getPageEditor(pageId);
  if (!editor || !isEditablePageKind(editor.page.kind)) {
    return (
      <>
        <Breadcrumb href="/pages" label={tp('title')} />
        <PageTitle>{t('notFound')}</PageTitle>
      </>
    );
  }
  const { page, draft, published } = editor;
  const content = draft?.content ?? published?.content ?? emptyContent();
  const [owners, chosen] = await Promise.all([
    content.seo.keyword ? source.findKeywordOwners(content.seo.keyword, pageId) : [],
    source.getProductsByIds(productIdsOf(content)),
  ]);
  return (
    <>
      <div className="flex flex-col gap-3">
        <Breadcrumb href={`/pages/${pageId}`} label={t('backToEditor')} />
        <PageTitle>
          <Example show={page.isExample} />
          {t('preview.title', { page: content.seo.h1 || page.title })}
        </PageTitle>
        <p className="m-0 max-w-measure text-sm">
          {draft
            ? t('preview.ofDraft', { number: draft.number, status: t(`statuses.${draft.status}`) })
            : t('preview.ofPublished')}
        </p>
      </div>
      <section aria-labelledby="comprobaciones" className="flex flex-col gap-2">
        <SectionTitle id="comprobaciones">{t('checksTitle')}</SectionTitle>
        <CheckList checks={revisionChecks(content, owners)} />
      </section>
      <PagePreview
        content={content}
        published={published?.content ?? null}
        path={page.path}
        products={new Map(chosen.map((p) => [p.id, productInfo(p)]))}
      />
    </>
  );
}
