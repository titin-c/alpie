import type { LoadReport } from '@repo/importer/sheet/load-sheet';
import { DataTable } from '@repo/ui/data-table';
import { useTranslations } from 'next-intl';
import { AlertLine, StatusMessage } from '@/components/molecules/StatusMessage';
import { SectionTitle } from '@/components/atoms/SectionTitle';

/** Recuentos del informe (también para el texto del botón de confirmar). */
export function sheetCounts(report: LoadReport) {
  const count = (f: (r: LoadReport['rows'][number]) => boolean) => report.rows.filter(f).length;
  return {
    total: report.rows.length,
    loadable: count((r) => r.errors.length === 0),
    errors: count((r) => r.errors.length > 0),
    review: count((r) => r.review.length > 0),
    warnings: count((r) => r.warnings.length > 0),
    created: count((r) => r.action === 'created'),
    updated: count((r) => r.action === 'updated'),
  };
}

/**
 * Informe de la hoja (comprobación o carga), con los mismos datos que `pnpm load:products`: arriba el
 * resumen y la pausa; debajo, primero las filas con errores (no se cargan) y después las demás. Los
 * mensajes de cada fila vienen del importador (packages/importer), ya escritos para el equipo.
 */
export function SheetReport({ report, id }: { report: LoadReport; id: string }) {
  const t = useTranslations('Upload');
  if (report.fatal.length) {
    return (
      <div className="flex flex-col gap-2">
        <StatusMessage tone="error">{t('fatal')}</StatusMessage>
        <ul className="m-0 flex flex-col gap-1 pl-5 text-sm">
          {report.fatal.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
    );
  }
  const n = sheetCounts(report);
  const sorted = [...report.rows].sort(
    (a, b) => Number(b.errors.length > 0) - Number(a.errors.length > 0) || a.line - b.line,
  );
  const pause = report.publication;
  const action = (r: LoadReport['rows'][number]) =>
    r.errors.length
      ? t('rowStatus.error')
      : report.dryRun
        ? t('rowStatus.ok')
        : t(`rowStatus.${r.action}`);
  return (
    <div className="flex flex-col gap-4">
      <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-1 p-0 text-sm">
        <li>{t('summary.total', { count: n.total })}</li>
        <li>
          <strong>
            {t(report.dryRun ? 'summary.loadable' : 'summary.loaded', { count: n.loadable })}
          </strong>
        </li>
        <li className={n.errors ? 'font-medium text-error' : undefined}>
          {t('summary.errors', { count: n.errors })}
        </li>
        <li>{t('summary.review', { count: n.review })}</li>
        {!report.dryRun && <li>{t('summary.published', { count: report.published })}</li>}
      </ul>
      {pause && pause.status !== 'running' && (
        <AlertLine>
          {pause.status === 'paused_by_alerts'
            ? t('pausedByAlerts', { count: pause.openAlerts, threshold: pause.threshold })
            : t('pausedByPerson')}
        </AlertLine>
      )}
      {report.missing.map((m) => (
        <AlertLine key={m.storeName}>
          {m.marked
            ? t('missingMarked', { store: m.storeName, count: m.missing })
            : t('missingHeld', { store: m.storeName, count: m.missing })}
        </AlertLine>
      ))}
      <SectionTitle>{t('rowsTitle')}</SectionTitle>
      <DataTable
        id={`hoja-${id}`}
        caption={t('rowsCaption')}
        captionHidden
        columns={[t('columns.row'), t('columns.status'), t('columns.product'), t('columns.notes')]}
        rows={sorted.map((r) => ({
          key: String(r.line),
          header: t('rowLabel', { line: r.line }),
          cells: [
            <span key="s" className={r.errors.length ? 'font-medium text-error' : undefined}>
              {action(r)}
            </span>,
            <span key="p">
              {r.name || t('noName')}
              <span className="block text-xs">
                {[r.storeName, r.ref].filter(Boolean).join(' · ')}
              </span>
            </span>,
            <ul key="n" className="m-0 flex list-none flex-col gap-1 p-0">
              {r.errors.map((e) => (
                <li key={`e${e}`} className="text-error">
                  {t('note.error', { text: e })}
                </li>
              ))}
              {r.review.map((x) => (
                <li key={`r${x}`}>{t('note.review', { text: x })}</li>
              ))}
              {r.warnings.map((w) => (
                <li key={`w${w}`}>{t('note.warning', { text: w })}</li>
              ))}
            </ul>,
          ],
        }))}
      />
      <p className="m-0 text-sm font-light">{t('noindexNote')}</p>
    </div>
  );
}
