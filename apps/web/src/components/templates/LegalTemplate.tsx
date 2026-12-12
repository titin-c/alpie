import { Gear } from '@phosphor-icons/react/dist/ssr/Gear';
import { brand } from '@repo/brand/brand';
import type { Crumb } from '@repo/db/catalog-types';
import { Button } from '@repo/ui/button';
import { cx } from '@repo/ui/cx';
import { Icon } from '@repo/ui/icon';
import { textLinkClassName } from '@repo/ui/text-link';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { trackId } from '@/lib/analytics/track-id';
import {
  type LegalBlock,
  type LegalDocKey,
  legalDocuments,
  legalRoutes,
  servicePaths,
} from '@/lib/legal/documents';
import { ExampleTag } from '../atoms/ExampleTag';
import { Overline } from '../atoms/Overline';
import { PendingValue } from '../atoms/PendingValue';
import { Breadcrumbs } from '../molecules/Breadcrumbs';
import { Disclosure } from '../molecules/Disclosure';
import { PageTitle } from '../molecules/PageTitle';
import { sectionTitleClassName } from '../molecules/SectionTitle';
import { CookieTable } from '../organisms/legal/CookieTable';
import { HolderDetails, HolderEmail } from '../organisms/legal/HolderDetails';
import { PhotoCredits } from '../organisms/legal/PhotoCredits';

/** Migas de un texto legal: Inicio / {texto} (su URL sale del enrutado, como el pie). */
export function legalCrumbs(home: string, label: string, doc: LegalDocKey): Crumb[] {
  const slug = { legalNotice: 'aviso-legal', privacy: 'privacidad', cookies: 'cookies' }[doc];
  return [
    { label: home, href: { kind: 'home' } },
    { label, href: { kind: 'path', path: [slug] } },
  ];
}

const paragraph = 'mt-0 mb-4 max-w-measure';

/**
 * Texto legal (boceto §11; usuario, 12-12-2026: índice 3 B, créditos 4 A y 5 A): migas, H1,
 * "Actualizado el [Fecha]", secciones H2. En escritorio, columna fija de 240 px a la izquierda con
 * "En esta página" y "Textos legales"; en el móvil, "En esta página" desplegable bajo el título. Los
 * párrafos sin redactar llevan "Relleno" y los datos que faltan, su hueco (`PendingValue`).
 */
export async function LegalTemplate({ doc }: { doc: LegalDocKey }) {
  const [t, tCommon] = await Promise.all([getTranslations('Legal'), getTranslations('Common')]);
  const title = t(`${doc}.title`);
  const sections = legalDocuments[doc].map((section) => ({
    ...section,
    title: t(`${doc}.sections.${section.id}`),
  }));
  const tocLinks = sections.map((section) => (
    <li key={section.id}>
      <a
        href={`#${section.id}`}
        data-track-id={trackId('legal-toc', section.id)}
        className={textLinkClassName({ className: 'inline-flex min-h-tag items-center py-1' })}
      >
        {section.title}
      </a>
    </li>
  ));

  const block = async (b: LegalBlock, key: number): Promise<ReactNode> => {
    switch (b.kind) {
      case 'placeholder':
        return (
          <p key={key} className={paragraph}>
            <ExampleTag kind="placeholder" />
            {t('placeholder')}
          </p>
        );
      case 'placeholderNote':
        return (
          <p key={key} className={paragraph}>
            <ExampleTag kind="placeholder" />
            {t(`${doc}.${b.message}`)}
          </p>
        );
      case 'text':
        return (
          <p key={key} className={paragraph}>
            {t(`${doc}.${b.message}`)}
          </p>
        );
      case 'holder':
        return <HolderDetails key={key} />;
      case 'contact':
        return (
          <p key={key} className={paragraph}>
            {t('contact')} <HolderEmail />.
          </p>
        );
      case 'serviceLink':
        return (
          <p key={key} className="m-0 max-w-measure">
            <Link
              href={{ pathname: '/[...path]', params: { path: [...servicePaths[b.target]] } }}
              data-track-id={trackId('legal-link', servicePaths[b.target].join('-'))}
              className={textLinkClassName({ standalone: true })}
            >
              {t(`${doc}.${b.message}`)}
            </Link>
          </p>
        );
      case 'cookieTable':
        return <CookieTable key={key} />;
      case 'cookieSettings':
        return (
          <p key={key} className="m-0">
            {/* Abre el panel "Configurar cookies" (lib/analytics/consent-script.ts, por delegación). */}
            <Button
              variant="secondary"
              data-cookie-settings=""
              aria-haspopup="dialog"
              data-track-id="legal-cookie-settings"
              icon={<Icon icon={Gear} />}
            >
              {t('cookies.settingsButton')}
            </Button>
          </p>
        );
      case 'credits':
        return <PhotoCredits key={key} />;
    }
  };

  const others = [
    ...(['legalNotice', 'privacy', 'cookies'] as const).map((key) => ({
      key,
      label: t(`docs.${key}`),
      href: legalRoutes[key],
      current: key === doc,
    })),
    ...(['affiliate', 'authenticity'] as const).map((key) => ({
      key,
      label: t(`docs.${key}`),
      href: { pathname: '/[...path]' as const, params: { path: [...servicePaths[key]] } },
      current: false,
    })),
  ];

  return (
    <>
      <div className="mx-auto max-w-page px-4 pt-4 lg:px-8">
        <Breadcrumbs items={legalCrumbs(tCommon('home'), t(`docs.${doc}`), doc)} lastIsCurrent />
      </div>
      <div className="mx-auto max-w-page px-4 pb-12 lg:flex lg:gap-12 lg:px-8 lg:pb-16">
        <aside
          aria-label={t('asideLabel')}
          className="hidden lg:sticky lg:top-6 lg:block lg:w-aside lg:shrink-0 lg:self-start lg:pt-4"
        >
          <nav aria-labelledby="legal-toc-title">
            <Overline id="legal-toc-title" className="mb-2">
              {t('tocTitle')}
            </Overline>
            <ul className="m-0 list-none p-0 text-sm">{tocLinks}</ul>
          </nav>
          <nav aria-labelledby="legal-others-title" className="mt-8">
            <Overline id="legal-others-title" className="mb-2">
              {t('othersTitle')}
            </Overline>
            <ul className="m-0 list-none p-0 text-sm">
              {others.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    aria-current={item.current ? 'page' : undefined}
                    data-track-id={trackId('legal-others', item.key)}
                    className={textLinkClassName({
                      className: cx(
                        'inline-flex min-h-tag items-center py-1',
                        item.current && 'font-semibold',
                      ),
                    })}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <article className="min-w-0 flex-1">
          <PageTitle size="compact" className="mt-2">
            {title}
          </PageTitle>
          <p className="mt-4 mb-0 text-xs text-text-meta">
            {t('updated')} {brand.legalUpdatedAt ?? <PendingValue label={t('pendingDate')} />}
          </p>
          <nav aria-label={t('tocTitle')} className="mt-6 lg:hidden">
            <Disclosure summary={t('tocTitle')} trackId={trackId('legal-toc', 'open')}>
              <ol className="m-0 pl-6">{tocLinks}</ol>
            </Disclosure>
          </nav>
          {await Promise.all(
            sections.map(async (section) => (
              <section key={section.id} aria-labelledby={section.id}>
                <h2 id={section.id} className={sectionTitleClassName}>
                  {section.title}
                </h2>
                {await Promise.all(section.blocks.map(block))}
              </section>
            )),
          )}
        </article>
      </div>
    </>
  );
}
