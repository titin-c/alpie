import type { Block } from '@repo/core/content/blocks';
import { blockText } from '@repo/core/content/checks';
import { lockOf, REPEATABLE_TYPES, type EditablePageKind } from '@repo/core/content/templates';
import { Checkbox } from '@repo/ui/checkbox';
import { TextArea, TextField } from '@repo/ui/text-field';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Example } from '@/components/atoms/Example';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import type { ProductInfo } from '@/lib/editor/products';
import { MAX_FAQ_ITEMS, MAX_PRODUCTS } from '@/lib/editor/form';

type Props = {
  block: Block;
  index: number;
  kind: EditablePageKind;
  /** Posición entre los bloques del mismo tipo que se pueden ordenar (primera, última). */
  order?: { first: boolean; last: boolean };
  products: ReadonlyMap<string, ProductInfo>;
  /** Búsqueda de productos abierta en este bloque. */
  search?: { term: string; results: ProductInfo[] };
};

/** Botón de una operación del editor: envía el formulario entero con `op` (ver lib/editor/form.ts). */
function OpButton({ op, children }: { op: string; children: ReactNode }) {
  return (
    <SubmitButton variant="secondary" size="sm" name="op" value={op}>
      {children}
    </SubmitButton>
  );
}

const sr = (text: string) => <span className="sr-only">{` ${text}`}</span>;

/**
 * Un bloque de la página en el editor (09b §6.2): un <fieldset> con su nombre, si se ve en la web (o
 * por qué no se puede apagar) y sus campos. Los bloques que aún no se editan aquí se enseñan y se
 * conservan tal cual.
 */
export function EditorBlock({ block, index, kind, order, products, search }: Props) {
  const t = useTranslations('Editor');
  const p = `b.${index}`;
  const id = (name: string) => `campo-b${index}-${name}`;
  const lock = lockOf(kind, block);
  const name = t(
    `blocks.${block.type === 'product_list' ? `product_list_${block.role ?? 'main'}` : block.type}`,
  );
  const number = index + 1;
  const repeatable = REPEATABLE_TYPES.includes(block.type);

  return (
    <fieldset
      id={`bloque-${index}`}
      className="m-0 flex min-w-0 scroll-mt-6 flex-col gap-3 border border-divider p-4"
    >
      <legend className="px-1 text-sm font-semibold uppercase tracking-overline">
        {t('blockLegend', { number, name })}
      </legend>
      {lock ? (
        <p className="m-0 text-xs font-normal">{t(`locks.${lock}`)}</p>
      ) : (
        <>
          <input type="hidden" name={`${p}.toggle`} value="1" />
          <Checkbox
            name={`${p}.enabled`}
            defaultChecked={block.enabled !== false}
            label={t('showOnWeb')}
          />
        </>
      )}
      <Fields block={block} p={p} id={id} products={products} search={search} index={index} />
      {repeatable && (
        <div className="flex flex-wrap gap-2">
          {!order?.first && (
            <OpButton op={`section_up:${index}`}>
              {t('moveUp')}
              {sr(t('theBlock', { number }))}
            </OpButton>
          )}
          {!order?.last && (
            <OpButton op={`section_down:${index}`}>
              {t('moveDown')}
              {sr(t('theBlock', { number }))}
            </OpButton>
          )}
          <OpButton op={`section_remove:${index}`}>
            {t('removeSection')}
            {sr(t('theBlock', { number }))}
          </OpButton>
        </div>
      )}
    </fieldset>
  );
}

