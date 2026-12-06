'use client';

import { ArrowDown } from '@phosphor-icons/react/dist/ssr/ArrowDown';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import type { FilterGroup, ProductSummary } from '@repo/db/catalog-types';
import { Button } from '@repo/ui/button';
import { Checkbox } from '@repo/ui/checkbox';
import { Chip } from '@repo/ui/chip';
import { cx } from '@repo/ui/cx';
import { Icon } from '@repo/ui/icon';
import { textLinkClassName } from '@repo/ui/text-link';
import { useTranslations } from 'next-intl';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocationSearch } from '@/hooks/use-location-search';
import { toLinkHref } from '@/i18n/href';
import { Link } from '@/i18n/navigation';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import {
  countSelected,
  matches,
  parseState,
  serializeState,
  sortIndexes,
  type Selection,
  type SortKey,
} from '@/lib/listing/filter-state';
import { SharePanel } from '../../molecules/SharePanel';
import { LazyDrawer, preloadDrawer } from '../LazyDrawer';

/** Filas por tanda ("Ver más"); 03 §7.2: la primera página trae 24. */
const PAGE_SIZE = 24;

type ListingProductsProps = {
  groups: FilterGroup[];
  products: Pick<ProductSummary, 'id' | 'filterValues' | 'price'>[];
  /** Filas ya pintadas en el servidor, en el mismo orden que `products`. */
  rows: ReactNode[];
  noun: { singular: string; plural: string };
  isExample: boolean;
  exampleTag: ReactNode;
  shareTitle: string;
  /** Texto del hueco del estado vacío ("Botas"). */
  typeLabel: string;
};

const ORDER_LABEL = {
  editorial: 'orderEditorial',
  price_asc: 'orderPriceAsc',
  price_desc: 'orderPriceDesc',
} as const;
const SORT_LABEL = {
  editorial: 'sortEditorial',
  price_asc: 'sortPriceAsc',
  price_desc: 'sortPriceDesc',
} as const;

/**
 * Isla de cliente del listado (provisional, docs/pipeline/11-dev.md): la página es estática y trae
 * todas las filas en el HTML; aquí se filtran y ordenan en el navegador y el estado se guarda en la
 * URL (?superficie=ag). Filtrar y Ordenar abren drawers (por la izquierda y la derecha, 06 §7.4).
 * Estado local con useState: solo lo usa este bloque.
 */
