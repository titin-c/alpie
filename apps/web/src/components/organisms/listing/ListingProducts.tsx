'use client';

import { ArrowDown } from '@phosphor-icons/react/dist/ssr/ArrowDown';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { ArrowClockwise } from '@phosphor-icons/react/dist/ssr/ArrowClockwise';
import { WarningCircle } from '@phosphor-icons/react/dist/ssr/WarningCircle';
import type { FilterGroup, ProductNoun, ProductSummary } from '@repo/db/catalog-types';
import { Button } from '@repo/ui/button';
import { Checkbox } from '@repo/ui/checkbox';
import { Chip } from '@repo/ui/chip';
import { cx } from '@repo/ui/cx';
import { Icon } from '@repo/ui/icon';
import { InlineAlert } from '@repo/ui/inline-alert';
import { SizeOption, SizeOptionGrid } from '@repo/ui/size-option';
import { ActionLink, textLinkClassName } from '@repo/ui/text-link';
import { useTranslations } from 'next-intl';
import { LISTING_PAGE_SIZE } from '@repo/core/product-query/listing-query';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useListingFacets, useListingResults } from '@/hooks/use-listing-results';
import { useLocationSearch } from '@/hooks/use-location-search';
import { toLinkHref } from '@/i18n/href';
import { Link, useRouter } from '@/i18n/navigation';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import {
  COMPARE_MAX,
  parseCompareTray,
  readCompareTrayRaw,
  subscribeCompareTray,
  writeCompareTray,
  type ComparedItem,
} from '@/lib/compare/compare-tray';
import {
  countSelected,
  parseState,
  serializeState,
  withoutValue,
  type Selection,
  type SortKey,
} from '@/lib/listing/filter-state';
import { CompareButton } from '../../atoms/CompareButton';
import { ExampleTag } from '../../atoms/ExampleTag';
import { CompareTray } from '../CompareTray';
import { Skeleton } from '../Skeleton';
import { SharePanel } from '../../molecules/SharePanel';
import { LazyDrawer, preloadDrawer } from '../LazyDrawer';
import { ProductRow } from '../ProductRow';

/** Filas con imagen sin lazy (LCP del listado, 10-wpo §3). */
const PRIORITY_ROWS = 2;

