import { Heart } from '@phosphor-icons/react/dist/ssr/Heart';
import { List } from '@phosphor-icons/react/dist/ssr/List';
import { MagnifyingGlass } from '@phosphor-icons/react/dist/ssr/MagnifyingGlass';
import { brand } from '@repo/brand/brand';
import { Icon } from '@repo/ui/icon';
import { iconButtonClassName } from '@repo/ui/icon-button';
import type { Href, NavMenuItem } from '@repo/db/catalog-types';
import { getTranslations } from 'next-intl/server';
import { Link, getPathname } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import type { AppLocale } from '@/i18n/routing';
import { slugifyTarget } from '@/lib/analytics/track-id';
import { Logo } from '../atoms/Logo';
import { SearchField } from '../atoms/SearchField';
import { getSearchSettings } from '@/lib/data/get-search';
import { SearchBox } from './search/SearchBox';
import { HeaderActions } from './header/HeaderActions';
import { MegaMenu } from './header/MegaMenu';
import { MegaPanel, type ResolvedPanel } from './header/MegaPanel';

type SiteHeaderProps = { locale: AppLocale; menu: NavMenuItem[] };

/**
 * Cabecera (06 §7.4): blanca, sin líneas, no fija. Logo a la izquierda y buscador al otro extremo de
 * la misma fila, igual en todas las páginas (usuario, 12-12-2026, 08-ui 4 A; en el móvil, lupa en
 * interiores y campo bajo el logo en la portada); en escritorio, megamenú en una segunda fila
 * (14 px 500, mayúsculas, +0,02 em; la sección actual subrayada 2 px; 08-ui 1 A). En el móvil, menú
 * por niveles en el drawer. En la portada va transparente en blanco sobre la foto (over-photo).
 */
export async function SiteHeader({ locale, menu }: SiteHeaderProps) {
  const [t, settings] = await Promise.all([
    getTranslations('SiteHeader'),
    getSearchSettings(locale),
  ]);
  const searchAction = getPathname({ href: '/search', locale });
  const url = (href: Href) => getPathname({ href: toLinkHref(href), locale });
  // Buscador con sugerencias (ronda 7, boceto §9 a): lo mismo en escritorio y en el drawer del móvil.
  const search = {
    action: searchAction,
    apiUrl: `/api/search/${locale}/`,
    label: t('searchLabel', { brand: brand.name }),
    placeholder: t('searchPlaceholder'),
    popular: settings.popular,
    popularIsExample: settings.isExample,
    shortcuts: settings.shortcuts.map((s) => ({ label: s.label, url: url(s.href) })),
  };
  const items = menu.map((item) => {
    const key = slugifyTarget(item.label);
    const panel: ResolvedPanel | null = item.panel && {
      ...item.panel,
      all: item.panel.all && { label: item.panel.all.label, href: url(item.panel.all.href) },
      groups: item.panel.groups.map((group) => ({
        label: group.label,
        links: group.links.map((link) => ({ label: link.label, href: url(link.href) })),
      })),
    };
    return { key, label: item.label, href: url(item.href), panel };
  });
  return (
    <header className="relative bg-background text-text over-photo:absolute over-photo:inset-x-0 over-photo:top-0 over-photo:z-(--z-header) over-photo:bg-transparent over-photo:dark-context over-photo:photo-context">
      <div className="mx-auto max-w-page px-4 lg:px-8">
        <div className="flex items-center justify-between gap-4 py-3 lg:gap-6 lg:py-4">
          <Logo />
          {/* Mi lista (ronda 13, 18-qa P3 A): corazón, el mismo icono que Guardar, con nombre accesible.
              Va antes del buscador: el buscador sigue en el otro extremo del logo (08-ui 4 A). */}
          <div className="flex min-w-0 flex-1 items-center justify-end lg:gap-4">
            <Link
              href="/my-list"
              aria-label={t('myList')}
              className={iconButtonClassName('plain', 'text-current')}
              data-track-id="header-my-list"
            >
              <Icon icon={Heart} size="lg" />
            </Link>
            <SearchBox
              {...search}
              id="search-desktop"
              variant="dropdown"
              className="hidden w-full max-w-search lg:block"
            />
            <HeaderActions
              locale={locale}
              menu={items.map(({ key, label, href, panel }) => ({
                key,
                label,
                href,
                level: panel && (
                  <MegaPanel idPrefix={`level-${key}`} panel={panel} layout="mobile" />
                ),
              }))}
              search={<SearchBox {...search} id="search-drawer" variant="fixed" autoFocus />}
              icons={{
                search: <Icon icon={MagnifyingGlass} size="lg" />,
                menu: <Icon icon={List} size="lg" />,
              }}
              labels={{
                search: t('search'),
                menu: t('menu'),
                close: (await getTranslations('Common'))('close'),
                navDrawer: t('mainNavDrawer'),
                backHint: t('menuBackHint'),
                opensLevel: t('menuOpensLevel'),
              }}
            />
          </div>
        </div>
        <SearchField
          id="search-mobile"
          action={searchAction}
          label={t('searchLabel', { brand: brand.name })}
          placeholder={t('searchPlaceholder')}
          className="hidden pb-3 over-photo:block lg:over-photo:hidden"
        />
        <MegaMenu
          label={t('mainNav')}
          items={items.map(({ key, label, href, panel }) => ({
            key,
            label,
            href,
            panel: panel && <MegaPanel idPrefix={`mega-${key}`} panel={panel} layout="desktop" />,
          }))}
        />
      </div>
    </header>
  );
}
