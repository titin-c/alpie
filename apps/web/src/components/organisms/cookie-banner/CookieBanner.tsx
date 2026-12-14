import { Button } from '@repo/ui/button';
import { ActionLink, textLinkClassName } from '@repo/ui/text-link';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { approvedLegalTexts } from '@/lib/legal/approved-texts';
import { ExampleTag } from '../../atoms/ExampleTag';
import { Overline } from '../../atoms/Overline';

/**
 * Banner de cookies (boceto §13; usuario, 12-12-2026, 7 A: franja abajo a todo el ancho). No modal y
 * primero en el orden del documento; en el HTML de todas las páginas, oculto por CSS salvo con la
 * clase `consent-pending` de <html> (la pone el script del <head> si no hay elección). "Rechazar" y
 * "Aceptar" iguales (mismo componente, tamaño y peso) y "Configurar" como enlace de acción. Los botones
 * los atiende el script del consentimiento (lib/analytics/consent-script.ts): sin isla de cliente.
 * Mientras se ve, la bandeja de comparar no aparece (una sola capa inferior: cookies > bandeja).
 */
export async function CookieBanner() {
  const t = await getTranslations('Cookies');
  return (
    <section
      aria-labelledby="cookie-banner-title"
      data-cookie-banner=""
      className="fixed inset-x-0 bottom-0 z-(--z-bottom-sheet) hidden border-t border-text bg-background px-4 py-4 text-text consent-pending:block lg:px-8"
    >
      <div className="mx-auto flex max-w-page flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="lg:max-w-measure">
          <Overline as="h2" id="cookie-banner-title">
            {t('bannerTitle')}
          </Overline>
          <p className="mt-1 mb-0 text-sm">
            {!approvedLegalTexts.cookieBanner && <ExampleTag />}
            {t('bannerText')}{' '}
            <Link
              href="/cookies"
              data-track-id="cookie-banner:cookies"
              className={textLinkClassName()}
            >
              {t('policyLink')}
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <div
            role="group"
            aria-label={t('groupLabel')}
            className="grid flex-1 grid-cols-2 gap-2 lg:flex-none"
          >
            <Button
              variant="secondary"
              size="md"
              data-consent-choice="denied"
              data-track-id="cookie-banner:reject"
            >
              {t('reject')}
            </Button>
            <Button
              variant="secondary"
              size="md"
              data-consent-choice="granted"
              data-track-id="cookie-banner:accept"
            >
              {t('accept')}
            </Button>
          </div>
          <ActionLink
            size="sm"
            aria-haspopup="dialog"
            data-cookie-settings=""
            data-track-id="cookie-banner:settings"
          >
            {t('configure')}
          </ActionLink>
        </div>
      </div>
    </section>
  );
}
