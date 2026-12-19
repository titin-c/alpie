import { brand } from '@repo/brand/brand';
import {
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  TITLE_MAX,
  type KeywordOwner,
} from '@repo/core/content/checks';
import {
  REPEATABLE_TYPES,
  addableBlocks,
  addableKey,
  type EditablePageKind,
} from '@repo/core/content/templates';
import { fullTitle } from '@repo/core/content/title';
import { TextArea, TextField } from '@repo/ui/text-field';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { SectionTitle } from '@/components/atoms/SectionTitle';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import { AlertLine } from '@/components/molecules/StatusMessage';
import { EditorBlock } from '@/components/organisms/EditorBlock';
import type { ProductInfo } from '@/lib/editor/products';
import type { RevisionContent } from '@/lib/data/types';
import { MAX_SECTIONS } from '@/lib/editor/form';

type Props = {
  pageId: string;
  kind: EditablePageKind;
  content: RevisionContent;
  version: string;
  keywordOwners: readonly KeywordOwner[];
  products: ReadonlyMap<string, ProductInfo>;
  search?: { block: number; term: string; results: ProductInfo[] };
  /** Publicar a la vez que se guarda (quien puede aprobar; 09b FP2, paso 7). */
  mayPublish: boolean;
  action: (formData: FormData) => Promise<void>;
};

/**
 * Formulario del editor de páginas (09b §4 y §6): campos SEO, bloques y acciones. Uno solo y sin
 * JavaScript: cada botón lo envía entero (lib/editor/form.ts). El primer botón es "Guardar borrador":
 * es el que usa Intro dentro de un campo, así nunca se publica sin querer.
 */
export function PageEditorForm({
  pageId,
  kind,
  content,
  version,
  keywordOwners,
  products,
  search,
  mayPublish,
  action,
}: Props) {
  const t = useTranslations('Editor');
  const { seo, blocks } = content;
  const shownTitle = fullTitle(seo.title || seo.h1 || '', brand.name);
  const description = seo.description ?? '';
  const titleLong = shownTitle.length > TITLE_MAX;
  const owner = keywordOwners[0];
  const addable = addableBlocks(kind, blocks).filter(
    (spec) => !spec.repeatable || blocks.filter((b) => b.type === spec.type).length < MAX_SECTIONS,
  );
  const orderOf = (i: number) => {
    const b = blocks[i]!;
    if (!REPEATABLE_TYPES.includes(b.type)) return undefined;
    const same = blocks.map((x, j) => (x.type === b.type ? j : -1)).filter((j) => j >= 0);
    return { first: same[0] === i, last: same[same.length - 1] === i };
  };

  return (
    <form action={action} className="flex flex-col gap-8" aria-labelledby="editar-titulo">
      <input type="hidden" name="pageId" value={pageId} />
      <input type="hidden" name="version" value={version} />
      <div className="flex flex-col gap-2">
        <SectionTitle id="editar-titulo">{t('formTitle')}</SectionTitle>
        <p className="m-0 max-w-measure text-sm">{t('formIntro')}</p>
        <div>
          <SubmitButton variant="secondary" name="op" value="save">
            {t('saveDraft')}
          </SubmitButton>
        </div>
      </div>

      <fieldset id="seo" className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
        <legend className="mb-3 p-0 text-sm font-semibold uppercase tracking-overline">
          {t('seoLegend')}
        </legend>
        <TextField
          id="campo-keyword"
          name="seo.keyword"
          label={t('fields.keyword')}
          hint={t('hints.keyword')}
          defaultValue={seo.keyword ?? ''}
          wrapperClassName="max-w-measure"
        />
        {owner && (
          <AlertLine>
            {t.rich('keywordTaken', {
              page: owner.title,
              path: owner.path,
              link: (chunks) => (
                <Link href={`/pages/${owner.pageId}`} className="link-underline">
                  {chunks}
                </Link>
              ),
            })}
          </AlertLine>
        )}
        <TextField
          id="campo-h1"
          name="seo.h1"
          label={t('fields.h1')}
          hint={t('hints.h1')}
          defaultValue={seo.h1 ?? ''}
          wrapperClassName="max-w-measure"
        />
        {kind === 'home' && (
          <TextField
            id="campo-commercial-title"
            name="seo.commercial_title"
            label={t('fields.commercialTitle')}
            defaultValue={seo.commercial_title ?? ''}
            wrapperClassName="max-w-measure"
          />
        )}
        <TextField
          id="campo-title"
          name="seo.title"
          label={t('fields.title')}
          hint={t('hints.title', {
            shown: shownTitle,
            count: shownTitle.length,
            max: TITLE_MAX,
          })}
          defaultValue={seo.title ?? ''}
          wrapperClassName="max-w-measure"
        />
        {titleLong && (
          <AlertLine>{t('titleLong', { count: shownTitle.length, max: TITLE_MAX })}</AlertLine>
        )}
        <TextArea
          id="campo-description"
          name="seo.description"
          label={t('fields.description')}
          hint={t('hints.description', {
            count: description.length,
            min: DESCRIPTION_MIN,
            max: DESCRIPTION_MAX,
          })}
          defaultValue={description}
          rows={3}
          wrapperClassName="max-w-measure"
        />
        <p className="m-0 text-xs font-normal">{t('hints.countsOnSave')}</p>
      </fieldset>

      <section id="bloques" aria-labelledby="bloques-titulo" className="flex flex-col gap-4">
        <SectionTitle id="bloques-titulo">{t('blocksTitle')}</SectionTitle>
        {blocks.length === 0 && <p className="m-0 text-sm">{t('noBlocks')}</p>}
        {blocks.map((block, i) => (
          <EditorBlock
            key={`${block.type}-${(block as { id?: string }).id ?? i}-${i}`}
            block={block}
            index={i}
            kind={kind}
            order={orderOf(i)}
            products={products}
            search={search?.block === i ? search : undefined}
          />
        ))}
        {addable.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="m-0 text-sm font-semibold">{t('addBlock')}</h3>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {addable.map((spec) => (
                <li key={addableKey(spec)}>
                  <SubmitButton
                    variant="secondary"
                    size="sm"
                    name="op"
                    value={`add_block:${addableKey(spec)}`}
                  >
                    {t('addThis', {
                      name: t(
                        `blocks.${spec.type === 'product_list' ? `product_list_${spec.role ?? 'main'}` : spec.type}`,
                      ),
                    })}
                  </SubmitButton>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section
        aria-labelledby="guardar-titulo"
        className="flex flex-col gap-3 border-t border-text pt-6"
      >
        <SectionTitle id="guardar-titulo">{t('saveTitle')}</SectionTitle>
        <p className="m-0 max-w-measure text-sm">
          {mayPublish ? t('saveIntro') : t('saveIntroNoPublish')}
        </p>
        <div className="flex flex-wrap gap-3">
          <SubmitButton variant="secondary" name="op" value="save">
            {t('saveDraft')}
          </SubmitButton>
          <SubmitButton variant="secondary" name="op" value="review">
            {t('sendToReview')}
          </SubmitButton>
          {mayPublish && (
            <SubmitButton name="op" value="publish">
              {t('publish')}
            </SubmitButton>
          )}
        </div>
      </section>
    </form>
  );
}
