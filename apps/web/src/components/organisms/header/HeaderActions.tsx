'use client';

import { useRef, useState, type ReactNode } from 'react';
import { IconButton } from '@repo/ui/icon-button';
import type { AppLocale } from '@/i18n/routing';
import { LazyDrawer, preloadDrawer } from '../LazyDrawer';
import { LevelMenu, type LevelMenuItem } from './LevelMenu';

type HeaderActionsProps = {
  locale: AppLocale;
  menu: LevelMenuItem[];
  /** Buscador del drawer (SearchBox variante fixed), pintado en el servidor por SiteHeader. */
  search: ReactNode;
  /** Iconos de lupa y menú, pintados en el servidor: así sus SVG no van en el JS de cada página. */
  icons: { search: ReactNode; menu: ReactNode };
  labels: {
    search: string;
    menu: string;
    close: string;
    navDrawer: string;
    backHint: string;
    opensLevel: string;
  };
};

/**
 * Botones de icono de la cabecera en móvil: lupa (Buscar, drawer por la derecha; no en la portada,
 * que ya muestra el buscador) y Menú (drawer a pantalla completa con índice de 20 px 500 en
 * mayúsculas y líneas de 1 px; 06 §7.4), con el menú por niveles (08-ui 1 A, LevelMenu).
 */
export function HeaderActions({ menu, search, icons, labels }: HeaderActionsProps) {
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
        {icons.search}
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
        {icons.menu}
      </IconButton>
      {/* 02 F6 y boceto §9 a: en el móvil, el buscador se abre a pantalla completa con la lista fija. */}
      <LazyDrawer
        open={open === 'search'}
        onOpenChange={(o) => !o && close()}
        title={labels.search}
        closeLabel={labels.close}
        side="full"
        returnFocusRef={searchButton}
      >
        {search}
      </LazyDrawer>
      <LazyDrawer
        open={open === 'menu'}
        onOpenChange={(o) => !o && close()}
        title={labels.menu}
        closeLabel={labels.close}
        side="full"
        returnFocusRef={menuButton}
      >
        <LevelMenu
          label={labels.navDrawer}
          backLabel={labels.menu}
          backHint={labels.backHint}
          opensLevel={labels.opensLevel}
          items={menu}
        />
      </LazyDrawer>
    </div>
  );
}