function Fields({
  block,
  p,
  id,
  products,
  search,
  index,
}: {
  block: Block;
  p: string;
  id: (name: string) => string;
  products: ReadonlyMap<string, ProductInfo>;
  search?: Props['search'];
  index: number;
}) {
  const t = useTranslations('Editor');
  switch (block.type) {
    case 'intro':
      return (
        <TextArea
          id={id('text')}
          name={`${p}.text`}
          label={t('fields.introText')}
          defaultValue={block.text}
          rows={4}
        />
      );
    case 'short_answer':
      return (
        <>
          <TextArea
            id={id('text')}
            name={`${p}.text`}
            label={t('fields.shortAnswer')}
            hint={t('hints.shortAnswer', { count: block.text.length })}
            defaultValue={block.text}
            rows={3}
          />
          <TextArea
            id={id('what')}
            name={`${p}.what`}
            label={t('fields.whatToLookAt')}
            hint={t('hints.onePerLine')}
            defaultValue={(block.what_to_look_at ?? []).join('\n')}
            rows={3}
          />
        </>
      );
    case 'guide_section':
      return (
        <>
          <TextField
            id={id('title')}
            name={`${p}.title`}
            label={t('fields.sectionTitle')}
            defaultValue={block.title}
          />
          <TextArea
            id={id('paragraphs')}
            name={`${p}.paragraphs`}
            label={t('fields.paragraphs')}
            hint={t('hints.paragraphs')}
            defaultValue={block.paragraphs.join('\n\n')}
            rows={8}
          />
        </>
      );
    case 'faq':
      return <FaqFields block={block} p={p} id={id} index={index} />;
    case 'product_list':
    case 'gift_section':
      return (
        <>
          <TextField
            id={id('title')}
            name={`${p}.title`}
            label={t(block.type === 'gift_section' ? 'fields.sectionTitle' : 'fields.blockTitle')}
            hint={block.type === 'product_list' ? t('hints.optionalTitle') : undefined}
            defaultValue={block.title ?? ''}
          />
          {block.type === 'gift_section' && (
            <TextField
              id={id('note')}
              name={`${p}.note`}
              label={t('fields.note')}
              defaultValue={block.note ?? ''}
            />
          )}
          <ProductFields
            ids={block.product_ids ?? []}
            p={p}
            index={index}
            products={products}
            search={search}
            emptyHint={
              block.type === 'product_list' && (block.role ?? 'main') === 'main'
                ? t('hints.mainListingEmpty')
                : t('hints.productsEmpty')
            }
          />
        </>
      );
    case 'season':
    case 'how_we_choose':
      return (
        <>
          <TextField
            id={id('title')}
            name={`${p}.title`}
            label={t('fields.blockTitle')}
            defaultValue={block.title}
          />
          <TextArea
            id={id('text')}
            name={`${p}.text`}
            label={t('fields.text')}
            defaultValue={block.text}
            rows={3}
          />
          <TextField
            id={id(block.type === 'season' ? 'cta_label' : 'link_label')}
            name={`${p}.${block.type === 'season' ? 'cta_label' : 'link_label'}`}
            label={t('fields.linkLabel')}
            defaultValue={block.type === 'season' ? block.cta_label : block.link_label}
          />
          <p className="m-0 text-xs font-normal">{t('hints.photoAndLinkKept')}</p>
        </>
      );
    default: {
      const text = blockText({ ...block, enabled: true });
      return (
        <>
          <p className="m-0 text-xs font-normal">{t('notEditableYet')}</p>
          {text && <p className="m-0 max-w-measure text-sm whitespace-pre-line">{text}</p>}
        </>
      );
    }
  }
}

