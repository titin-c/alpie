'use client';

import { cx } from '@repo/ui/cx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/**
 * Enlace del menú del panel (estilo del menú de la web: 14 px 500, MAYÚSCULAS, subrayado de 2 px en
 * la pantalla actual y al pasar el ratón). Única isla de cliente del menú: solo mira la ruta.
 */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const current =
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={cx(
        'inline-flex min-h-touch items-center whitespace-nowrap text-sm font-medium uppercase tracking-menu text-current hover:menu-underline',
        current ? 'menu-underline' : 'no-underline',
      )}
    >
      {children}
    </Link>
  );
}
