'use client';

import type { ReactNode } from 'react';
import { cx } from '@repo/ui/cx';
import { useCurrentPath } from '@/hooks/use-current-path';

type CurrentLinkProps = {
  href: string;
  trackId: string;
  className?: string;
  /** Clases de los demás enlaces (las que la página actual sustituye). */
  idleClassName?: string;
  /** Clases solo de la página actual (600 y subrayado: no solo color, 08-ui "Navegación"). */
  currentClassName?: string;
  children: ReactNode;
};

/**
 * Enlace de navegación que se marca con aria-current="page" si es la página actual. Lo usan el
 * megamenú, el menú del móvil y las subcategorías del listado (la cabecera no sabe en qué página
 * está: va en el layout, compartido).
 */
export function CurrentLink({
  href,
  trackId,
  className,
  idleClassName,
  currentClassName,
  children,
}: CurrentLinkProps) {
  const current = useCurrentPath() === href;
  return (
    <a
      href={href}
      data-track-id={trackId}
      aria-current={current ? 'page' : undefined}
      className={cx(className, current ? currentClassName : idleClassName)}
    >
      {children}
    </a>
  );
}
