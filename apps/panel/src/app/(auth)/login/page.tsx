import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Entrar' };

export default async function LoginPage() {
  const t = await getTranslations('Panel');
  return (
    <>
      <h1 className="m-0 text-page-title font-semibold uppercase tracking-display">
        {t('loginTitle')}
      </h1>
      <p className="mt-4 max-w-measure text-md font-light">{t('loginPending')}</p>
    </>
  );
}
