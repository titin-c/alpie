import { Plus } from '@phosphor-icons/react/dist/ssr/Plus';
import { Truck } from '@phosphor-icons/react/dist/ssr/Truck';
import { Warning } from '@phosphor-icons/react/dist/ssr/Warning';
import type { OfferView } from '@repo/db/catalog-types';
import { Button } from '@repo/ui/button';
import { cx } from '@repo/ui/cx';
import { Icon } from '@repo/ui/icon';
import { InlineAlert } from '@repo/ui/inline-alert';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { trackId } from '@/lib/analytics/track-id';
import { formatPriceCents } from '@/lib/format/price';
import { AffiliateNote } from '../../atoms/AffiliateNote';
import { ExampleTag } from '../../atoms/ExampleTag';
import { OutboundLink } from '../../atoms/OutboundLink';
import { Overline } from '../../atoms/Overline';
import { PriceCheck } from '../../molecules/PriceCheck';

type OfferTableProps = {
  offers: OfferView[];
  fromCents: number | null;
  countedStores: number;
  isExample: boolean;
  /** Línea de talla y "Elegir talla" (ProductOffers); sin ella, "Todas las tallas". */
  sizeArea?: ReactNode;
  /** Aviso de talla sin ofertas (boceto E5): sustituye a la lista de ofertas. */
  sizeNotice?: ReactNode;
};

type GroupKey = 'checked' | 'stale' | 'noPrice' | 'outOfStock';

/**
 * Agrupa por el estado que ya trae cada oferta (vista offer_price_status): aquí no se recalcula la
 * regla, solo se reparte. Las que cuentan van arriba; el resto, tras "Ver N tiendas más".
 */
function groupOf(offer: OfferView): GroupKey {
  if (offer.availability === 'out_of_stock') return 'outOfStock';
  if (offer.status === 'no_price') return 'noPrice';
  if (offer.status === 'not_counted') return 'stale';
  return 'checked';
}

const GROUP_TITLE = {
  checked: 'groupChecked',
  stale: 'groupStale',
  noPrice: 'groupNoPrice',
  outOfStock: 'groupOutOfStock',
} as const;
const GROUP_NOTE = { stale: 'groupStaleNote', noPrice: 'groupNoPriceNote' } as const;

/**
 * Tabla de ofertas (06 §7.4 TablaOfertas, boceto de la ficha): "Desde X € en N tiendas", la talla
 * (sizeArea), grupo de precios comprobados con su botón (el primero relleno, los demás de contorno),
 * el resto plegado, frase de afiliación y "Plazos y cambios". "¿El precio no coincide?" queda
 * pendiente (PENDIENTES §16). Salida a tienda por /ir/{oferta}/ (OutboundLink): en los datos de
 * ejemplo el botón queda desactivado. Sin directiva: se pinta en el servidor o dentro de ProductOffers (cliente).
 */
