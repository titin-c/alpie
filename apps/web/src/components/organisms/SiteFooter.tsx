import { brand, brandSignature } from '@repo/brand/brand';
import type { NavigationData } from '@repo/db/catalog-types';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import { Overline } from '../atoms/Overline';

/**
 * Pie (06 §7.4): negro a sangre; logo de texto blanco (600); columnas con rótulo verde, enlaces
 * blancos con objetivos de 44 px; aviso de afiliación, frase de Amazon, firma y "Configurar cookies".
 */
export async function SiteFooter({ columns }: { columns: NavigationData['footerColumns'] }) {
  const t = await getTranslations('SiteFooter');
  return (
    <footer className="mt-16 bg-surface-dark text-text-on-dark dark-context lg:mt-24">
      <div className="mx-auto max-w-page px-4 py-12 lg:px-8 lg:py-16">
        <p className="m-0 text-title-sm font-semibold tracking-logo">{brand.name}</p>
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {columns.map((column) => (
            <div key={column.title}>
              <Overline as="h2" className="mb-2 text-accent-on-dark">
                {column.title}
              </Overline>
              <ul className="m-0 list-none p-0">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={toLinkHref(link.href)}
                      data-track-id={trackId('footer', hrefTrackKey(link.href))}
                      className="inline-flex min-h-touch items-center text-sm text-current no-underline hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-8 mb-0 text-xs text-text-meta">{t('affiliate')}</p>
        <p className="mt-4 mb-0 text-xs text-text-meta">{brand.amazonDisclosure}</p>
        <p className="mt-6 mb-0 text-xs text-text-meta">
          {brandSignature} ·{' '}
          {/* El banner de cookies propio (ARCHITECTURE.md §4.6) aún no existe: el botón no hace nada todavía. */}
          <button
            type="button"
            className="font-normal text-text-on-dark link-underline"
            data-cookie-settings
            data-track-id="footer-cookie-settings"
          >
            {t('cookieSettings')}
          </button>
        </p>
      </div>
    </footer>
  );
}
