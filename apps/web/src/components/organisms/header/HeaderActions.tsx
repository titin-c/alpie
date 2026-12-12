'use client';

import { useRef, useState } from 'react';
import { List } from '@phosphor-icons/react/dist/ssr/List';
import { MagnifyingGlass } from '@phosphor-icons/react/dist/ssr/MagnifyingGlass';
import { Icon } from '@repo/ui/icon';
import { IconButton } from '@repo/ui/icon-button';
import type { AppLocale } from '@/i18n/routing';
import { SearchField } from '../../atoms/SearchField';
import { LazyDrawer, preloadDrawer } from '../LazyDrawer';
import { LevelMenu, type LevelMenuItem } from './LevelMenu';

type HeaderActionsProps = {
  locale: AppLocale;
  menu: LevelMenuItem[];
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
 * mayúsculas y líneas de 1 px; 06 §7.4), con el menú por niveles (08-ui 1 A, LevelMenu).
 */
export function HeaderActions({ menu, searchAction, labels }: HeaderActionsProps) {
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
        <LevelMenu label={labels.navDrawer} backLabel={labels.menu} items={menu} />
      </LazyDrawer>
    </div>
  );
}
