import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { BootFinderResult } from '@/components/templates/BootFinderResult';
import { BootFinderTemplate } from '@/components/templates/BootFinderTemplate';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { isComplete, readAnswers } from '@/lib/boot-finder/answers';
import { getBootFinder } from '@/lib/data/get-boot-finder';
import { withBrand } from '@/lib/seo/metadata';

// Resultado del asistente (ARCHITECTURE.md §2): dinámico, con las respuestas en la URL; noindex,
// follow (03 §7.5): una URL por combinación no debe indexarse.
export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: 'BootFinder' });
  return {
    title: { absolute: withBrand(t('resultPageTitle')) },
    robots: { index: false, follow: true },
  };
}

export default async function BootFinderResultPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const search = await searchParams;
  const answers = readAnswers((param) => {
    const value = search[param];
    return typeof value === 'string' ? value : null;
  });
  // Sin las 4 respuestas, al asistente (sigue donde lo dejó con lo guardado en el navegador).
  if (!isComplete(answers)) redirect(getPathname({ href: '/boot-finder', locale }));
  const data = await getBootFinder(locale);
  return (
    <BootFinderTemplate data={data} breadcrumbs={data.breadcrumbs} currentIsLast={false}>
      <BootFinderResult data={data} answers={answers} />
    </BootFinderTemplate>
  );
}