function FaqFields({
  block,
  p,
  id,
  index,
}: {
  block: Extract<Block, { type: 'faq' }>;
  p: string;
  id: (name: string) => string;
  index: number;
}) {
  const t = useTranslations('Editor');
  const count = block.items.length;
  return (
    <>
      <TextField
        id={id('title')}
        name={`${p}.title`}
        label={t('fields.blockTitle')}
        hint={t('hints.optionalTitle')}
        defaultValue={block.title ?? ''}
      />
      <input type="hidden" name={`${p}.count`} value={count} />
      <ol className="m-0 flex list-none flex-col gap-4 p-0">
        {block.items.map((item, j) => {
          const n = j + 1;
          return (
            <li key={j} className="flex flex-col gap-2 border-t border-divider pt-3">
              <TextField
                id={id(`q${j}`)}
                name={`${p}.q.${j}`}
                label={t('fields.question', { number: n })}
                defaultValue={item.question}
              />
              <TextArea
                id={id(`a${j}`)}
                name={`${p}.a.${j}`}
                label={t('fields.answer', { number: n })}
                defaultValue={item.answer}
                rows={3}
              />
              <div className="flex flex-wrap gap-2">
                {j > 0 && (
                  <OpButton op={`faq_up:${index}:${j}`}>
                    {t('moveUp')}
                    {sr(t('theQuestion', { number: n }))}
                  </OpButton>
                )}
                {j < count - 1 && (
                  <OpButton op={`faq_down:${index}:${j}`}>
                    {t('moveDown')}
                    {sr(t('theQuestion', { number: n }))}
                  </OpButton>
                )}
                <OpButton op={`faq_remove:${index}:${j}`}>
                  {t('remove')}
                  {sr(t('theQuestion', { number: n }))}
                </OpButton>
              </div>
            </li>
          );
        })}
      </ol>
      {count < MAX_FAQ_ITEMS && (
        <div>
          <OpButton op={`faq_add:${index}`}>{t('addQuestion')}</OpButton>
        </div>
      )}
    </>
  );
}

function ProductFields({
  ids,
  p,
  index,
  products,
  search,
  emptyHint,
}: {
  ids: readonly string[];
  p: string;
  index: number;
  products: ReadonlyMap<string, ProductInfo>;
  search?: Props['search'];
  emptyHint: string;
}) {
  const t = useTranslations('Editor');
  const searchId = `campo-b${index}-buscar`;
  const resultsId = `resultados-b${index}`;
  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name={`${p}.products`} value="1" />
      <h3 className="m-0 text-sm font-semibold">{t('chosenProducts', { count: ids.length })}</h3>
      {ids.length === 0 ? (
        <p className="m-0 text-sm">{emptyHint}</p>
      ) : (
        <ol className="m-0 flex list-none flex-col gap-2 p-0">
          {ids.map((pid, j) => {
            const info = products.get(pid);
            const label = info?.name ?? t('unknownProduct', { id: pid });
            return (
              <li
                key={pid}
                className="flex flex-wrap items-center gap-2 border-b border-divider pb-2"
              >
                <input type="hidden" name={`${p}.p`} value={pid} />
                <span className="mr-auto text-sm">
                  {j + 1}. <Example show={info?.isExample ?? false} />
                  {label}
                </span>
                {j > 0 && (
                  <OpButton op={`product_up:${index}:${j}`}>
                    {t('moveUp')}
                    {sr(label)}
                  </OpButton>
                )}
                {j < ids.length - 1 && (
                  <OpButton op={`product_down:${index}:${j}`}>
                    {t('moveDown')}
                    {sr(label)}
                  </OpButton>
                )}
                <OpButton op={`product_remove:${index}:${j}`}>
                  {t('remove')}
                  {sr(label)}
                </OpButton>
              </li>
            );
          })}
        </ol>
      )}
      {ids.length < MAX_PRODUCTS && (
        <div className="flex flex-col gap-2">
          <TextField
            id={searchId}
            name={`${p}.search`}
            type="search"
            label={t('searchProducts')}
            hint={t('hints.search')}
            defaultValue={search?.term ?? ''}
            wrapperClassName="max-w-measure"
          />
          <div>
            <OpButton op={`search:${index}`}>{t('search')}</OpButton>
          </div>
          {search && (
            <section aria-labelledby={resultsId} className="flex flex-col gap-2">
              <h3 id={resultsId} className="m-0 text-sm font-semibold">
                {t('results', { count: search.results.length, term: search.term })}
              </h3>
              {search.results.length > 0 && (
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {search.results.map((r) => (
                    <li
                      key={r.id}
                      className="flex flex-wrap items-center gap-2 border-b border-divider pb-2"
                    >
                      <span className="mr-auto text-sm">
                        <Example show={r.isExample} />
                        {r.name}
                      </span>
                      {ids.includes(r.id) ? (
                        <span className="text-xs font-normal">{t('alreadyChosen')}</span>
                      ) : (
                        <OpButton op={`product_add:${index}:${r.id}`}>
                          {t('add')}
                          {sr(r.name)}
                        </OpButton>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