export function ListingProducts({
  groups,
  products,
  rows,
  noun,
  isExample,
  exampleTag,
  shareTitle,
  typeLabel,
}: ListingProductsProps) {
  const t = useTranslations('Listing');
  const tCommon = useTranslations('Common');
  const [search, replaceSearch] = useLocationSearch();
  const { selection, sort } = useMemo(() => parseState(search, groups), [search, groups]);
  const [panel, setPanel] = useState<'filters' | 'sort' | null>(null);
  const [draft, setDraft] = useState<Selection>({});
  const [draftSort, setDraftSort] = useState<SortKey>('editorial');
  const [pages, setPages] = useState(1);
  const filterButton = useRef<HTMLButtonElement>(null);
  const sortButton = useRef<HTMLButtonElement>(null);
  const emptyTitle = useRef<HTMLHeadingElement>(null);

  const visible = useMemo(
    () => sortIndexes(products, sort).filter((i) => matches(products[i]!, selection)),
    [products, sort, selection],
  );
  const shown = visible.slice(0, pages * PAGE_SIZE);
  const activeCount = countSelected(selection);
  const labelOf = (key: string, value: string) =>
    groups.find((g) => g.key === key)?.options.find((o) => o.value === value)?.label ?? value;
  const countFor = (sel: Selection) => products.filter((p) => matches(p, sel)).length;

  const apply = (nextSelection: Selection, nextSort: SortKey) => {
    replaceSearch(serializeState(window.location.search, groups, nextSelection, nextSort));
    setPages(1);
    if (countFor(nextSelection) === 0) requestAnimationFrame(() => emptyTitle.current?.focus());
  };
  const without = (sel: Selection, key: string, value: string): Selection => ({
    ...sel,
    [key]: (sel[key] ?? []).filter((v) => v !== value),
  });
  const toggleDraft = (group: FilterGroup, value: string, checked: boolean) =>
    setDraft((d) =>
      group.control === 'radio'
        ? { ...d, [group.key]: value ? [value] : [] }
        : checked
          ? { ...d, [group.key]: [...(d[group.key] ?? []), value] }
          : without(d, group.key, value),
    );
  const nounArgs = { singular: noun.singular, plural: noun.plural };
  const draftCount = countFor(draft);
  const activeChips = Object.entries(selection).flatMap(([key, values]) =>
    values.map((value) => ({ key, value })),
  );

  return (
    <>
      <div role="group" aria-label={t('toolsLabel')} className="flex w-full py-2 lg:w-auto">
        <Button
          ref={filterButton}
          variant="primary"
          size="md"
          aria-haspopup="dialog"
          onPointerEnter={preloadDrawer}
          onFocus={preloadDrawer}
          onClick={() => {
            setDraft(selection);
            setPanel('filters');
          }}
          data-track-id="listing-filter-open"
          className="flex-1 px-5 lg:flex-none"
        >
          {t('filter')}
          {activeCount > 0 && ` (${activeCount})`}
        </Button>
        <Button
          ref={sortButton}
          variant="secondary"
          filter
          size="md"
          aria-haspopup="dialog"
          onPointerEnter={preloadDrawer}
          onFocus={preloadDrawer}
          onClick={() => {
            setDraftSort(sort);
            setPanel('sort');
          }}
          data-track-id="listing-sort-open"
          className="-ml-px flex-1 px-5 lg:flex-none"
        >
          {t('sort')}
        </Button>
      </div>

      <div className="flex items-start justify-between gap-3">
        <p role="status" className="mt-1 mb-0 min-h-touch text-sm font-semibold">
          {isExample && exampleTag}
          {t('count', { count: visible.length, ...nounArgs, order: t(ORDER_LABEL[sort]) })}
        </p>
        <SharePanel title={shareTitle} trackZone="listing" />
      </div>

      {activeChips.length > 0 && (
        <ul aria-label={t('activeFilters')} className="m-0 flex list-none flex-wrap gap-2 p-0 pt-2">
          {activeChips.map(({ key, value }) => (
            <li key={`${key}-${value}`}>
              <Chip
                aria-label={t('removeFilter', { label: labelOf(key, value) })}
                onClick={() => apply(without(selection, key, value), sort)}
                data-track-id={trackId('listing-chip-remove', `${key}-${value}`)}
              >
                {labelOf(key, value)}
              </Chip>
            </li>
          ))}
          <li>
            <Chip
              variant="secondary"
              removable={false}
              onClick={() => apply({}, sort)}
              data-track-id="listing-chip-remove-all"
            >
              {t('removeAll')}
            </Chip>
          </li>
        </ul>
      )}

      {visible.length === 0 ? (
        <div className="grid justify-items-start gap-3 py-8">
          <span
            aria-hidden="true"
            className="inline-flex size-row-image items-center justify-center bg-surface-subtle text-2xs font-semibold uppercase tracking-overline"
          >
            {typeLabel}
          </span>
          <h3
            ref={emptyTitle}
            tabIndex={-1}
            className="m-0 text-title-sm font-semibold focus:outline-none focus-visible:focus-control"
          >
            {t('emptyTitle', nounArgs)}
          </h3>
          <p className="m-0">{t('emptyText')}</p>
          <ul className="m-0 list-none p-0">
            {activeChips.map(({ key, value }) => (
              <li key={`${key}-${value}`}>
                <button
                  type="button"
                  className="inline-flex min-h-touch items-center font-semibold link-underline"
                  onClick={() => apply(without(selection, key, value), sort)}
                  data-track-id={trackId('listing-empty-remove', `${key}-${value}`)}
                >
                  {t('emptyRemove', { label: labelOf(key, value) })}
                </button>{' '}
                <span className="text-xs text-text-meta">
                  (
                  {t('count', {
                    count: countFor(without(selection, key, value)),
                    ...nounArgs,
                    order: t(ORDER_LABEL[sort]),
                  })}
                  )
                </span>
              </li>
            ))}
          </ul>
          <Button
            variant="secondary"
            onClick={() => apply({}, sort)}
            data-track-id="listing-empty-clear"
          >
            {t('clearFilters')}
          </Button>
        </div>
      ) : (
        <ul className="m-0 list-none p-0">
          {shown.map((i) => (
            <li key={products[i]!.id}>{rows[i]}</li>
          ))}
        </ul>
      )}

      {shown.length < visible.length && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            icon={<Icon icon={ArrowDown} />}
            onClick={() => setPages((p) => p + 1)}
            data-track-id="listing-see-more"
          >
            {t('seeMore', nounArgs)}
          </Button>
        </div>
      )}
      <p role="status" className="sr-only">
        {pages > 1 && t('seeMoreStatus', { shown: shown.length, total: visible.length })}
      </p>

      <LazyDrawer
        open={panel === 'filters'}
        onOpenChange={(o) => !o && setPanel(null)}
        title={t('filter')}
        closeLabel={tCommon('close')}
        side="left"
        returnFocusRef={filterButton}
        footer={
          <>
            <button
              type="button"
              className="inline-flex min-h-touch items-center text-md font-semibold link-underline"
              onClick={() => setDraft({})}
              data-track-id="listing-filter-clear"
            >
              {t('removeAll')}
            </button>
            <Button
              variant="primary"
              icon={<Icon icon={ArrowRight} />}
              onClick={() => {
                apply(draft, sort);
                setPanel(null);
              }}
              data-track-id="listing-filter-apply"
              className="flex-1"
            >
              {t('seeResults', { count: draftCount, ...nounArgs })}
            </Button>
          </>
        }
      >
        {isExample && (
          <p className="mt-0 mb-4 text-xs text-text-meta">
            {exampleTag}
            {t('exampleCounts')}
          </p>
        )}
        {groups.map((group) => (
          <fieldset key={group.key} className="m-0 mb-6 border-0 p-0">
            <legend className="mb-2 p-0 font-semibold">
              {group.label}
              {group.labelNote && (
                <span className="font-normal text-text-secondary"> ({group.labelNote})</span>
              )}
            </legend>
            <ul className="m-0 list-none border-t border-divider p-0">
              {group.options.map((option) => {
                const checked = draft[group.key]?.includes(option.value) ?? false;
                // Recuento con los demás grupos tal como están en el borrador.
                const count = countFor({ ...draft, [group.key]: [option.value] });
                return (
                  <li key={option.value}>
                    <Checkbox
                      type={group.control}
                      name={group.control === 'radio' ? group.key : undefined}
                      label={option.label}
                      count={count}
                      checked={checked}
                      disabled={count === 0 && !checked}
                      onChange={(e) => toggleDraft(group, option.value, e.currentTarget.checked)}
                      data-track-id={trackId(
                        'listing-filter-option',
                        `${group.key}-${option.value}`,
                      )}
                    />
                  </li>
                );
              })}
            </ul>
            {(group.note || group.noteLink) && (
              <p className="mt-2 mb-0 text-xs text-text-meta">
                {group.note}{' '}
                {group.noteLink && (
                  <Link
                    href={toLinkHref(group.noteLink.href)}
                    className={textLinkClassName()}
                    data-track-id={trackId(
                      'listing-filter-note',
                      hrefTrackKey(group.noteLink.href),
                    )}
                  >
                    {group.noteLink.label}
                  </Link>
                )}
              </p>
            )}
          </fieldset>
        ))}
        <p role="status" className="sr-only">
          {t('filtersStatus', { count: draftCount, ...nounArgs })}
        </p>
      </LazyDrawer>

      <LazyDrawer
        open={panel === 'sort'}
        onOpenChange={(o) => !o && setPanel(null)}
        title={t('sort')}
        closeLabel={tCommon('close')}
        returnFocusRef={sortButton}
        footer={
          <Button
            variant="primary"
            icon={<Icon icon={ArrowRight} />}
            onClick={() => {
              apply(selection, draftSort);
              setPanel(null);
            }}
            data-track-id="listing-sort-apply"
            className="flex-1"
          >
            {t('apply')}
          </Button>
        }
      >
        <fieldset className="m-0 border-0 p-0">
          <legend className="sr-only">{t('sortLabel')}</legend>
          <ul className="m-0 list-none border-t border-divider p-0">
            {(Object.keys(SORT_LABEL) as SortKey[]).map((key) => (
              <li key={key}>
                <Checkbox
                  type="radio"
                  name="sort"
                  label={t(SORT_LABEL[key])}
                  checked={draftSort === key}
                  onChange={() => setDraftSort(key)}
                  data-initial-focus={draftSort === key ? '' : undefined}
                  data-track-id={trackId('listing-sort-option', key)}
                />
              </li>
            ))}
          </ul>
          <p className={cx('mt-2 mb-0 text-xs text-text-meta')}>{t('sortNote', nounArgs)}</p>
        </fieldset>
      </LazyDrawer>
    </>
  );
}
