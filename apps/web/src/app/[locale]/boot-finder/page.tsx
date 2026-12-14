import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { BootFinder, BootFinderFirstQuestion } from '@/components/organisms/boot-finder/BootFinder';
import { BootFinderTemplate } from '@/components/templates/BootFinderTemplate';
import { ClientMessages } from '@/i18n/client-messages';
import { routing } from '@/i18n/routing';
import { getBootFinder } from '@/lib/data/get-boot-finder';
import { getPriceCoverage } from '@/lib/data/get-price-coverage';
import { pricesHidden } from '@/lib/data/price-gate';
import { buildBreadcrumbs } from '@/lib/seo/breadcrumbs';
import { simplePageJsonLd } from '@/lib/seo/json-ld/content';
import { buildMetadata } from '@/lib/seo/metadata';

// Asistente (ARCHITECTURE.md §2): página estática; las preguntas son una isla de cliente.
export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

async function load(params: Props['params']) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const data = await getBootFinder(locale);
  return { locale, data, breadcrumbs: data.breadcrumbs };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, data } = await load(params);
  return buildMetadata({ seo: data.seo, href: { kind: 'bootFinder' }, locale });
}

export default async function BootFinderPage({ params }: Props) {
  const { locale, data, breadcrumbs } = await load(params);
  // Sin precios válidos, sin pregunta de presupuesto (usuario, 14-12-2026; price-gate.ts).
  const withBudget = !pricesHidden(await getPriceCoverage(locale));
  const { jsonLd } = buildBreadcrumbs(breadcrumbs, locale);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: simplePageJsonLd(
            { kind: 'bootFinder' },
            data.seo.title,
            data.seo.description,
            jsonLd,
            locale,
          ),
        }}
      />
      <BootFinderTemplate
        data={data}
        breadcrumbs={breadcrumbs}
        fallback={
          <ClientMessages extra={['BootFinder']}>
            <BootFinderFirstQuestion withBudget={withBudget} />
          </ClientMessages>
        }
      >
        <ClientMessages extra={['BootFinder']}>
          <BootFinder withBudget={withBudget} />
        </ClientMessages>
      </BootFinderTemplate>
    </>
  );
}
