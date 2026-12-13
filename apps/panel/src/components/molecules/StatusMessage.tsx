import { WarningCircle } from '@phosphor-icons/react/dist/ssr/WarningCircle';
import { Icon } from '@repo/ui/icon';
import { InlineAlert } from '@repo/ui/inline-alert';
import type { ReactNode } from 'react';

/**
 * Resultado de una acción (aprobado, guardado, deshecho…) en una región de estado: se anuncia sin
 * mover el foco. Los errores usan role="alert" y el rojo de error (06: rojo solo para errores).
 */
export function StatusMessage({
  tone = 'ok',
  children,
  action,
}: {
  tone?: 'ok' | 'error';
  children: ReactNode;
  action?: ReactNode;
}) {
  if (tone === 'error') {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center gap-3 border-l-3 border-error py-1 pl-3"
      >
        <Icon icon={WarningCircle} className="text-error" />
        <p className="m-0 text-sm font-medium text-error">{children}</p>
        {action}
      </div>
    );
  }
  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-3 border-l-3 border-text py-1 pl-3"
    >
      <p className="m-0 text-sm font-medium">{children}</p>
      {action}
    </div>
  );
}

/** Aviso largo (opción C): línea naranja a la izquierda, icono naranja y texto negro. */
export function AlertLine({ children }: { children: ReactNode }) {
  return (
    <InlineAlert tone="alert" icon={<Icon icon={WarningCircle} />} className="text-sm">
      {children}
    </InlineAlert>
  );
}
