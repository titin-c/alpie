'use client';

import * as Dialog from '@radix-ui/react-dialog';
import type { ReactNode, RefObject } from 'react';
import { X } from '@phosphor-icons/react/dist/ssr/X';
import { cx } from '../../cx';
import { Icon } from '../atoms/Icon';

type DrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Nombre accesible de la X (los textos los pone cada app: @repo/ui no lleva textos). */
  closeLabel: string;
  /** right: por defecto; left: Filtrar y "Cambiar respuestas"; full: menú a pantalla completa. */
  side?: 'right' | 'left' | 'full';
  children: ReactNode;
  /** Pie fuera de la zona que se desplaza (acciones). */
  footer?: ReactNode;
  /** Elemento del disparador (Radix devuelve el foco a él al cerrar). */
  trigger?: ReactNode;
  /** Sin `trigger` (drawer cargado bajo demanda): elemento al que vuelve el foco al cerrar. */
  returnFocusRef?: RefObject<HTMLElement | null>;
};

/**
 * Drawer (06-design-system.md §7.4, C-02): diálogo modal, título 20 px 600 en mayúsculas con foco
 * inicial, X de 44 px, cuerpo con scroll y 4 px libres, pie fuera del scroll. Recto, sin borde: lo
 * separa el velo. Escape, X y velo cierran; el foco vuelve al disparador; el resto queda inerte.
 */
export function Drawer({
  open,
  onOpenChange,
  title,
  closeLabel,
  side = 'right',
  children,
  footer,
  trigger,
  returnFocusRef,
}: DrawerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger ? <Dialog.Trigger asChild>{trigger}</Dialog.Trigger> : null}
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-(--z-overlay) bg-overlay" />
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            if (!returnFocusRef?.current) return;
            event.preventDefault();
            returnFocusRef.current.focus();
          }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            const content = event.currentTarget as HTMLElement | null;
            const target =
              content?.querySelector<HTMLElement>('[data-initial-focus]') ??
              content?.querySelector<HTMLElement>('[data-drawer-title]');
            target?.focus();
          }}
          className={cx(
            'fixed inset-y-0 z-(--z-dialog) flex flex-col bg-background text-text',
            side === 'full'
              ? 'inset-x-0 w-full'
              : cx(
                  // Ancho min(440 px, 100% − 48 px): en móvil queda una franja de velo que cierra.
                  'w-drawer',
                  side === 'left' ? 'left-0' : 'right-0',
                ),
          )}
        >
          <div className="flex items-center justify-between gap-4 px-4 py-2 lg:px-6">
            <Dialog.Title
              data-drawer-title
              tabIndex={-1}
              className="m-0 text-title-sm font-semibold uppercase tracking-title"
            >
              {title}
            </Dialog.Title>
            <Dialog.Close
              data-track-id="drawer-close"
              aria-label={closeLabel}
              title={closeLabel}
              className="inline-flex size-touch items-center justify-center text-text focus-inset hover:bg-surface-subtle"
            >
              <Icon icon={X} size="lg" />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-1">
            <div className="px-3 pb-6 lg:px-5">{children}</div>
          </div>
          {footer ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider px-4 py-3 lg:px-6">
              {footer}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
