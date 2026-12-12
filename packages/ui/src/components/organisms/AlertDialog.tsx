'use client';

import * as Dialog from '@radix-ui/react-dialog';
import type { ReactNode, RefObject } from 'react';
import { Button } from '../atoms/Button';

type AlertDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  onConfirm: () => void;
  /** Elemento al que vuelve el foco al cerrar (diálogo cargado bajo demanda, sin disparador). */
  returnFocusRef?: RefObject<HTMLElement | null>;
  /** data-track-id de los dos botones (`{zona}:cancel` y `{zona}:confirm`). */
  trackZone: string;
};

/**
 * Aviso en modal negro (06 §7.4 "Aviso"; boceto `.aviso`, p. ej. "¿Empezar de nuevo?"): diálogo de
 * alerta (`role="alertdialog"`) centrado, de 480 px como mucho, negro con texto blanco; título y
 * descripción con nombre accesible; "Cancelar" (foco inicial: la opción que no borra) y la acción,
 * iguales en un segmentado. Escape y el velo cancelan; el foco vuelve al botón que lo abrió.
 */
export function AlertDialog({
  open,
  onOpenChange,
  title,
  description,
  cancelLabel,
  confirmLabel,
  onConfirm,
  returnFocusRef,
  trackZone,
}: AlertDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-(--z-overlay) bg-overlay" />
        <Dialog.Content
          role="alertdialog"
          onCloseAutoFocus={(event) => {
            if (!returnFocusRef?.current) return;
            event.preventDefault();
            returnFocusRef.current.focus();
          }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement | null)
              ?.querySelector<HTMLElement>('[data-initial-focus]')
              ?.focus();
          }}
          className="fixed top-1/2 left-1/2 z-(--z-dialog) w-full max-w-dialog -translate-1/2 px-4"
        >
          <div className="border border-text-on-dark bg-surface-dark p-6 dark-context">
            <Dialog.Title className="m-0 mb-3 text-title-md font-semibold uppercase tracking-title">
              {title}
            </Dialog.Title>
            <Dialog.Description className="m-0">{description}</Dialog.Description>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Dialog.Close asChild>
                <Button
                  variant="secondary"
                  data-initial-focus=""
                  data-track-id={`${trackZone}:cancel`}
                >
                  {cancelLabel}
                </Button>
              </Dialog.Close>
              <Button
                variant="primary"
                data-track-id={`${trackZone}:confirm`}
                onClick={() => {
                  onConfirm();
                  onOpenChange(false);
                }}
              >
                {confirmLabel}
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
