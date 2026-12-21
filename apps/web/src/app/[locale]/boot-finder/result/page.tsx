import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { BootFinderResult } from '@/components/templates/BootFinderResult';
import { BootFinderTemplate } from '@/components/templates/BootFinderTemplate';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { isComplete, readAnswers, withoutBudgetQuestion } from '@/lib/boot-finder/answers';
import { getPriceCoverage } from '@/lib/data/get-price-coverage';
import { pricesHidden } from '@/lib/data/price-gate';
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
    // Mismo texto que el H1 (18-qa M3 A): noindex, sin palabra clave que compita (03 §7.5).
    title: { absolute: withBrand(t('resultPageTitle')) },
    robots: { index: false, follow: true },
  };
}

export default async function BootFinderResultPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const search = await searchParams;
  const read = readAnswers((param) => {
    const value = search[param];
    return typeof value === 'string' ? value : null;
  });
  // Sin precios válidos no se pregunta el presupuesto: cuenta como "No tengo un límite" (price-gate.ts).
  const withBudget = !pricesHidden(await getPriceCoverage(locale));
  const answers = withBudget ? read : withoutBudgetQuestion(read);
  // Sin las 4 respuestas, al asistente (sigue donde lo dejó con lo guardado en el navegador).
  if (!isComplete(answers)) redirect(getPathname({ href: '/boot-finder', locale }));
  const data = await getBootFinder(locale);
  const t = await getTranslations('BootFinder');
  return (
    <BootFinderTemplate
      data={data}
      breadcrumbs={data.breadcrumbs}
      currentIsLast={false}
      title={t('resultH1')}
    >
      <BootFinderResult data={data} answers={answers} withBudget={withBudget} />
    </BootFinderTemplate>
  );
}
