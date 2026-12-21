import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import type { FinderAudience } from '@repo/db/catalog-types';
import { buttonClassName, ButtonContent } from '@repo/ui/button';
import { Icon } from '@repo/ui/icon';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { trackId } from '@/lib/analytics/track-id';
import { questionOrder } from '@/lib/boot-finder/answers';
import { approvedUiTexts } from '@/lib/content/approved-texts';
import { getPriceCoverage } from '@/lib/data/get-price-coverage';
import { pricesHidden } from '@/lib/data/price-gate';
import type { AppLocale } from '@/i18n/routing';
import { ExampleTag } from '../atoms/ExampleTag';
import { FeatureBlock } from './FeatureBlock';

/** A quién habla el bloque: familia (listados de botas, "Para mi hijo o hija", guía de primeras botas), jugador ("Para mí") o portada. */
export type FinderCtaVariant = FinderAudience | 'home';

const APPROVED: Record<FinderCtaVariant, boolean> = {
  family: true,
  self: approvedUiTexts.finderSelf,
  home: approvedUiTexts.finderHome,
};

/**
 * Acceso al asistente "Encuentra tu bota" (boceto 2, listado: "asistente en bloque negro a sangre"):
 * título de sección, una línea y botón primario blanco. Bloque destacado negro: si va detrás de otro
 * oscuro, se pega a él (FeatureBlock). Ronda 14: el mismo bloque en listados, páginas de entrada, guía
 * de primeras botas y portada (02-ux F5 y §6.6). El número de preguntas sale del asistente (sin precios
 * válidos no se pregunta el presupuesto).
 */
export async function FinderCta({
  id,
  variant,
  trackZone,
}: {
  /** id del título (aria-labelledby del bloque). */
  id: string;
  variant: FinderCtaVariant;
  /** Zona del `data-track-id` ("listing-finder-cta", "home-finder-cta"…). */
  trackZone: string;
}) {
  const t = await getTranslations('FinderCta');
  const locale = (await getLocale()) as AppLocale;
  const total = questionOrder(!pricesHidden(await getPriceCoverage(locale))).length;
  return (
    <FeatureBlock background="dark" labelledBy={id}>
      <h2
        id={id}
        className="m-0 text-section-title font-semibold uppercase tracking-title lg:text-section-title-lg"
      >
        {t(`${variant}Title`)}
      </h2>
      <p className="mt-2 mb-4">
        {!APPROVED[variant] && <ExampleTag />}
        {t(`${variant}Text`, { total })}
      </p>
      <Link
        href="/boot-finder"
        data-track-id={trackId(trackZone, 'boot-finder')}
        className={buttonClassName({ blockAction: true })}
      >
        <ButtonContent icon={<Icon icon={ArrowRight} />}>{t(`${variant}Cta`)}</ButtonContent>
      </Link>
    </FeatureBlock>
  );
}
