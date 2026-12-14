import type { BootFinderData } from '@repo/db/catalog-types';
import { buttonClassName } from '@repo/ui/button';
import { textLinkClassName } from '@repo/ui/text-link';
import { getTranslations } from 'next-intl/server';
import { ClientMessages } from '@/i18n/client-messages';
import { toLinkHref } from '@/i18n/href';
import { Link } from '@/i18n/navigation';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import {
  answersQuery,
  type CompleteAnswers,
  type QuestionKey,
  PARAM,
  questionOrder,
} from '@/lib/boot-finder/answers';
import { type Pick, recommend } from '@/lib/boot-finder/recommend';
import { Disclosure } from '../molecules/Disclosure';
import { SharePanel } from '../molecules/SharePanel';
import { AnswersDrawer } from '../organisms/boot-finder/AnswersDrawer';
import { ProductRow } from '../organisms/ProductRow';

const resultTitle = 'm-0 text-page-title font-semibold uppercase tracking-display lg:text-title-lg';

/**
 * Resultado del asistente (boceto 5, 02-ux F5), calculado en el servidor con las respuestas de la
 * URL: "Te recomendamos estas 3" (o una sección por campo si "No lo sé" / "Juega en varios"), las
 * respuestas en una línea con "Cambiar respuestas", Compartir y filas con Guardar. Lo que no cumple
 * todo lo dice (gasto, después cordones); sin botas, E7.
 */
export async function BootFinderResult({
  data,
  answers,
  withBudget = true,
}: {
  data: BootFinderData;
  answers: CompleteAnswers;
  /** Sin precios válidos no se pregunta el presupuesto ni se enseña (usuario, 14-12-2026). */
  withBudget?: boolean;
}) {
  const order = questionOrder(withBudget);
  const t = await getTranslations('BootFinder');
  const results = recommend(data.products, answers);
  const query = answersQuery(answers);
  if (!withBudget) delete query[PARAM.budget];
  const label = (key: QuestionKey) => t(`${key}_${answers[key]}`);
  const questionLabel = {
    who: 'answer_who',
    field: 'answer_field',
    budget: 'answer_budget',
    laces: 'answer_laces',
  } as const;
  const changeQuery = (index: number) => ({ ...query, pregunta: String(index + 1) });
  const items = order.map((key, index) => ({
    key: PARAM[key],
    question: t(questionLabel[key]),
    answer: label(key),
    query: changeQuery(index),
  }));
  const single = results.length === 1 ? results[0]! : null;
  const total = results.reduce((sum, r) => sum + r.picks.length, 0);
  const amount = answers.budget === 'mas' || answers.budget === 'sin' ? null : answers.budget;

  const rows = (picks: Pick[]) => (
    <div className="border-t border-divider">
      {picks.map(({ product, relaxed }, i) => (
        <div key={product.id}>
          <ProductRow product={product} priority={i === 0} />
          {relaxed && (
            <p className="mt-2 mb-3 text-xs">
              {relaxed === 'budget' && amount ? t('relaxedBudget', { amount }) : t('relaxedLaces')}
            </p>
          )}
        </div>
      ))}
    </div>
  );

  const header = (
    <div className="mt-4 flex items-start justify-between gap-4">
      <p className="m-0 text-sm">{order.map((key) => label(key)).join(' · ')}</p>
      <div className="flex shrink-0">
        <ClientMessages extra={['BootFinder']}>
          <AnswersDrawer items={items} />
        </ClientMessages>
        <SharePanel title={t('resultPageTitle')} trackZone="boot-finder-result" withQuery />
      </div>
    </div>
  );

  if (total === 0 || (single && single.picks.length === 0)) {
    const surface = single?.surface;
    const category = surface ? data.surfaceLinks[surface] : undefined;
    return (
      <section aria-labelledby="finder-result-title" className="mt-4">
        <h2 id="finder-result-title" className={resultTitle}>
          {t('emptyTitle')}
        </h2>
        {header}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            href={{ pathname: '/boot-finder', query: changeQuery(1) }}
            data-track-id={trackId('boot-finder-empty', 'change')}
            className={buttonClassName({ variant: 'secondary', size: 'md' })}
          >
            {t('emptyChange')}
          </Link>
          {category && (
            <Link
              href={toLinkHref(category)}
              data-track-id={trackId('boot-finder-empty', hrefTrackKey(category))}
              className={textLinkClassName({ standalone: true })}
            >
              {t('emptyCategory')}
            </Link>
          )}
        </div>
      </section>
    );
  }

  if (single) {
    const court = single.surface === 'ic';
    const strict = single.picks.filter((p) => p.relaxed === null).length;
    const overBudget = single.picks.filter((p) => p.relaxed === 'budget');
    const nextTier = ['50', '100'].find((tier) =>
      overBudget.every((p) => (p.product.filterValues.maxPrice ?? []).includes(tier)),
    );
    return (
      <section aria-labelledby="finder-result-title" className="mt-4">
        <h2 id="finder-result-title" className={resultTitle}>
          {court ? t('resultTitleCourt') : t('resultTitle', { count: single.picks.length })}
        </h2>
        {header}
        {court && <p className="mt-4 mb-0 max-w-measure">{t('resultCourtNote')}</p>}
        {amount && strict > 0 && overBudget.length > 0 && (
          <p className="mt-4 mb-0 max-w-measure">
            {t('relaxedSummary', {
              amount,
              count: strict,
              rest: overBudget.length,
              next: nextTier ? t('relaxedNextTier', { amount: nextTier }) : t('relaxedNextAny'),
            })}
          </p>
        )}
        <div className="mt-6">{rows(single.picks)}</div>
      </section>
    );
  }

  return (
    <section aria-labelledby="finder-result-title" className="mt-4">
      <h2 id="finder-result-title" className={resultTitle}>
        {t('resultAllTitle')}
      </h2>
      {header}
      <Disclosure
        className="mt-6"
        summary={t('fieldTipsTitle')}
        trackId={trackId('boot-finder-result', 'field-tips')}
      >
        <ul className="m-0 pl-6">
          <li>{t('fieldTip1')}</li>
          <li>{t('fieldTip2')}</li>
          <li>{t('fieldTip3')}</li>
        </ul>
        <Link
          href={{ pathname: '/boot-finder', query: changeQuery(1) }}
          data-track-id={trackId('boot-finder-result', 'field-change')}
          className={textLinkClassName({ standalone: true })}
        >
          {t('fieldTipsChange')}
        </Link>
      </Disclosure>
      {results.map((result) => (
        <section
          key={result.surface}
          aria-labelledby={`finder-${result.surface}`}
          className="mt-12"
        >
          <h3
            id={`finder-${result.surface}`}
            className="mt-0 mb-4 text-section-title font-semibold uppercase tracking-title"
          >
            {t(`surface_${result.surface}`)}
          </h3>
          {result.picks.length > 0 ? (
            rows(result.picks)
          ) : (
            <p className="m-0">{t('sectionEmpty')}</p>
          )}
        </section>
      ))}
    </section>
  );
}
