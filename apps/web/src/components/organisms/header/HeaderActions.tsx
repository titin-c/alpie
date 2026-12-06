'use client';

import { useRef, useState } from 'react';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { List } from '@phosphor-icons/react/dist/ssr/List';
import { MagnifyingGlass } from '@phosphor-icons/react/dist/ssr/MagnifyingGlass';
import { Icon } from '@repo/ui/icon';
import { IconButton } from '@repo/ui/icon-button';
import type { AppLocale } from '@/i18n/routing';
import { trackId } from '@/lib/analytics/track-id';
import { SearchField } from '../../atoms/SearchField';
import { LazyDrawer, preloadDrawer } from '../LazyDrawer';

type HeaderActionsProps = {
  locale: AppLocale;
  links: { label: string; href: string }[];
  searchAction: string;
  labels: {
    search: string;
    searchLabel: string;
    searchPlaceholder: string;
    menu: string;
    close: string;
    navDrawer: string;
  };
};

/**
 * Botones de icono de la cabecera en móvil: lupa (Buscar, drawer por la derecha; no en la portada,
 * que ya muestra el buscador) y Menú (drawer a pantalla completa con índice de 20 px 500 en
 * mayúsculas y líneas de 1 px; 06 §7.4).
 */
export function HeaderActions({ links, searchAction, labels }: HeaderActionsProps) {
  const [open, setOpen] = useState<'search' | 'menu' | null>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(null);
  return (
    <div className="flex items-center lg:hidden">
      <IconButton
        ref={searchButton}
        label={labels.search}
        aria-haspopup="dialog"
        aria-expanded={open === 'search'}
        onPointerEnter={preloadDrawer}
        onFocus={preloadDrawer}
        onClick={() => setOpen('search')}
        data-track-id="header-search-open"
        className="text-current over-photo:hidden"
      >
        <Icon icon={MagnifyingGlass} size="lg" />
      </IconButton>
      <IconButton
        ref={menuButton}
        label={labels.menu}
        aria-haspopup="dialog"
        aria-expanded={open === 'menu'}
        onPointerEnter={preloadDrawer}
        onFocus={preloadDrawer}
        onClick={() => setOpen('menu')}
        data-track-id="header-menu-open"
        className="text-current"
      >
        <Icon icon={List} size="lg" />
      </IconButton>
      <LazyDrawer
        open={open === 'search'}
        onOpenChange={(o) => !o && close()}
        title={labels.search}
        closeLabel={labels.close}
        returnFocusRef={searchButton}
      >
        <SearchField
          id="search-drawer"
          action={searchAction}
          label={labels.searchLabel}
          placeholder={labels.searchPlaceholder}
          autoFocus
        />
      </LazyDrawer>
      <LazyDrawer
        open={open === 'menu'}
        onOpenChange={(o) => !o && close()}
        title={labels.menu}
        closeLabel={labels.close}
        side="full"
        returnFocusRef={menuButton}
      >
        <nav aria-label={labels.navDrawer}>
          <ul className="m-0 list-none border-t border-divider p-0">
            {links.map((link) => (
              <li key={link.href + link.label} className="border-b border-divider">
                <a
                  href={link.href}
                  data-track-id={trackId('menu-drawer', link.href)}
                  className="flex min-h-control items-center justify-between py-3 text-title-sm font-medium uppercase tracking-title text-text no-underline"
                >
                  {link.label}
                  <Icon icon={ArrowRight} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </LazyDrawer>
    </div>
  );
}
