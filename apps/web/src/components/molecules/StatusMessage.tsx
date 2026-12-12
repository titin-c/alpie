import type { ReactNode } from 'react';
import { PageTitle } from './PageTitle';

type StatusMessageProps = {
  title: string;
  text: string;
  /** Acciones de recuperación (buscador, enlace a inicio, "Reintentar"). */
  children?: ReactNode;
  /** Bloque a todo el ancho de la página bajo las acciones (404: los accesos de la portada, 6 A). */
  after?: ReactNode;
};

/**
 * Estado de página completa (404 y error; 08-ui §7.3 `EstadoVacio`/`EstadoError`, sin pantalla
 * aprobada en el boceto §12, ronda 7): título + texto + acciones, sin ilustración (v3.0).
 */
export function StatusMessage({ title, text, children, after }: StatusMessageProps) {
  return (
    <section className="mx-auto max-w-page px-4 py-12 lg:px-6 lg:py-16">
      <PageTitle>{title}</PageTitle>
      <p className="mt-4 max-w-measure text-md font-light">{text}</p>
      {children ? <div className="mt-6 flex max-w-search flex-col gap-4">{children}</div> : null}
      {after ? <div className="mt-8">{after}</div> : null}
    </section>
  );
}
