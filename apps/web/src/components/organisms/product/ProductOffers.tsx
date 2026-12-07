'use client';

import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { CaretLeft } from '@phosphor-icons/react/dist/ssr/CaretLeft';
import { Ruler } from '@phosphor-icons/react/dist/ssr/Ruler';
import { Warning } from '@phosphor-icons/react/dist/ssr/Warning';
import type { SizeKind } from '@repo/core/types/product';
import type { OfferView, ProductSize, SizeGuideData } from '@repo/db/catalog-types';
import { Button } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { InlineAlert } from '@repo/ui/inline-alert';
import { SizeOption, SizeOptionGrid } from '@repo/ui/size-option';
import { TextButton, textLinkClassName } from '@repo/ui/text-link';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { toLinkHref } from '@/i18n/href';
import { Link } from '@/i18n/navigation';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import { nearbySizes, offersForSize } from '@/lib/product/offers-by-size';
import { ExampleTag } from '../../atoms/ExampleTag';
import { LazyDrawer, preloadDrawer } from '../LazyDrawer';
import { OfferTable } from './OfferTable';

type ProductOffersProps = {
  offers: OfferView[];
  fromCents: number | null;
  countedStores: number;
  isExample: boolean;
  sizeKind: SizeKind;
  sizes: ProductSize[];
  sizeGuide: SizeGuideData | null;
};

/**
 * Ofertas de la ficha con "Elegir talla" (08-ui §2.3, boceto de la ficha, estados talla, E5 y sin
 * talla). Estado local: la talla solo cambia esta tabla, no la URL (la ficha sigue saliendo de la
 * caché). Con una talla se ven las ofertas que la tienen (y las que no nos dicen sus tallas), y el
 * "desde" se calcula solo con las que la confirman.
 */
