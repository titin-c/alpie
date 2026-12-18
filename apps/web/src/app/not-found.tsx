import { brand } from '@repo/brand/brand';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { NotFoundTemplate } from '@/components/templates/NotFoundTemplate';
import { SiteDocument } from '@/components/templates/SiteDocument';
import { routing } from '@/i18n/routing';

/**
 * 404 de las direcciones que no pasan por el proxy de idiomas (con extensión: `/no-existe.html`,
 * `/wp-login.php`…; ronda 11B). Sin ella salía el HTML vacío de Next: el layout raíz no tiene <html>.
 * Idioma: el de por defecto (la dirección no lo lleva).
 */
export default async function RootNotFound() {
  const locale = routing.defaultLocale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'NotFound' });
  return (
    <SiteDocument locale={locale}>
      <title>{`${t('title')} | ${brand.name}`}</title>
      <NotFoundTemplate locale={locale} />
    </SiteDocument>
  );
}
