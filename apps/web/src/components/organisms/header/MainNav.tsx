'use client';

import { trackId } from '@/lib/analytics/track-id';
import { usePathname } from 'next/navigation';
import { cx } from '@repo/ui/cx';
import { routing } from '@/i18n/routing';

type MainNavProps = { label: string; links: { label: string; href: string }[] };

/**
 * Menú de escritorio (06 §7.4): navegación de enlaces (no role="menu"), 14 px 500 en mayúsculas,
 * objetivos de 44 px; el de la sección actual, con aria-current y subrayado de 2 px.
 */
export function MainNav({ label, links }: MainNavProps) {
  // usePathname da la ruta interna tras la reescritura de next-intl ("/es/botas-de-futbol/ninos"):
  // se quita el idioma por defecto y se añade la barra final para compararla con los enlaces.
  const raw = usePathname();
  const pathname =
    `${raw.replace(new RegExp(`^/${routing.defaultLocale}(?=/|$)`), '') || '/'}/`.replace(
      /\/+$/,
      '/',
    );
  return (
    <nav aria-label={label} className="hidden lg:block">
      <ul className="m-0 flex list-none flex-wrap gap-x-5 p-0 pb-2">
        {links.map((link) => {
          const exact = pathname === link.href;
          const current = exact || (link.href !== '/' && pathname.startsWith(link.href));
          return (
            <li key={link.href + link.label}>
              <a
                href={link.href}
                data-track-id={trackId('main-nav', link.href)}
                aria-current={exact ? 'page' : current ? 'true' : undefined}
                className={cx(
                  'inline-flex min-h-touch items-center text-sm font-medium uppercase tracking-menu text-current no-underline hover:menu-underline',
                  current && 'menu-underline',
                )}
              >
                {link.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
