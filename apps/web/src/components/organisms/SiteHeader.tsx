import { brand } from '@repo/brand/brand';
import type { NavLink } from '@repo/db/catalog-types';
import { getTranslations } from 'next-intl/server';
import { getPathname } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import type { AppLocale } from '@/i18n/routing';
import { Logo } from '../atoms/Logo';
import { SearchField } from '../atoms/SearchField';
import { HeaderActions } from './header/HeaderActions';
import { MainNav } from './header/MainNav';

type SiteHeaderProps = { locale: AppLocale; menu: NavLink[] };

/**
 * Cabecera (06 §7.4): blanca, sin líneas, no fija. Logo a la izquierda; buscador (visible en portada
 * y en escritorio; lupa en interiores en móvil) y botones de icono a la derecha; en escritorio, menú
 * en una segunda fila (14 px 500, mayúsculas, +0,02 em; la actual subrayada 2 px). En la portada va
 * transparente en blanco sobre la foto (variante over-photo, boceto aprobado).
 */
export async function SiteHeader({ locale, menu }: SiteHeaderProps) {
  const t = await getTranslations('SiteHeader');
  const searchAction = getPathname({ href: '/search', locale });
  const links = menu.map((item) => ({
    label: item.label,
    href: getPathname({ href: toLinkHref(item.href), locale }),
  }));
  return (
    <header className="relative bg-background text-text over-photo:absolute over-photo:inset-x-0 over-photo:top-0 over-photo:z-(--z-header) over-photo:bg-transparent over-photo:dark-context over-photo:photo-context">
      <div className="mx-auto max-w-page px-4 lg:px-8">
        <div className="flex items-center justify-between gap-4 py-3 lg:justify-start lg:gap-6 lg:py-4">
          <Logo />
          <SearchField
            id="search-desktop"
            action={searchAction}
            label={t('searchLabel', { brand: brand.name })}
            placeholder={t('searchPlaceholder')}
            className="hidden w-full max-w-search lg:block"
          />
          <HeaderActions
            locale={locale}
            links={links}
            searchAction={searchAction}
            labels={{
              search: t('search'),
              searchLabel: t('searchLabel', { brand: brand.name }),
              searchPlaceholder: t('searchPlaceholder'),
              menu: t('menu'),
              close: (await getTranslations('Common'))('close'),
              navDrawer: t('mainNavDrawer'),
            }}
          />
        </div>
        <SearchField
          id="search-mobile"
          action={searchAction}
          label={t('searchLabel', { brand: brand.name })}
          placeholder={t('searchPlaceholder')}
          className="hidden pb-3 over-photo:block lg:over-photo:hidden"
        />
        <MainNav label={t('mainNav')} links={links} />
      </div>
    </header>
  );
}
