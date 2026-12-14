'use client';

import { Clock } from '@phosphor-icons/react/dist/ssr/Clock';
import type { GiftPageData } from '@repo/db/catalog-types';
import { Button } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { useTranslations } from 'next-intl';
import { Fragment, type ReactNode, useEffect, useRef, useState } from 'react';
import { trackId } from '@/lib/analytics/track-id';
import {
  filterGiftIdeas,
  neighbourTiers,
  ROULETTE_MIN_IDEAS,
  roulettePool,
} from '@/lib/gifts/gift-ideas';
import { TierButton } from '../../atoms/TierButton';
import { CarouselFrame } from '../carousel/CarouselFrame';
import { useCarouselLabels } from '../carousel/useCarouselLabels';
import { Roulette, type RouletteView } from './Roulette';
import { ScrollRow } from '../../atoms/ScrollRow';

type GiftIdeasProps = Pick<
  GiftPageData,
  'tiers' | 'featured' | 'sections' | 'rouletteIds' | 'rouletteAudience'
> & {
  /**
   * Teselas, filas y partes de la ruleta por id de producto, pintadas en el servidor: la isla solo
   * decide cuáles se ven (presupuesto de JS de 175 KB; ronda 6).
   */
  tiles: Record<string, ReactNode>;
  rows: Record<string, ReactNode>;
  rouletteViews: Record<string, RouletteView>;
};

const sectionTitle =
  'mt-0 mb-4 text-section-title font-semibold uppercase tracking-title lg:text-section-title-lg';

/**
 * Ideas de regalo (boceto 4, 08-ui §2.4): tramos de precio, "Si no sabes cuál elegir", carruseles
 * por tipo de idea y la Ruleta (tras el primero). Isla de cliente: el tramo filtra en el navegador
 * las ideas que ya vienen en el HTML (son pocas), así que no hay estados de carga ni de error.
 * Estados: todas, tramo elegido, tramo sin ideas (con los tramos de al lado) y sin ruleta (6 ideas o
 * menos para esa edad y tramo).
 */
export function GiftIdeas({
  tiers,
  featured,
  sections,
  rouletteIds,
  rouletteAudience,
  tiles,
  rows,
  rouletteViews,
}: GiftIdeasProps) {
  const t = useTranslations('Gifts');
  const labels = useCarouselLabels();
  const [tier, setTier] = useState<string | null>(null);
  const emptyTitle = useRef<HTMLHeadingElement>(null);
  const tierButtons = useRef(new Map<string, HTMLButtonElement>());
  const focusTarget = useRef<'empty' | string | null>(null);

  const data = { featured, sections, rouletteIds };
  const visible = filterGiftIdeas(data, tier);
  const pool = roulettePool(data, tier);
  const tierLabel = tiers.find((option) => option.value === tier)?.label ?? null;

  useEffect(() => {
    const target = focusTarget.current;
    focusTarget.current = null;
    if (target === 'empty') emptyTitle.current?.focus();
    else if (target) tierButtons.current.get(target)?.focus();
  }, [tier]);

  const choose = (value: string | null, focus: 'empty' | string | null = null) => {
    const next = value === tier ? null : value;
    focusTarget.current =
      focus ?? (next !== null && filterGiftIdeas(data, next).isEmpty ? 'empty' : null);
    setTier(next);
  };

  const roulette =
    pool.length >= ROULETTE_MIN_IDEAS ? (
      <Roulette
        pool={pool}
        audience={rouletteAudience}
        tierLabel={tierLabel}
        views={rouletteViews}
      />
    ) : null;

  return (
    <>
      {/* Sin precios válidos no hay tramos (usuario, 14-12-2026; price-gate.ts): todas las ideas. */}
      {tiers.length > 0 && (
        <div className="mx-auto max-w-page px-4 lg:px-8">
          <ScrollRow
            aria-label={t('tiersLabel')}
            className="-mx-4 m-0 flex list-none gap-2 overflow-x-auto px-4 py-1 scrollbar-hidden lg:mx-0 lg:flex-wrap lg:px-0"
          >
            {tiers.map((option) => (
              <li key={option.value}>
                <TierButton
                  ref={(node) => {
                    if (node) tierButtons.current.set(option.value, node);
                    else tierButtons.current.delete(option.value);
                  }}
                  pressed={tier === option.value}
                  onClick={() => choose(option.value)}
                  data-track-id={trackId('gift-tier', option.value)}
                >
                  {option.label}
                </TierButton>
              </li>
            ))}
          </ScrollRow>
          <p role="status" className="sr-only">
            {tierLabel ? t('tierStatus', { tier: tierLabel.toLowerCase() }) : t('tierStatusAll')}
          </p>
          {tierLabel && <p className="mt-2 mb-0 text-xs text-text-meta">{t('tierNote')}</p>}
        </div>
      )}

      {visible.isEmpty && tierLabel ? (
        <div className="mx-auto max-w-page px-4 pt-8 lg:px-8">
          <h2
            ref={emptyTitle}
            tabIndex={-1}
            className="m-0 text-title-sm font-semibold uppercase tracking-title focus:outline-none focus-visible:focus-control"
          >
            {t('emptyTitle', { tier: tierLabel, audience: rouletteAudience })}
          </h2>
          {(() => {
            const neighbours = neighbourTiers(
              tiers,
              tier!,
              (value) => !filterGiftIdeas(data, value).isEmpty,
            );
            return neighbours.length > 0 ? (
              <>
                <p className="mt-2 mb-4">{t('emptyHint')}</p>
                <div className="flex flex-wrap gap-2">
                  {neighbours.map((option) => (
                    <Button
                      key={option.value}
                      variant="secondary"
                      size="md"
                      onClick={() => choose(option.value, option.value)}
                      data-track-id={trackId('gift-tier-neighbour', option.value)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </>
            ) : (
              <div className="mt-4">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => choose(null, tier!)}
                  data-track-id={trackId('gift-tier', 'all')}
                >
                  {t('showAll')}
                </Button>
              </div>
            );
          })()}
        </div>
      ) : null}

      {visible.featured.length > 0 && (
        <section
          aria-labelledby="gift-featured-title"
          className="mx-auto mt-8 max-w-page px-4 lg:px-8"
        >
          <h2 id="gift-featured-title" className={sectionTitle}>
            {t('featuredTitle')}
          </h2>
          <div className="border-t border-divider">
            {visible.featured.map((product) => (
              <Fragment key={product.id}>{rows[product.id]}</Fragment>
            ))}
          </div>
        </section>
      )}

      {visible.sections.map((section, index) => (
        <div key={section.id}>
          <div className="mx-auto mt-12 max-w-page px-4 lg:mt-16 lg:px-8">
            <CarouselFrame
              id={`gift-${section.id}`}
              title={section.title}
              labels={labels}
              items={section.products.map((product) => (
                <Fragment key={product.id}>{tiles[product.id]}</Fragment>
              ))}
              footer={
                section.note ? (
                  <p className="mt-4 mb-0 flex items-start gap-2 text-sm">
                    <Icon icon={Clock} />
                    <span>{section.note}</span>
                  </p>
                ) : null
              }
            />
          </div>
          {index === 0 && roulette}
        </div>
      ))}
      {visible.sections.length === 0 && roulette}
    </>
  );
}