export function OfferTable({
  offers,
  fromCents,
  countedStores,
  isExample,
  sizeArea,
  sizeNotice,
}: OfferTableProps) {
  const t = useTranslations('Product');
  const tPrice = useTranslations('Price');
  const locale = useLocale();
  const figure = (cents: number) =>
    isExample ? tPrice('examplePrice') : formatPriceCents(cents, locale);
  const groups = (['checked', 'stale', 'noPrice', 'outOfStock'] as GroupKey[])
    .map((key) => ({ key, items: offers.filter((o) => groupOf(o) === key) }))
    .filter((g) => g.items.length > 0);
  // Solo Amazon sin cifra (al principio, antes de su API; usuario, 14-12-2026): "Precio: consúltalo
  // en Amazon" arriba y su botón como acción principal, en vez de "Ahora no está disponible".
  const amazonOnly =
    (fromCents === null || countedStores === 0) &&
    !groups.some((g) => g.key === 'checked') &&
    offers.some((o) => o.isAmazon && groupOf(o) === 'noPrice');
  const [main, ...rest] = amazonOnly
    ? [
        {
          key: 'noPrice' as const,
          items: offers.filter((o) => o.isAmazon && groupOf(o) === 'noPrice'),
        },
        ...groups
          .map((g) => ({
            ...g,
            items: g.items.filter((o) => !(o.isAmazon && g.key === 'noPrice')),
          }))
          .filter((g) => g.items.length > 0),
      ]
    : groups[0]?.key === 'checked'
      ? groups
      : [{ key: 'checked' as const, items: [] }, ...groups];
  const restCount = rest.reduce((n, g) => n + g.items.length, 0);

  const offerRow = (offer: OfferView, primary: boolean) => {
    const label = offer.isAmazon ? t('goToAmazon') : t('goToStore');
    const style = { variant: primary ? 'primary' : 'secondary', block: true } as const;
    return (
      <li key={offer.id} className="border-b border-divider py-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="m-0 text-product font-semibold">{offer.storeName}</p>
          {offer.priceCents !== null ? (
            <p className="m-0 text-product font-semibold tabular">{figure(offer.priceCents)}</p>
          ) : (
            <p className="m-0 text-sm font-medium">{tPrice('amazonNoFigure')}</p>
          )}
        </div>
        {offer.availability === 'out_of_stock' ? (
          // Aviso corto (opción C, 08-12-2026): "Agotado" con triángulo, en naranja y sin fondo.
          <InlineAlert tone="short" icon={<Icon icon={Warning} size="sm" />} className="mt-1">
            {t('outOfStock')}
          </InlineAlert>
        ) : (
          <p className="mt-1 mb-0 text-xs">
            {offer.availability === 'in_stock' ? t('available') : t('availableUnknown')}
          </p>
        )}
        {offer.checkedAt && offer.status !== 'no_price' && (
          <div className="mt-1">
            <PriceCheck checkedAt={offer.checkedAt} stale={offer.status !== 'checked'} />
          </div>
        )}
        <div className="mt-3 lg:max-w-button-min">
          {offer.isExample ? (
            <Button
              {...style}
              aria-disabled="true"
              aria-describedby="offers-example-note"
              data-track-id={trackId('offer-example', offer.id)}
            >
              {label}
              <span className="sr-only">{t('storeSr', { store: offer.storeName })}</span>
            </Button>
          ) : (
            <OutboundLink
              offerId={offer.id}
              label={label}
              storeName={offer.storeName}
              primary={primary}
            />
          )}
        </div>
      </li>
    );
  };

  const groupBlock = (group: { key: GroupKey; items: OfferView[] }, firstIsPrimary: boolean) => (
    <section key={group.key} aria-labelledby={`offers-${group.key}`} className="mt-4">
      <Overline as="h3" id={`offers-${group.key}`}>
        {t(GROUP_TITLE[group.key])}
      </Overline>
      {group.key in GROUP_NOTE && (
        <p className="mt-1 mb-0 text-xs text-text-meta">
          {t(GROUP_NOTE[group.key as keyof typeof GROUP_NOTE])}
        </p>
      )}
      <ul className="m-0 list-none p-0">
        {group.items.map((o, i) => offerRow(o, firstIsPrimary && i === 0))}
      </ul>
    </section>
  );

  return (
    <section aria-labelledby="offers-title" className="mt-6">
      <h2 id="offers-title" className="sr-only">
        {t('pricesTitle')}
      </h2>
      {fromCents !== null && countedStores > 0 ? (
        <p className="m-0 text-title-sm font-semibold tabular">
          {tPrice('from', { price: figure(fromCents) })}{' '}
          <span className="text-sm font-normal">
            {tPrice('inStores', { count: countedStores })}
          </span>
        </p>
      ) : amazonOnly ? (
        <p className="m-0 text-title-sm font-semibold">{tPrice('amazonNoFigure')}</p>
      ) : (
        <div>
          <p className="m-0 text-title-sm font-semibold">{t('noOffersTitle')}</p>
          <p className="mt-1 mb-0 text-sm">{t('noOffersText')}</p>
        </div>
      )}
      {sizeArea ?? <p className="mt-1 mb-0 text-xs text-text-meta">{t('allSizes')}</p>}
      {isExample && (
        <p id="offers-example-note" className="mt-2 mb-0 text-xs">
          <ExampleTag />
          {t('exampleLink')}
        </p>
      )}

      {sizeNotice}

      {!sizeNotice && main && main.items.length > 0 && groupBlock(main, true)}

      {!sizeNotice && restCount > 0 && (
        <details className="group mt-2 border-b border-divider">
          <summary
            data-track-id="offers-more"
            className="flex min-h-control cursor-pointer list-none items-center justify-between gap-4 text-md font-semibold focus-inset"
          >
            {t('moreStores', { count: restCount })}
            <span className="transition-transform motion-fast group-open:rotate-45">
              <Icon icon={Plus} />
            </span>
          </summary>
          <div className="pb-4">{rest.map((g) => groupBlock(g, false))}</div>
        </details>
      )}

      <AffiliateNote placement="offers" className="mt-4" />
      <details className={cx('group/delivery mt-2')}>
        <summary
          data-track-id="offers-delivery"
          className="inline-flex min-h-touch cursor-pointer list-none items-center gap-2 text-xs font-semibold link-underline focus-control"
        >
          <Icon icon={Truck} size="sm" />
          {t('deliveryTitle')}
        </summary>
        <p className="mt-1 mb-0 max-w-measure text-xs">{t('deliveryText')}</p>
      </details>
    </section>
  );
}
