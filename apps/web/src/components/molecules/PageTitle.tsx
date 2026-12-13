import type { ReactNode } from 'react';
import { cx } from '@repo/ui/cx';

type PageTitleProps = {
  children: ReactNode;
  /** compact: 20/32 px en páginas con productos en la primera vista; page: 28/56 px (06 §3.3). */
  size?: 'page' | 'compact';
  id?: string;
  /** -1: recibe el foco por código (comparador: al quedar un producto). */
  tabIndex?: number;
  className?: string;
};

/**
 * Título de página (06 §3.4 y §7.3): el H1 de SEO es el único título en las páginas interiores,
 * en mayúsculas 600 (por CSS), −0,02 em.
 */
export function PageTitle({ children, size = 'page', id, tabIndex, className }: PageTitleProps) {
  return (
    <h1
      id={id}
      tabIndex={tabIndex}
      className={cx(
        tabIndex !== undefined && 'focus:outline-none focus-visible:focus-control',
        // min-w-0 y corte de palabras largas: con el texto al 200 % (o en otros idiomas) el título no
        // empuja Guardar y Compartir fuera de la pantalla (14-accessibility A2, 1.4.4; 07 m6).
        'm-0 min-w-0 font-semibold uppercase tracking-display wrap-anywhere hyphens-auto',
        size === 'page'
          ? 'text-page-title lg:text-page-title-lg'
          : 'text-page-title lg:text-title-lg',
        className,
      )}
    >
      {children}
    </h1>
  );
}
