'use client';

import { ArrowClockwise } from '@phosphor-icons/react/dist/ssr/ArrowClockwise';
import { Shuffle } from '@phosphor-icons/react/dist/ssr/Shuffle';
import type { ProductSummary } from '@repo/db/catalog-types';
import { Button } from '@repo/ui/button';
import { cx } from '@repo/ui/cx';
import { Icon } from '@repo/ui/icon';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { getPathname } from '@/i18n/navigation';
import { trackId } from '@/lib/analytics/track-id';
import { pickIdea } from '@/lib/gifts/gift-ideas';
import { SaveButton } from '../../atoms/SaveButton';
import { SharePanel } from '../../molecules/SharePanel';
import { featureBlockClassName, featureBlockInnerClassName } from '../feature-block-classes';

/** Partes de cada idea, pintadas en el servidor (así su código no viaja en el JS de la página). */
export type RouletteView = { image: ReactNode; name: ReactNode; tags: ReactNode; price: ReactNode };

type RouletteProps = {
  /** Ideas seguras de esta edad y tramo; la isla solo la pinta con más de 6 (CLAUDE.md). */
  pool: ProductSummary[];
  /** "11 y 12 años". */
  audience: string;
  /** Tramo elegido ("Entre 10 y 20 €") o ninguno. */
  tierLabel: string | null;
  views: Record<string, RouletteView>;
};

/** Duración en ms de un token de tiempo (theme.css); 0 si se pide reducir movimiento. */
const durationOf = (token: string) =>
  Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(token)) || 0;

/**
 * Ruleta (06 §7.4 `Ruleta`, boceto 4): bloque negro con "Ruleta de regalos". Sin rueda: el "giro" es
 * el cambio rápido de nombres en un hueco reservado (cada `--duration-fast` durante
 * `--duration-roulette`, 900 ms; con reducir movimiento los dos valen 0 y la idea sale sin más).
 * Nunca repite la anterior. La primera idea lleva el foco a su nombre; las siguientes ("Otra idea")
 * dejan el foco en el botón y se anuncian en la región de estado.
 */
export function Roulette({ pool, audience, tierLabel, views }: RouletteProps) {
  const t = useTranslations('Gifts');
  const tSize = useTranslations('SizeKind');
  const locale = useLocale();
  const [idea, setIdea] = useState<ProductSummary | null>(null);
  const [flicker, setFlicker] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const nameRef = useRef<HTMLParagraphElement>(null);
  const focusName = useRef(false);
  const timers = useRef<{ interval?: number; timeout?: number }>({});

  useEffect(() => {
    const current = timers.current;
    return () => {
      window.clearInterval(current.interval);
      window.clearTimeout(current.timeout);
    };
  }, []);

  useEffect(() => {
    if (idea && focusName.current) {
      focusName.current = false;
      nameRef.current?.focus({ preventScroll: true });
    }
  }, [idea]);

  const spinning = flicker !== null;

  const reveal = (next: ProductSummary, first: boolean) => {
    setFlicker(null);
    setIdea(next);
    if (first) {
      setStatus('');
      focusName.current = true;
    } else {
      const size =
        next.sizeKind === 'must_know'
          ? ` ${tSize('mustKnow')}.`
          : next.sizeKind === 'by_age'
            ? ` ${tSize('byAge')}.`
            : '';
      setStatus(`${t('rouletteAnnounce', { name: next.name })}${size}`);
    }
  };

  const spin = () => {
    if (spinning) return;
    const next = pickIdea(pool, idea?.id ?? null);
    if (!next) return;
    const first = idea === null;
    const duration = durationOf('--duration-roulette');
    const step = durationOf('--duration-fast');
    if (duration === 0 || step === 0) {
      reveal(next, first);
      return;
    }
    const randomName = () => pool[Math.floor(Math.random() * pool.length)]!.name;
    setFlicker(randomName());
    timers.current.interval = window.setInterval(() => setFlicker(randomName()), step);
    timers.current.timeout = window.setTimeout(() => {
      window.clearInterval(timers.current.interval);
      reveal(next, first);
    }, duration);
  };

  const shown = spinning || !idea ? null : views[idea.id];
  return (
    <section
      aria-labelledby="gift-roulette-title"
      data-dark-section
      className={featureBlockClassName('dark')}
    >
      <div className={featureBlockInnerClassName()}>
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div>
            <h2
              id="gift-roulette-title"
              className="m-0 text-section-title font-semibold uppercase tracking-title lg:text-section-title-lg"
            >
              {t('rouletteTitle')}
            </h2>
            <p className="mt-2 mb-6 text-sm text-text-secondary-on-dark">
              {t('rouletteText', {
                audience,
                tier: tierLabel ? `, ${tierLabel.toLowerCase()}` : '',
              })}
            </p>
            <Button
              variant="primary"
              blockAction
              onClick={spin}
              icon={<Icon icon={Shuffle} />}
              data-track-id={trackId('gift-roulette', 'spin')}
            >
              {t('rouletteButton')}
            </Button>
          </div>

          <div className="flex gap-4 border-t border-divider-on-dark pt-6 lg:border-t-0 lg:pt-0">
            {shown ? shown.image : <span aria-hidden="true" className="size-row-image" />}
            <div className="min-w-0 flex-1">
              <p
                ref={nameRef}
                tabIndex={-1}
                className={cx(
                  'm-0 min-h-roulette-name focus:outline-none focus-visible:focus-control',
                  idea || spinning
                    ? 'text-title-md font-semibold'
                    : 'text-md text-text-secondary-on-dark',
                )}
              >
                {spinning ? (
                  <span aria-hidden="true">{flicker}</span>
                ) : shown ? (
                  shown.name
                ) : (
                  t('rouletteWaiting')
                )}
              </p>
              <p className="mt-1 mb-2 min-h-roulette-reason text-sm text-text-secondary-on-dark">
                {!spinning && idea?.reason}
              </p>
              <div className="min-h-tag">{shown?.tags}</div>
              {/* Precio y acciones: el sitio se reserva antes de la primera idea, sin poder enfocarse. */}
              <div className={cx(!idea && 'invisible')}>
                {idea && <div className="mt-2">{views[idea.id]?.price}</div>}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={spin}
                    icon={<Icon icon={ArrowClockwise} />}
                    data-track-id={trackId('gift-roulette', 'another')}
                  >
                    {t('rouletteAnother')}
                  </Button>
                  {idea && <SaveButton productId={idea.id} productName={idea.name} />}
                  {idea && (
                    <SharePanel
                      title={idea.name}
                      trackZone="gift-roulette"
                      path={getPathname({
                        href: { pathname: '/product/[slug]', params: { slug: idea.slug } },
                        locale,
                      })}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        <p role="status" className="sr-only">
          {status}
        </p>
      </div>
    </section>
  );
}
