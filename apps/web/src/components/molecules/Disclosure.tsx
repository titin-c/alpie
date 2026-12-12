import { Plus } from '@phosphor-icons/react/dist/ssr/Plus';
import { cx } from '@repo/ui/cx';
import { Icon } from '@repo/ui/icon';
import type { ReactNode } from 'react';

type DisclosureProps = {
  summary: ReactNode;
  /** data-track-id del resumen (lo que abre y cierra). */
  trackId: string;
  children: ReactNode;
  className?: string;
};

/**
 * Desplegable (boceto .desplegable; 06 §7.4): <details> nativo con resumen de 44 px, 600, y el "+"
 * que gira al abrir. Para "En esta guía" y "Cómo saber en qué campo juega" (asistente). Sin JS: el
 * navegador lo abre y lo cierra, con teclado incluido. Sin directiva: sirve también en islas.
 */
export function Disclosure({ summary, trackId, children, className }: DisclosureProps) {
  return (
    <details className={cx('group max-w-measure border-y border-divider', className)}>
      <summary
        data-track-id={trackId}
        className="flex min-h-touch cursor-pointer list-none items-center justify-between gap-4 py-2 text-md font-semibold focus-inset"
      >
        {summary}
        <span className="transition-transform motion-fast group-open:rotate-45">
          <Icon icon={Plus} />
        </span>
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}
