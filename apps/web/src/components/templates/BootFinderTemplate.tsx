import type { BootFinderData, Crumb } from '@repo/db/catalog-types';
import { getLocale, getTranslations } from 'next-intl/server';
import type { Locale } from '@repo/db/catalog-types';
import { questionOrder } from '@/lib/boot-finder/answers';
import { getPriceCoverage } from '@/lib/data/get-price-coverage';
import { pricesHidden } from '@/lib/data/price-gate';
import { Suspense, type ReactNode } from 'react';
import { Photo } from '../atoms/Photo';
import { Breadcrumbs } from '../molecules/Breadcrumbs';

/**
 * Página del asistente (boceto 5): migas, H1 pequeño ("¿Qué botas necesitas?") y la pregunta en
 * grande; en escritorio, columna con foto y las tres notas ("4 preguntas, sin jerga"…). Sirve para
 * las preguntas (isla BootFinder) y para el resultado (servidor).
 */
export async function BootFinderTemplate({
  data,
  breadcrumbs,
  currentIsLast = true,
  title,
  children,
  fallback,
}: {
  data: BootFinderData;
  /**
   * H1 propio (resultado: "Tus botas recomendadas"; usuario, 21-12-2026, 18-qa M3 A): sin él, el del
   * asistente. Así quien navega por títulos distingue la pregunta del resultado.
   */
  title?: string;
  breadcrumbs: Crumb[];
  /** En el resultado, la última miga (el asistente) ya no es la página actual. */
  currentIsLast?: boolean;
  children: ReactNode;
  /** Lo que va en el HTML mientras la isla lee la URL (la primera pregunta; 16-wpo A2). */
  fallback?: ReactNode;
}) {
  const t = await getTranslations('BootFinder');
  const locale = (await getLocale()) as Locale;
  const total = questionOrder(!pricesHidden(await getPriceCoverage(locale))).length;
  return (
    <div className="mx-auto max-w-page px-4 pt-4 pb-12 lg:grid lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pb-16">
      <div className="lg:col-span-7">
        <Breadcrumbs items={breadcrumbs} lastIsCurrent={currentIsLast} />
        <h1 className="mt-4 mb-0 text-xs font-semibold uppercase tracking-overline">
          {title ?? data.h1}
        </h1>
        <Suspense fallback={fallback}>{children}</Suspense>
      </div>
      <aside aria-label={t('asideTitle', { total })} className="hidden lg:col-span-5 lg:block">
        {data.photo && (
          <div className="relative aspect-photo w-full overflow-hidden">
            <Photo photo={data.photo} sizes="40vw" />
          </div>
        )}
        <p className="mt-6 mb-2 text-md font-semibold uppercase tracking-title">
          {t('asideTitle', { total })}
        </p>
        <p className="m-0 text-sm">{t('asideSize')}</p>
        <p className="mt-2 mb-0 text-sm">{t('asideStorage')}</p>
      </aside>
    </div>
  );
}
