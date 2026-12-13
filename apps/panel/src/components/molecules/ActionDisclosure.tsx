import { buttonClassName } from '@repo/ui/button';
import type { ReactNode } from 'react';

/**
 * Acción que necesita algo más antes de enviarse (comentario, campos): <details> nativo con el aspecto
 * de botón secundario. Sin JavaScript; Intro o Espacio lo abren. `open` lo deja abierto al volver con
 * un error en sus campos.
 */
export function ActionDisclosure({
  label,
  open,
  children,
}: {
  label: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={open} className="group w-full">
      <summary
        className={buttonClassName({
          variant: 'secondary',
          size: 'md',
          className: 'cursor-pointer',
        })}
      >
        {label}
      </summary>
      <div className="mt-4 flex max-w-measure flex-col gap-2">{children}</div>
    </details>
  );
}
