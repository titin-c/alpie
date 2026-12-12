import { amazonDisclosureText, brand, brandSignature } from '@repo/brand/brand';
import type { Href, NavigationData } from '@repo/db/catalog-types';
import { getTranslations } from 'next-intl/server';
import { AffiliateNote } from '../atoms/AffiliateNote';
import { Link } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import { Overline } from '../atoms/Overline';

/**
 * Textos legales del pie (rutas de 03 §7, "Legales"; sus páginas aún no existen: PENDIENTES §16).
 * El texto de cada enlace sale de messages (SiteFooter.legal.*).
 */
const LEGAL_LINKS = [
  { key: 'legalNotice', href: { kind: 'path', path: ['aviso-legal'] } },
  { key: 'privacy', href: { kind: 'path', path: ['privacidad'] } },
  { key: 'cookies', href: { kind: 'path', path: ['cookies'] } },
] as const satisfies readonly { key: string; href: Href }[];

/**
 * Pie (06 §7.4): negro a sangre; logo de texto blanco (600); columnas con rótulo verde, enlaces
 * blancos con objetivos de 44 px; aviso de afiliación (siempre: LSSI art. 20 exige identificar la
 * comunicación comercial), frase de Amazon (solo con el alta en el programa), firma y "Configurar cookies";
 * línea de copyright y textos legales.
 * Grosores (usuario, 08-12-2026, PENDIENTES §18.5: "letras muy bastas"): párrafos y enlaces a 300 y
 * rótulos a 500 (antes 600). Contraste AA sobre negro: blanco 18,9:1; verde de los rótulos 6,9:1.
 */
export async function SiteFooter({ columns }: { columns: NavigationData['footerColumns'] }) {
  const t = await getTranslations('SiteFooter');
  // Año del sistema al generar la página (la página se cachea: se renueva al revalidar o compilar).
  const year = new Date().getFullYear();
  const amazonDisclosure = amazonDisclosureText();
  return (
    <footer
      data-dark-section
      className="mt-16 bg-surface-dark font-light text-text-on-dark dark-context lg:mt-24 after-dark:mt-0 lg:after-dark:mt-0"
    >
      <div className="mx-auto max-w-page px-4 py-12 lg:px-8 lg:py-16">
        <p className="m-0 text-title-sm font-semibold tracking-logo">{brand.name}</p>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
          {columns.map((column) => (
            <div key={column.title}>
              <Overline as="h2" weight="medium" className="mb-2 text-accent-on-dark">
                {column.title}
              </Overline>
              <ul className="m-0 list-none p-0">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={toLinkHref(link.href)}
                      data-track-id={trackId('footer', hrefTrackKey(link.href))}
                      className="inline-flex min-h-touch items-center text-sm font-light text-current no-underline hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <AffiliateNote placement="footer" className="mt-8" />
        {/* Solo con el alta en Amazon Afiliados (bandera de @repo/brand; LSSI art. 20 la frase general). */}
        {amazonDisclosure && <p className="mt-4 mb-0 text-xs text-text-meta">{amazonDisclosure}</p>}
        <p className="mt-6 mb-0 text-xs text-text-meta">
          {brandSignature} ·{' '}
          {/* Abre el panel "Configurar cookies" (script del consentimiento, por delegación; §4.6). */}
          <button
            type="button"
            aria-haspopup="dialog"
            className="font-light text-text-on-dark link-underline"
            data-cookie-settings
            data-track-id="footer-cookie-settings"
          >
            {t('cookieSettings')}
          </button>
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 border-t border-divider pt-4 text-xs text-text-meta">
          <p className="m-0">{t('copyright', { year: String(year), brand: brand.name })}</p>
          <nav aria-label={t('legalLabel')}>
            <ul className="m-0 flex list-none flex-wrap gap-x-4 p-0">
              {LEGAL_LINKS.map((link) => (
                <li key={link.key}>
                  <Link
                    href={toLinkHref(link.href)}
                    data-track-id={trackId('footer-legal', hrefTrackKey(link.href))}
                    className="inline-flex min-h-tag items-center text-current link-underline"
                  >
                    {t(`legal.${link.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
