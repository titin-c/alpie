import { X } from '@phosphor-icons/react/dist/ssr/X';
import { Button } from '@repo/ui/button';
import { Checkbox } from '@repo/ui/checkbox';
import { Icon } from '@repo/ui/icon';
import { textLinkClassName } from '@repo/ui/text-link';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { approvedLegalTexts } from '@/lib/legal/approved-texts';
import { ExampleTag } from '../../atoms/ExampleTag';

/**
 * Panel "Configurar cookies" (boceto §13): drawer por la derecha con el aspecto del Drawer de
 * @repo/ui, pero con <dialog> nativo y `showModal()` (diálogo modal: fondo inerte, Escape cierra,
 * foco inicial en el título) para no cargar React ni Radix en todas las páginas; lo abre el script del
 * consentimiento desde "Configurar" del banner, "Configurar cookies" del pie y la página de cookies.
 * Necesarias "Siempre activas" (sin casilla) y Analítica con casilla sin marcar; pie con "Rechazar
 * todas" | "Aceptar todas" iguales y "Guardar mi elección". Descripciones "Relleno" (revisión legal).
 */
export async function CookiePanel() {
  const [t, tCommon] = await Promise.all([getTranslations('Cookies'), getTranslations('Common')]);
  return (
    <>
      <dialog
        id="cookie-panel"
        aria-labelledby="cookie-panel-title"
        className="fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-drawer max-w-none flex-col bg-background p-0 text-text open:flex backdrop:bg-overlay"
      >
        <div className="flex items-center justify-between gap-4 px-4 py-2 lg:px-6">
          <h2
            id="cookie-panel-title"
            tabIndex={-1}
            data-initial-focus=""
            className="m-0 text-title-sm font-semibold uppercase tracking-title focus:outline-none"
          >
            {t('panelTitle')}
          </h2>
          <button
            type="button"
            data-consent-close=""
            data-track-id="cookie-panel:close"
            aria-label={tCommon('close')}
            title={tCommon('close')}
            className="inline-flex size-touch items-center justify-center text-text focus-inset hover:bg-surface-subtle"
          >
            <Icon icon={X} size="lg" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-1">
          <div className="px-3 pb-6 lg:px-5">
            <p className="mt-0 mb-4">
              {!approvedLegalTexts.cookiePanel && <ExampleTag />}
              {t('panelIntro')}
            </p>
            <fieldset className="m-0 border-0 p-0">
              <legend className="sr-only">{t('typesLegend')}</legend>
              <ul className="m-0 list-none p-0">
                <li className="border-b border-divider py-3">
                  <p className="m-0 flex min-h-touch items-center justify-between gap-4">
                    <strong>{t('necessary')}</strong>
                    <span className="text-xs text-text-meta">{t('alwaysOn')}</span>
                  </p>
                  <p className="m-0 text-xs text-text-meta">
                    <ExampleTag kind="placeholder" />
                    {t('necessaryText')}
                  </p>
                </li>
                <li className="pb-3">
                  <Checkbox
                    id="consent-analytics"
                    aria-describedby="consent-analytics-text"
                    data-track-id="cookie-panel:analytics"
                    label={<strong>{t('analytics')}</strong>}
                  />
                  <p id="consent-analytics-text" className="m-0 text-xs text-text-meta">
                    <ExampleTag kind="placeholder" />
                    {t('analyticsText')}
                  </p>
                </li>
              </ul>
            </fieldset>
            <Link
              href="/cookies"
              data-track-id="cookie-panel:cookies"
              className={textLinkClassName({ standalone: true, className: 'mt-2' })}
            >
              {t('policyLink')}
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-divider px-4 py-3 lg:px-6">
          <div role="group" aria-label={t('allLabel')} className="grid grid-cols-2 gap-2">
            <Button
              variant="secondary"
              size="md"
              data-consent-choice="denied"
              data-track-id="cookie-panel:reject-all"
            >
              {t('rejectAll')}
            </Button>
            <Button
              variant="secondary"
              size="md"
              data-consent-choice="granted"
              data-track-id="cookie-panel:accept-all"
            >
              {t('acceptAll')}
            </Button>
          </div>
          <Button variant="primary" data-consent-choice="save" data-track-id="cookie-panel:save">
            {t('save')}
          </Button>
        </div>
      </dialog>
      {/* Confirmación de la elección (WCAG 4.1.3): la rellena el script al elegir. Al final del
          documento, fuera del banner (que se oculta al elegir) y detrás de los avisos de cada página. */}
      <p
        role="status"
        data-consent-status=""
        data-msg-granted={t('savedGranted')}
        data-msg-denied={t('savedDenied')}
        className="sr-only"
      />
    </>
  );
}
