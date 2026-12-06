import { getTranslations } from 'next-intl/server';

// Ruta protegida de ejemplo: proxy.ts redirige a /login sin sesión.
export default async function PanelHome() {
  const t = await getTranslations('Panel');
  return (
    <>
      <h1 className="m-0 text-page-title font-semibold uppercase tracking-display">
        {t('homeTitle')}
      </h1>
      <p className="mt-4 max-w-measure text-md font-light">{t('homePending')}</p>
    </>
  );
}
