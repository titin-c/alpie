import type { ReactNode } from 'react';
import { PageTitle } from './PageTitle';

type StatusMessageProps = {
  title: string;
  text: string;
  /** Acciones de recuperación (buscador, enlace a inicio, "Reintentar"). */
  children?: ReactNode;
};

/**
 * Estado de página completa (404 y error; 08-ui §7.3 `EstadoVacio`/`EstadoError`, sin pantalla
 * aprobada todavía: PENDIENTES §13). Provisional: título + texto + acciones, sin ilustración (v3.0).
 */
export function StatusMessage({ title, text, children }: StatusMessageProps) {
  return (
    <section className="mx-auto max-w-page px-4 py-12 lg:px-6 lg:py-16">
      <PageTitle>{title}</PageTitle>
      <p className="mt-4 max-w-measure text-md font-light">{text}</p>
      {children ? <div className="mt-6 flex max-w-search flex-col gap-4">{children}</div> : null}
    </section>
  );
}
