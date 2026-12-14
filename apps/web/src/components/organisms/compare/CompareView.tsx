'use client';

import { Plus } from '@phosphor-icons/react/dist/ssr/Plus';
import { Warning } from '@phosphor-icons/react/dist/ssr/Warning';
import type { ComparePageData, Href } from '@repo/db/catalog-types';
import { Button, ButtonContent, buttonClassName } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { InlineAlert } from '@repo/ui/inline-alert';
import { textLinkClassName } from '@repo/ui/text-link';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toLinkHref } from '@/i18n/href';
import { Link } from '@/i18n/navigation';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import { writeCompareTray } from '@/lib/compare/compare-tray';
import { AffiliateNote } from '../../atoms/AffiliateNote';
import { ExampleTag } from '../../atoms/ExampleTag';
import { PageTitle } from '../../molecules/PageTitle';
import { SharePanel } from '../../molecules/SharePanel';
import { ProductRow } from '../ProductRow';
import { CompareTable } from './CompareTable';

type CompareViewProps = {
  data: ComparePageData;
  /** "Añadir más": la lista de la que se venía o, si no se sabe, la del tipo (08-ui 1 A). */
  addMoreHref: Href;
  /** Sin precios válidos en la web, sin fila de precio (usuario, 14-12-2026; price-gate.ts). */
  priceRow?: boolean;
};

const TITLE_ID = 'compare-title';
const EXAMPLE_NOTE_ID = 'compare-example-note';

/**
 * Isla del comparador (08-ui "Comparador", boceto 7): H1 "Comparar {tipo}" con Compartir, avisos
 * (otro tipo, productos que ya no existen), herramientas "Solo diferencias" y "Añadir más" (con
 * menos de 3), región de estado, tabla y línea de afiliación (la de la ficha, una vez). Con 1
 * producto, su fila, "Añade al menos otro producto para comparar." y "Añadir más".
 * Estado local (useState): solo lo usa esta pantalla. Quitar actualiza la URL (replaceState) y la
 * bandeja guardada; "Quitado de la comparación: {producto}. Deshacer" no desaparece solo. El foco
 * pasa a la X que ocupa su sitio (o la anterior) y, si queda 1, al H1; "Deshacer" lo lleva a su X.
 */
