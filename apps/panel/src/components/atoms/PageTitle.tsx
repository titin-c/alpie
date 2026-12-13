import type { ReactNode } from 'react';

/** Título de pantalla del panel: el estilo de título de página del design system (MAYÚSCULAS, 600). */
export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 id="page-title" className="m-0 text-page-title font-semibold uppercase tracking-display">
      {children}
    </h1>
  );
}
