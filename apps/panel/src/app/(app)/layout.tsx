import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { PanelHeader } from '@/components/organisms/PanelHeader';
import { requireUser } from '@/lib/auth/session';
import { getPanelSource, getPanelSourceName } from '@/lib/data/panel-source';

// Todo lo de dentro exige sesión (el proxy ya lo filtra; aquí se comprueba otra vez).
export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const counts = await getPanelSource().countOpenQueue();
  const t = await getTranslations('Common');
  return (
    <>
      <PanelHeader user={user} queueCount={counts.reduce((n, c) => n + c.count, 0)} />
      <main id="contenido" className="mx-auto flex max-w-page flex-col gap-8 px-4 py-8 lg:px-6">
        {getPanelSourceName() === 'example' && (
          <p className="m-0 text-xs font-normal">{t('exampleNotice')}</p>
        )}
        {children}
      </main>
    </>
  );
}