export function ProductOffers({
  offers,
  fromCents,
  countedStores,
  isExample,
  sizeKind,
  sizes,
  sizeGuide,
}: ProductOffersProps) {
  const t = useTranslations('SizePicker');
  const tCommon = useTranslations('Common');
  const [size, setSize] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<'sizes' | 'guide'>('sizes');
  const [draft, setDraft] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const openButton = useRef<HTMLButtonElement>(null);
  const guideButton = useRef<HTMLButtonElement>(null);
  const guideTitle = useRef<HTMLHeadingElement>(null);
  const viewChanged = useRef(false);

  // Al cambiar de vista dentro del drawer, el foco va a lo primero de la nueva (boceto).
  useEffect(() => {
    if (!viewChanged.current) return;
    viewChanged.current = false;
    (view === 'guide' ? guideTitle.current : guideButton.current)?.focus({ preventScroll: true });
  }, [view]);

  const table = { offers, fromCents, countedStores, isExample };
  if (sizeKind === 'not_needed') return <OfferTable {...table} />;

  const showView = (next: 'sizes' | 'guide') => {
    viewChanged.current = true;
    setView(next);
  };
  const openPicker = () => {
    setDraft(size);
    setMessage('');
    setView('sizes');
    setOpen(true);
  };
  const choose = (next: string | null) => {
    setSize(next);
    setOpen(false);
  };
  const seeAll = () => {
    setSize(null);
    // El aviso desaparece con su botón: el foco pasa a "Elegir talla".
    openButton.current?.focus();
  };

  const forSize = size === null ? null : offersForSize(offers, size);
  const status =
    size === null
      ? t('allSizes')
      : forSize?.noOffers
        ? t('noOffersSize', { size })
        : t('showingSize', { size });
  const near = size === null ? [] : nearbySizes(sizes, size);

  const sizeArea = (
    <>
      <p className="mt-1 mb-3 text-xs">
        <span role="status">{status}</span>
      </p>
      {sizes.length > 0 ? (
        <Button
          ref={openButton}
          variant="secondary"
          block
          aria-haspopup="dialog"
          icon={<Icon icon={Ruler} />}
          onClick={openPicker}
          onPointerEnter={preloadDrawer}
          onFocus={preloadDrawer}
          data-track-id="product-size-open"
        >
          {t('open')}
        </Button>
      ) : (
        <InlineAlert icon={<Icon icon={Warning} />}>{t('noSizeData')}</InlineAlert>
      )}
    </>
  );

  const sizeNotice = forSize?.noOffers ? (
    <div className="mt-4">
      <InlineAlert icon={<Icon icon={Warning} />}>{t('unavailable', { size: size! })}</InlineAlert>
      {near.length > 0 && (
        <p className="mt-2 mb-2 text-xs">
          {t('nearby', {
            count: near.length,
            sizes: near.length === 2 ? t('and', { a: near[0]!, b: near[1]! }) : near[0]!,
          })}
        </p>
      )}
      <TextButton onClick={seeAll} data-track-id="product-size-see-all">
        {t('seeAll')}
      </TextButton>
    </div>
  ) : undefined;

  return (
    <>
      <OfferTable
        {...table}
        {...(forSize && !forSize.noOffers
          ? {
              offers: forSize.offers,
              fromCents: forSize.fromCents,
              countedStores: forSize.countedStores,
            }
          : {})}
        sizeArea={sizeArea}
        sizeNotice={sizeNotice}
      />

      <LazyDrawer
        open={open}
        onOpenChange={(o) => !o && setOpen(false)}
        title={t('open')}
        closeLabel={tCommon('close')}
        returnFocusRef={openButton}
        footer={
          <>
            <TextButton size="sm" onClick={() => choose(null)} data-track-id="product-size-all">
              {t('allSizes')}
            </TextButton>
            <Button
              variant="primary"
              icon={<Icon icon={ArrowRight} />}
              onClick={() => (draft === null ? setMessage(t('chooseFirst')) : choose(draft))}
              data-track-id="product-size-apply"
              className="flex-1"
            >
              {t('apply')}
            </Button>
          </>
        }
      >
        {view === 'sizes' ? (
          <>
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-2 p-0 font-semibold">
                {t('legend')}
                {isExample && (
                  <>
                    {' '}
                    <ExampleTag />
                  </>
                )}
              </legend>
              <SizeOptionGrid>
                {sizes.map((s) => (
                  <SizeOption
                    key={s.label}
                    type="radio"
                    name="size"
                    label={s.label}
                    value={s.label}
                    unavailableLabel={s.available ? undefined : t('soldOut')}
                    checked={draft === s.label}
                    onChange={() => {
                      setDraft(s.label);
                      setMessage('');
                    }}
                    data-track-id={trackId('product-size-option', s.label)}
                  />
                ))}
              </SizeOptionGrid>
            </fieldset>
            {sizeGuide && (
              <TextButton
                ref={guideButton}
                className="mt-4"
                onClick={() => showView('guide')}
                data-track-id="product-size-guide"
              >
                {t('dontKnow')}
              </TextButton>
            )}
          </>
        ) : (
          sizeGuide && (
            <div>
              <h3
                ref={guideTitle}
                tabIndex={-1}
                className="m-0 mb-3 text-title-sm font-semibold uppercase tracking-title focus:outline-none"
              >
                {t('guideTitle')}
              </h3>
              <ol className="m-0 max-w-measure pl-5">
                {sizeGuide.steps.map((step, i) => (
                  <li key={step} className="mb-2">
                    {i === 0 && sizeGuide.isExample && <ExampleTag />}
                    {step}
                  </li>
                ))}
              </ol>
              {sizeGuide.link && (
                <p className="mt-4 mb-0">
                  <Link
                    href={toLinkHref(sizeGuide.link.href)}
                    className={textLinkClassName()}
                    data-track-id={trackId(
                      'product-size-guide-link',
                      hrefTrackKey(sizeGuide.link.href),
                    )}
                  >
                    {sizeGuide.link.label}
                  </Link>
                </p>
              )}
              <TextButton
                className="mt-2"
                onClick={() => showView('sizes')}
                data-track-id="product-size-back"
              >
                <Icon icon={CaretLeft} />
                {t('backToSizes')}
              </TextButton>
            </div>
          )
        )}
        <p role="status" className="mt-4 mb-0 text-sm">
          {message}
        </p>
      </LazyDrawer>
    </>
  );
}
