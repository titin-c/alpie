import { brand } from '@repo/brand/brand';
import type { Block } from '@repo/core/content/blocks';
import { blockText } from '@repo/core/content/checks';
import { fullTitle } from '@repo/core/content/title';
import { useTranslations } from 'next-intl';
import { Example } from '@/components/atoms/Example';
import { SectionTitle } from '@/components/atoms/SectionTitle';
import { DiffText } from '@/components/molecules/DiffText';
import { FieldList } from '@/components/molecules/FieldList';
import type { RevisionContent } from '@/lib/data/types';
import type { ProductInfo } from '@/lib/editor/products';

type Props = {
  content: RevisionContent;
  published: RevisionContent | null;
  path: string;
  products: ReadonlyMap<string, ProductInfo>;
};

/** Texto de lectura de toda la página, bloque a bloque (para las diferencias con lo publicado). */
const readingText = (content: RevisionContent) =>
  content.blocks.map(blockText).filter(Boolean).join('\n\n');

/**
 * Vista previa en el panel (ronda 12): cómo saldría en Google y el contenido en orden de lectura, con
 * las diferencias con lo publicado. No es la página de la web con su diseño: esa vista previa, con un
 * enlace temporal, queda pendiente (PENDIENTES §15).
 */
export function PagePreview({ content, published, path, products }: Props) {
  const t = useTranslations('Editor');
  const { seo } = content;
  const title = fullTitle(seo.title || seo.h1 || '', brand.name);
  return (
    <>
      <section aria-labelledby="en-google" className="flex flex-col gap-2">
        <SectionTitle id="en-google">{t('preview.google')}</SectionTitle>
        <div className="flex max-w-measure flex-col gap-1 border border-divider p-4">
          <p className="m-0 text-xs font-normal break-all">{path}</p>
          <p className="m-0 text-md font-semibold">{title}</p>
          <p className="m-0 text-sm">{seo.description || t('preview.noDescription')}</p>
        </div>
      </section>

      <section aria-labelledby="contenido-previa" className="flex flex-col gap-4">
        <SectionTitle id="contenido-previa">{t('preview.content')}</SectionTitle>
        <article className="flex max-w-measure flex-col gap-4 border-l-3 border-divider pl-4">
          <p className="m-0 text-xs font-medium uppercase tracking-meta">{t('preview.h1')}</p>
          <p className="m-0 text-lg font-semibold uppercase">{seo.h1 || t('preview.noH1')}</p>
          {seo.commercial_title && (
            <p className="m-0 text-md font-semibold">{seo.commercial_title}</p>
          )}
          {content.blocks.map((block, i) => (
            <PreviewBlock key={i} block={block} products={products} />
          ))}
        </article>
      </section>

      <section aria-labelledby="diferencias" className="flex flex-col gap-3">
        <SectionTitle id="diferencias">{t('preview.diff')}</SectionTitle>
        {published ? (
          <FieldList
            items={[
              ...(['keyword', 'h1', 'title', 'description'] as const).map((key) => ({
                key,
                label: t(`fields.${key}`),
                value: <DiffText before={published.seo[key] ?? ''} after={seo[key] ?? ''} />,
              })),
              {
                key: 'texto',
                label: t('preview.text'),
                value: <DiffText before={readingText(published)} after={readingText(content)} />,
              },
            ]}
          />
        ) : (
          <p className="m-0 text-sm">{t('preview.firstRevision')}</p>
        )}
      </section>
    </>
  );
}

function PreviewBlock({
  block,
  products,
}: {
  block: Block;
  products: ReadonlyMap<string, ProductInfo>;
}) {
  const t = useTranslations('Editor');
  const hidden = block.enabled === false;
  const name = t(
    `blocks.${block.type === 'product_list' ? `product_list_${block.role ?? 'main'}` : block.type}`,
  );
  const body = (() => {
    switch (block.type) {
      case 'short_answer':
        return (
          <>
            <p className="m-0 text-md">{block.text}</p>
            {block.what_to_look_at && block.what_to_look_at.length > 0 && (
              <ul className="m-0 list-disc pl-5 text-sm">
                {block.what_to_look_at.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            )}
          </>
        );
      case 'guide_section':
        return (
          <>
            <p className="m-0 text-md font-semibold">{block.title}</p>
            {block.paragraphs.map((para, i) => (
              <p key={i} className="m-0 text-sm">
                {para}
              </p>
            ))}
          </>
        );
      case 'faq':
        return (
          <dl className="m-0 flex flex-col gap-2">
            {block.title && <p className="m-0 text-md font-semibold">{block.title}</p>}
            {block.items.map((item, i) => (
              <div key={i}>
                <dt className="text-sm font-semibold">{item.question}</dt>
                <dd className="m-0 text-sm whitespace-pre-line">{item.answer}</dd>
              </div>
            ))}
          </dl>
        );
      case 'product_list':
      case 'gift_section': {
        const ids = block.product_ids ?? [];
        return (
          <>
            {block.title && <p className="m-0 text-md font-semibold">{block.title}</p>}
            {ids.length === 0 ? (
              <p className="m-0 text-sm">{t('preview.listingFromCategory')}</p>
            ) : (
              <ol className="m-0 list-decimal pl-5 text-sm">
                {ids.map((id) => (
                  <li key={id}>
                    <Example show={products.get(id)?.isExample ?? false} />
                    {products.get(id)?.name ?? t('unknownProduct', { id })}
                  </li>
                ))}
              </ol>
            )}
          </>
        );
      }
      default: {
        const text = blockText({ ...block, enabled: true });
        return text ? <p className="m-0 text-sm whitespace-pre-line">{text}</p> : null;
      }
    }
  })();
  return (
    <div className="flex flex-col gap-2 border-t border-divider pt-3">
      <p className="m-0 text-xs font-medium uppercase tracking-meta">
        {name}
        {hidden && ` · ${t('preview.hidden')}`}
      </p>
      {body}
    </div>
  );
}