type ListingProductsProps = {
  groups: FilterGroup[];
  /** Primera página (como mucho 24), en nuestro orden y sin filtros. */
  products: ProductSummary[];
  /** Productos de la categoría sin filtros; si son más que `products`, el resto se pide al servidor. */
  productCount: number;
  /**
   * Fila de la categoría con la que empieza `products`: 0 en la página 1, 24 en `/pagina/2/`… Sin
   * filtros, "Ver más" sigue desde ahí; con filtros u otro orden, los resultados empiezan en la 1.
   */
  firstOffset?: number;
  /** Enlaces a las páginas numeradas (Pagination, pintado en el servidor), junto a "Ver más". */
  pagination?: ReactNode;
  /** Hay más de una página: se reserva la fila de "Ver más" aunque no haya más que ver. */
  hasPagination?: boolean;
  /** Dirección de resultados de esta página (app/api/listing/). */
  resultsUrl: string;
  noun: ProductNoun;
  isExample: boolean;
  shareTitle: string;
  /** Texto del hueco del estado vacío ("Botas"). */
  typeLabel: string;
  /**
   * Ordenar por precio: solo con precios válidos en la web (usuario, 14-12-2026; price-gate.ts). Sin
   * ellos solo queda nuestro orden, así que el botón "Ordenar" no se pinta.
   */
  priceSort?: boolean;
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
 * Isla de cliente del listado. La página es estática y trae la primera página (24) en el HTML; el
 * estado de filtros y orden va en la URL (?superficie=ag, noindex por proxy.ts). Si la categoría
 * tiene 24 productos o menos, se filtra en el navegador; si tiene más, los resultados y "Ver más"
 * se piden a la dirección de resultados, que sale de la caché (usuario, 07-12-2026, pregunta 2 B).
 * Filtrar y Ordenar abren drawers (por la izquierda y la derecha, 06 §7.4). Estado local con
 * useState: solo lo usa este bloque.
 */
export function ListingProducts({
  groups,
  products,
  productCount,
  firstOffset = 0,
  pagination,
  hasPagination = false,
  resultsUrl,
  noun,
  isExample,
  shareTitle,
  typeLabel,
  priceSort = true,
}: ListingProductsProps) {
  const t = useTranslations('Listing');
  const tCommon = useTranslations('Common');
  const tCompare = useTranslations('Compare');
  const [search, replaceSearch] = useLocationSearch();
  const { selection, sort } = useMemo(
    () => parseState(search, groups, { priceSort }),
    [search, groups, priceSort],
  );
  const [panel, setPanel] = useState<'filters' | 'sort' | null>(null);
  const [draft, setDraft] = useState<Selection>({});
  const [draftSort, setDraftSort] = useState<SortKey>('editorial');
  const filterButton = useRef<HTMLButtonElement>(null);
  const sortButton = useRef<HTMLButtonElement>(null);
  const emptyTitle = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLUListElement>(null);
  // Tras aplicar filtros, si no queda ninguno, el foco va al título del estado vacío (cuando llega).
  const focusEmpty = useRef(false);
  // Tras "Ver más", el foco va a la primera fila nueva (boceto).
  const focusRow = useRef<number | null>(null);
  // Comparar (usuario, 08-12-2026, §18.2): botón de icono en cada fila, siempre visible (sin modo
  // Comparar); la bandeja aparece al marcar el primero. `cleared`: lo quitado con "Quitar todos",
  // para "Deshacer" (la bandeja sigue a la vista hasta que se marque otro). La bandeja se guarda en el
  // dispositivo: al volver del comparador con "Añadir más" sigue con los ya elegidos (08-ui 1 A).
  // Estado en localStorage, como "Mi lista" (useSyncExternalStore: en el servidor y al hidratar, vacía).
  const comparedRaw = useSyncExternalStore(subscribeCompareTray, readCompareTrayRaw, () => null);
  const compared = useMemo(() => parseCompareTray(comparedRaw), [comparedRaw]);
  const setCompared = writeCompareTray;
  const [cleared, setCleared] = useState<ComparedItem[] | null>(null);
  const [compareMessage, setCompareMessage] = useState('');
  const router = useRouter();

  const results = useListingResults({
    products,
    productCount,
    firstOffset,
    groups,
    selection,
    sort,
    resultsUrl,
  });
  const facets = useListingFacets({
    products,
    productCount,
    groups,
    selection: draft,
    resultsUrl,
    enabled: panel === 'filters',
  });
  const activeCount = countSelected(selection);
  // Las páginas numeradas describen el listado sin filtros y en nuestro orden: con filtros u otro
  // orden, los resultados empiezan en la fila 1 y los enlaces a "Página 2" confundirían.
  const showPagination = hasPagination && activeCount === 0 && sort === 'editorial';
  const showMore = results.hasMore || results.moreStatus !== 'idle';
  const labelOf = (key: string, value: string) =>
    groups.find((g) => g.key === key)?.options.find((o) => o.value === value)?.label ?? value;

  useEffect(() => {
    if (results.status !== 'ready') return;
    if (focusEmpty.current) {
      focusEmpty.current = false;
      if (results.total === 0) emptyTitle.current?.focus();
    }
    const index = focusRow.current;
    if (index !== null && results.items.length > index) {
      focusRow.current = null;
      list.current?.querySelectorAll<HTMLElement>(':scope > li h3 a')[index]?.focus();
    }
  }, [results.status, results.total, results.items.length]);

  const apply = (nextSelection: Selection, nextSort: SortKey) => {
    replaceSearch(serializeState(window.location.search, groups, nextSelection, nextSort));
    focusEmpty.current = true;
  };
  const without = withoutValue;
  const toggleDraft = (group: FilterGroup, value: string, checked: boolean) =>
    setDraft((d) =>
      group.control === 'radio'
        ? { ...d, [group.key]: value ? [value] : [] }
        : checked
          ? { ...d, [group.key]: [...(d[group.key] ?? []), value] }
          : without(d, group.key, value),
    );
  const nounArgs = { singular: noun.singular, plural: noun.plural, gender: noun.gender };
  const draftCount = facets.total;
  const exampleTag = isExample ? <ExampleTag /> : null;
  const toggleCompared = (product: ProductSummary) => {
    setCleared(null);
    if (compared.some((p) => p.id === product.id)) {
      const next = compared.filter((p) => p.id !== product.id);
      setCompared(next);
      setCompareMessage(compareHint(next.length));
      return;
    }
    // Hasta 3 y del mismo tipo (CLAUDE.md): no se añade y se dice por qué.
    if (compared.length >= COMPARE_MAX) return setCompareMessage(tCompare('max'));
    if (compared.some((p) => p.typeId !== product.typeId)) {
      return setCompareMessage(tCompare('sameType'));
    }
    const next = [...compared, { id: product.id, typeId: product.typeId }];
    setCompared(next);
    setCompareMessage(compareHint(next.length));
  };
  const compareHint = (count: number) =>
    count === 0
      ? tCompare('hintStart', nounArgs)
      : count < 2
        ? tCompare('hintOneMore')
        : tCompare('ready');
  const activeChips = Object.entries(selection).flatMap(([key, values]) =>
    values.map((value) => ({ key, value })),
  );

  return (
    <>
      {/* Sin el botón "Comparar" de la barra (ronda 4): cada fila lleva el suyo. */}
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
        {priceSort && (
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
        )}
      </div>

      <div className="flex items-start justify-between gap-3">
        <p role="status" className="mt-1 mb-0 min-h-touch text-sm font-semibold">
          {isExample && exampleTag}
          {results.status === 'ready'
            ? t('count', { count: results.total, ...nounArgs, order: t(ORDER_LABEL[sort]) })
            : results.status === 'loading'
              ? t('loading', nounArgs)
              : t('loadError', nounArgs)}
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

      {results.status === 'loading' && <Skeleton kind="row" rows={3} />}

      {results.status === 'error' && (
        <div className="grid justify-items-start gap-3 py-6">
          <InlineAlert icon={<Icon icon={WarningCircle} />}>{t('loadError', nounArgs)}</InlineAlert>
          <Button
            variant="secondary"
            icon={<Icon icon={ArrowClockwise} />}
            onClick={results.retry}
            data-track-id="listing-retry"
          >
            {t('retry')}
          </Button>
        </div>
      )}

      {results.status === 'ready' && results.total === 0 && (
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
                <ActionLink
                  onClick={() => apply(without(selection, key, value), sort)}
                  data-track-id={trackId('listing-empty-remove', `${key}-${value}`)}
                >
                  {t('emptyRemove', { label: labelOf(key, value) })}
                </ActionLink>{' '}
                {results.removalCounts[`${key}:${value}`] !== undefined && (
                  <span className="text-xs text-text-meta">
                    (
                    {t('count', {
                      count: results.removalCounts[`${key}:${value}`]!,
                      ...nounArgs,
                      order: t(ORDER_LABEL[sort]),
                    })}
                    )
                  </span>
                )}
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
      )}

      {results.status === 'ready' && results.total > 0 && (
        // Dos columnas de filas en escritorio (usuario, 12-12-2026, 08-ui 3 C); en el móvil, una.
        <ul ref={list} className="m-0 list-none p-0 lg:grid lg:grid-cols-2 lg:gap-x-8">
          {results.items.map((product, index) => (
            <li key={product.id}>
              <ProductRow
                product={product}
                priority={index < PRIORITY_ROWS}
                compare={
                  <CompareButton
                    productId={product.id}
                    productName={product.name}
                    pressed={compared.some((p) => p.id === product.id)}
                    onToggle={() => toggleCompared(product)}
                  />
                }
              />
            </li>
          ))}
        </ul>
      )}

      {results.status === 'ready' && (showMore || showPagination) && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {showMore && (
            <Button
              variant="secondary"
              icon={<Icon icon={results.moreStatus === 'error' ? ArrowClockwise : ArrowDown} />}
              aria-disabled={results.moreStatus === 'loading' || undefined}
              onClick={() => {
                if (results.moreStatus === 'loading') return;
                if (results.moreStatus === 'error') return results.retry();
                focusRow.current = results.items.length;
                results.seeMore();
              }}
              data-track-id="listing-see-more"
            >
              {results.moreStatus === 'error' ? t('retry') : t('seeMore', nounArgs)}
            </Button>
          )}
          {showPagination && pagination}
        </div>
      )}
      <p role="status" className="sr-only">
        {results.moreStatus === 'loading'
          ? t('loadingMore', nounArgs)
          : results.moreStatus === 'error'
            ? t('loadError', nounArgs)
            : results.items.length > LISTING_PAGE_SIZE &&
              t('seeMoreStatus', {
                // Sin filtros, en la página N se cuenta desde su primera fila ("72 de 80").
                shown:
                  results.items.length +
                  (activeCount === 0 && sort === 'editorial' ? firstOffset : 0),
                total: results.total,
              })}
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
            <ActionLink onClick={() => setDraft({})} data-track-id="listing-filter-clear">
              {t('removeAll')}
            </ActionLink>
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
            {group.control === 'size' ? (
              <SizeOptionGrid>
                {group.options.map((option) => (
                  <SizeOption
                    key={option.value}
                    label={option.label}
                    value={option.value}
                    checked={draft[group.key]?.includes(option.value) ?? false}
                    onChange={(e) => toggleDraft(group, option.value, e.currentTarget.checked)}
                    data-track-id={trackId('listing-filter-option', `${group.key}-${option.value}`)}
                  />
                ))}
              </SizeOptionGrid>
            ) : (
              <ul className="m-0 list-none border-t border-divider p-0">
                {group.control === 'radio' && (
                  <li>
                    <Checkbox
                      type="radio"
                      name={group.key}
                      label={t('noLimit')}
                      checked={!draft[group.key]?.length}
                      onChange={() => toggleDraft(group, '', true)}
                      data-track-id={trackId('listing-filter-option', `${group.key}-none`)}
                    />
                  </li>
                )}
                {group.options.map((option) => {
                  const checked = draft[group.key]?.includes(option.value) ?? false;
                  // Recuento con los demás grupos tal como están en el borrador.
                  const count = facets.facets[group.key]?.[option.value];
                  return (
                    <li key={option.value}>
                      <Checkbox
                        type={group.control === 'radio' ? 'radio' : 'checkbox'}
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
            )}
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
      {(compared.length > 0 || cleared) && (
        <CompareTray
          count={compared.length}
          message={compareMessage || compareHint(compared.length)}
          onClear={() => {
            setCleared(compared);
            setCompared([]);
            setCompareMessage(tCompare('cleared'));
          }}
          onUndo={
            cleared
              ? () => {
                  setCompared(cleared);
                  setCleared(null);
                  setCompareMessage(compareHint(cleared.length));
                }
              : undefined
          }
          onCompare={() => {
            if (compared.length < 2) return setCompareMessage(tCompare('hintOneMore'));
            // Al comparador con la lista de la que se viene, para "Añadir más" (08-ui 1 A).
            router.push({
              pathname: '/compare',
              query: { ids: compared.map((p) => p.id).join(','), desde: window.location.pathname },
            });
          }}
        />
      )}
    </>
  );
}