export function CompareView({ data, addMoreHref, priceRow = true }: CompareViewProps) {
  const t = useTranslations('Compare');
  const tProduct = useTranslations('Product');
  const [items, setItems] = useState(data.products);
  const [removed, setRemoved] = useState<{ index: number; item: (typeof items)[number] } | null>(
    null,
  );
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [status, setStatus] = useState('');
  const removeButtons = useRef(new Map<string, HTMLButtonElement>());
  const undoButton = useRef<HTMLButtonElement>(null);
  const headRow = useRef<HTMLTableRowElement>(null);
  // A dónde va el foco tras pintar (el botón pulsado deja de existir).
  const focusNext = useRef<string | null>(null);

  // Lo que se compara queda en la bandeja guardada en el dispositivo (también al abrir un enlace compartido),
  // para que "Añadir más" vuelva al listado con los ya elegidos.
  useEffect(() => {
    writeCompareTray(items.map(({ product }) => ({ id: product.id, typeId: product.typeId })));
  }, [items]);

  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === TITLE_ID) document.getElementById(TITLE_ID)?.focus();
    else if (target) removeButtons.current.get(target)?.focus();
  });

  // Alto de la fila fija de nombres → --sticky-head-height (scroll-padding-top; 2.4.11).
  const hasTable = items.length >= 2;
  useEffect(() => {
    const row = headRow.current;
    if (!row) return;
    const root = document.documentElement;
    const update = () => root.style.setProperty('--sticky-head-height', `${row.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(row);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--sticky-head-height');
    };
  }, [hasTable]);

  const replaceUrl = (next: typeof items) => {
    const url = new URL(window.location.href);
    url.searchParams.set('ids', next.map(({ product }) => product.id).join(','));
    window.history.replaceState(window.history.state, '', url);
  };

  const remove = (productId: string) => {
    const index = items.findIndex(({ product }) => product.id === productId);
    const item = items[index];
    if (!item) return;
    const next = items.filter((_, i) => i !== index);
    setItems(next);
    setRemoved({ index, item });
    setStatus(t('removed', { product: item.product.name }));
    replaceUrl(next);
    focusNext.current =
      next.length >= 2 ? next[Math.min(index, next.length - 1)]!.product.id : TITLE_ID;
  };

  const undo = () => {
    if (!removed) return;
    const next = [...items];
    next.splice(removed.index, 0, removed.item);
    setItems(next);
    setRemoved(null);
    setStatus('');
    replaceUrl(next);
    focusNext.current = removed.item.product.id;
  };

  // Filas con el mismo valor en todas las columnas (con algún "Sin dato" no cuentan como iguales).
  const equalKeys = data.attributes
    .map(({ key }) => key)
    .filter((key) => {
      const values = items.map(({ values }) => values[key] ?? null);
      return values.every((v) => v !== null && v === values[0]);
    });
  const hidden = new Set(onlyDifferences ? equalKeys : []);

  const removeRef = useCallback(
    (productId: string) => (element: HTMLButtonElement | null) => {
      if (element) removeButtons.current.set(productId, element);
      else removeButtons.current.delete(productId);
    },
    [],
  );

  const addMore = (primary: boolean) => (
    <Link
      href={toLinkHref(addMoreHref)}
      data-track-id={trackId('compare-add-more', hrefTrackKey(addMoreHref))}
      className={buttonClassName({
        variant: primary ? 'primary' : 'secondary',
        size: 'md',
        filter: !primary,
        className: primary ? undefined : '-ml-px',
      })}
    >
      <ButtonContent icon={<Icon icon={Plus} />}>{t('addMore')}</ButtonContent>
    </Link>
  );
  const [single] = items;

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <PageTitle id={TITLE_ID} tabIndex={-1} size="compact">
          {data.isExample && <ExampleTag />}
          {t('pageTitle', { plural: data.plural })}
        </PageTitle>
        <SharePanel title={t('pageTitle', { plural: data.plural })} trackZone="compare" withQuery />
      </div>

      {data.otherType.length > 0 && (
        <InlineAlert icon={<Icon icon={Warning} />} className="mt-4">
          {t('otherType')}{' '}
          {data.otherType.map((link, i) => (
            <span key={hrefTrackKey(link.href)}>
              {i > 0 && ', '}
              <Link
                href={toLinkHref(link.href)}
                data-track-id={trackId('compare-other-type', hrefTrackKey(link.href))}
                className={textLinkClassName()}
              >
                {link.label}
              </Link>
            </span>
          ))}
          .
        </InlineAlert>
      )}
      {data.missingCount > 0 && (
        <InlineAlert icon={<Icon icon={Warning} />} className="mt-4">
          {t('missing', { count: data.missingCount })}
        </InlineAlert>
      )}

      {hasTable && (
        <div role="group" aria-label={t('toolsLabel')} className="mt-4 flex">
          <Button
            variant="secondary"
            filter
            size="md"
            aria-pressed={onlyDifferences}
            onClick={() => {
              const next = !onlyDifferences;
              setOnlyDifferences(next);
              setRemoved(null);
              setStatus(next ? t('hiddenRows', { count: equalKeys.length }) : t('allRows'));
            }}
            data-track-id="compare-only-differences"
          >
            {t('onlyDifferences')}
          </Button>
          {items.length < 3 && addMore(false)}
        </div>
      )}

      <p role="status" className="mt-2 mb-0 min-h-touch text-sm">
        {status}
        {removed && (
          <>
            {' '}
            <button
              ref={undoButton}
              type="button"
              className="min-h-touch font-semibold link-underline"
              onClick={undo}
              data-track-id="compare-remove-undo"
            >
              {t('undo')}
            </button>
          </>
        )}
      </p>

      {data.isExample && (
        <p id={EXAMPLE_NOTE_ID} className="mt-0 mb-4 text-xs">
          <ExampleTag />
          {tProduct('exampleLink')}
        </p>
      )}

      {hasTable ? (
        <>
          <CompareTable
            items={items}
            attributes={data.attributes}
            hidden={hidden}
            plural={data.plural}
            exampleNoteId={EXAMPLE_NOTE_ID}
            onRemove={remove}
            removeRef={removeRef}
            headRowRef={headRow}
            priceRow={priceRow}
          />
          {/* Frase de afiliación junto a los botones de tienda; la del pie se oculta (ronda 5, 6 B). */}
          <AffiliateNote placement="offers" className="mt-4 max-w-measure" />
        </>
      ) : (
        single && (
          <div className="max-w-measure">
            <ProductRow product={single.product} />
            <p className="mt-4 mb-4">{t('needOneMore')}</p>
            {addMore(true)}
          </div>
        )
      )}
    </>
  );
}
