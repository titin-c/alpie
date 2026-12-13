'use client';

import type { ComponentPropsWithoutRef } from 'react';
import { cx } from '@repo/ui/cx';

/**
 * Fila deslizable de botones o enlaces en el móvil (tramos de precio, subcategorías). Al llegar con el
 * teclado, desplaza la fila para que el elemento enfocado se vea entero (14-accessibility M1; usuario,
 * 13-12-2026, 3 A): Chromium solo lo mete a medias. No cambia el aspecto.
 */
export function ScrollRow({ className, ...props }: ComponentPropsWithoutRef<'ul'>) {
  return (
    <ul
      {...props}
      className={cx('relative scroll-px-4', className)}
      onFocus={(event) => {
        if (event.target !== event.currentTarget) {
          event.target.scrollIntoView({ inline: 'nearest', block: 'nearest' });
        }
      }}
    />
  );
}
