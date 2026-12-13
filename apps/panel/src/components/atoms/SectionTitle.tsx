import type { ReactNode } from 'react';

/** Título de sección (h2) del panel: MAYÚSCULAS 600, como los títulos de sección de la web. */
export function SectionTitle({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="m-0 text-section-title font-semibold uppercase tracking-title">
      {children}
    </h2>
  );
}
