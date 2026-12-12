'use client';

import { CaretDown } from '@phosphor-icons/react/dist/ssr/CaretDown';
import { cx } from '@repo/ui/cx';
import { Icon } from '@repo/ui/icon';
import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react';
import { currentState, useCurrentPath } from '@/hooks/use-current-path';
import { trackId } from '@/lib/analytics/track-id';

export type MegaMenuItem = {
  key: string;
  label: string;
  /** URL pública de la sección (para marcar la actual); sin panel, el destino del enlace. */
  href: string;
  /** Panel pintado en el servidor (MegaPanel): sus enlaces van en el HTML aunque esté cerrado. */
  panel: ReactNode | null;
};

const itemClassName =
  'inline-flex min-h-touch items-center gap-1 text-sm font-medium uppercase tracking-menu text-current hover:menu-underline';

/**
 * Megamenú de escritorio (08-ui, "Navegación y listado", 1 A). Navegación con botones que despliegan
 * (patrón disclosure de la skill aria-patterns; nada de role="menu"): cada botón lleva aria-expanded
 * y aria-controls; Intro o Espacio lo abre y lo cierra; Tab recorre los enlaces del panel; Escape
 * lo cierra y devuelve el foco a su botón; salir del panel con Tab o pulsar fuera lo cierra. Solo un
 * panel abierto. El panel es blanco (contexto claro) aunque la cabecera vaya sobre la foto.
 */
export function MegaMenu({ label, items }: { label: string; items: MegaMenuItem[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const nav = useRef<HTMLElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const pathname = useCurrentPath();

  // Pulsar fuera del menú lo cierra.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const closeOnFocusOut = (key: string) => (event: FocusEvent<HTMLLIElement>) => {
    if (open === key && !event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setOpen(null);
    }
  };

  return (
    <nav
      ref={nav}
      aria-label={label}
      className="hidden lg:block"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.preventDefault();
        buttons.current.get(open)?.focus();
        setOpen(null);
      }}
    >
      <ul className="m-0 flex list-none flex-wrap gap-x-5 p-0 pb-2">
        {items.map((item) => {
          const current = currentState(pathname, item.href);
          if (!item.panel) {
            return (
              <li key={item.key}>
                <a
                  href={item.href}
                  data-track-id={trackId('main-nav', item.href)}
                  aria-current={current}
                  className={cx(itemClassName, current ? 'menu-underline' : 'no-underline')}
                >
                  {item.label}
                </a>
              </li>
            );
          }
          const isOpen = open === item.key;
          const panelId = `mega-panel-${item.key}`;
          return (
            <li key={item.key} onBlur={closeOnFocusOut(item.key)}>
              <button
                ref={(element) => {
                  if (element) buttons.current.set(item.key, element);
                  else buttons.current.delete(item.key);
                }}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : item.key)}
                data-track-id={trackId('main-nav-open', item.key)}
                className={cx(itemClassName, (current || isOpen) && 'menu-underline')}
              >
                {item.label}
                <Icon
                  icon={CaretDown}
                  size="sm"
                  className={cx('transition-transform motion-fast', isOpen && 'rotate-180')}
                />
              </button>
              <div
                id={panelId}
                hidden={!isOpen}
                className="absolute inset-x-0 top-full z-(--z-dropdown) border-y border-divider bg-background text-text light-context"
              >
                <div className="mx-auto max-w-page px-8 py-8">{item.panel}</div>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
