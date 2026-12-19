import { brand } from '@repo/brand/brand';
import { textLinkClassName } from '@repo/ui/text-link';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Example } from '@/components/atoms/Example';
import { PageTitle } from '@/components/atoms/PageTitle';
import { SectionTitle } from '@/components/atoms/SectionTitle';
import { AlertList } from '@/components/molecules/AlertList';
import { getPanelSource, getPanelSourceName } from '@/lib/data/panel-source';
import { buildToday } from '@/lib/data/today';
import { formatDate } from '@/lib/format/time';
import { requireUser } from '@/lib/auth/session';

export const metadata: Metadata = { title: 'Hoy' };

/** Hoy (09b §4): lo que le toca a esta persona ahora. Inicio del panel. */
export default async function TodayPage() {
  // Sesión comprobada también en cada página, no solo en el proxy y el layout (13-security M-4).
  await requireUser();
  const t = await getTranslations('Today');
  const tq = await getTranslations('Queue');
  const source = getPanelSource();
  // Recuentos agrupados, nunca la cola ni los productos enteros (16-wpo A4).
  const [queueCounts, amazonOffers, settings, systemAlerts, autoPublication, summary] =
    await Promise.all([
      source.countOpenQueue(),
      source.countAmazonOffers(),
      source.getSettings(),
      source.listSystemAlerts(),
      source.getAutoPublication(),
      source.getDailySummary(),
    ]);
  const exampleData = getPanelSourceName() === 'example';
  const today = buildToday({
    queueCounts,
    amazonOffers,
    settings,
    systemAlerts,
    autoPublication,
    amazonAssociatesEnrolled: brand.amazonAssociatesEnrolled,
    includeExamples: exampleData,
  });
  const { auto } = today;

  return (
    <>
      <PageTitle>{t('title')}</PageTitle>

      <section aria-labelledby="alertas" className="flex flex-col gap-4">
        <SectionTitle id="alertas">{t('alerts')}</SectionTitle>
        <AlertList alerts={today.alerts} exampleData={exampleData} />
      </section>

      <section aria-labelledby="cola" className="flex flex-col gap-4">
        <SectionTitle id="cola">{t('queue')}</SectionTitle>
        {today.queueTotal === 0 ? (
          <p className="m-0 text-sm">{t('queueEmpty')}</p>
        ) : (
          <>
            <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 md:grid-cols-2 lg:grid-cols-4">
              {today.queueByReason.map(({ reason, count }) => (
                <li key={reason}>
                  <Link
                    href={`/review?motivo=${reason}`}
                    className="flex min-h-control items-center justify-between gap-3 border border-text px-4 py-2 text-sm text-current no-underline hover:bg-surface-subtle focus-control"
                  >
                    <span>{tq(`reasons.${reason}`)}</span>
                    <span className="text-title-sm font-semibold tabular">{count}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/review"
              className={textLinkClassName({ standalone: true, className: 'self-start text-sm' })}
            >
              {t('queueAll', { count: today.queueTotal })}
            </Link>
          </>
        )}
      </section>

      <section aria-labelledby="publicacion" className="flex flex-col gap-3">
        <SectionTitle id="publicacion">{t('autoPublication')}</SectionTitle>
        <p className="m-0 text-sm">
          <Example show={exampleData} />
          {t('publishedToday', { published: auto.publishedToday, limit: auto.dailyLimit })}{' '}
          {/* 18-qa B3: sin candidatas no es "límite alcanzado", es que no hay ninguna esperando. */}
          {auto.publish.length === 0 && auto.held.length === 0
            ? t('noneWaiting')
            : `${t('willPublish', { count: auto.publish.length })} ${t('held', { count: auto.held.length })}`}
        </p>
        {auto.held.length > 0 && (
          <div>
            <h3 className="m-0 text-sm font-semibold">{t('heldList')}</h3>
            <ul className="m-0 mt-1 list-disc pl-5 text-sm">
              {auto.held.map((c) => (
                <li key={c.id}>{c.name}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section aria-labelledby="resumen" className="flex flex-col gap-3">
        <SectionTitle id="resumen">{t('summary')}</SectionTitle>
        <p className="m-0 text-xs font-normal">
          {formatDate(summary.date)}. {t('summaryNote')}
        </p>
        <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-sm">
          <li>
            <Example show={summary.isExample} />
            {t('summaryImport', summary.import)}
          </li>
          <li>
            <Example show={summary.isExample} />
            {t('summaryAgent', summary.agent)}
          </li>
        </ul>
        {summary.indexingChanges.length > 0 && (
          <div>
            <h3 className="m-0 text-sm font-semibold">{t('summaryIndexing')}</h3>
            <ul className="m-0 mt-1 list-disc pl-5 text-sm">
              {summary.indexingChanges.map((c) => (
                <li key={c.subject}>
                  {t(c.nowIndexable ? 'nowIndexable' : 'nowNotIndexable', { subject: c.subject })}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  );
}
