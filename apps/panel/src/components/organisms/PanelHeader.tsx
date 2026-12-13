import { brand } from '@repo/brand/brand';
import { buttonClassName } from '@repo/ui/button';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { signOut } from '@/lib/auth/actions';
import { NavLink } from '@/components/atoms/NavLink';
import type { TeamMember } from '@/lib/data/types';
import { Example } from '@/components/atoms/Example';

const items = [
  ['/', 'today'],
  ['/review', 'review'],
  ['/pages', 'pages'],
  ['/products', 'products'],
  ['/changes', 'changes'],
  ['/settings', 'settings'],
] as const;

/**
 * Cabecera del panel: blanca, con el nombre de la marca en texto + "Panel", el menú de 09b §4 (solo las
 * pantallas ya programadas; el resto en PENDIENTES §15) y la persona con su rol y "Salir". En el móvil
 * el menú es una fila que se desliza (como las subcategorías de la web, 08-ui 2 A).
 */
export function PanelHeader({ user, queueCount }: { user: TeamMember; queueCount: number }) {
  const t = useTranslations('Nav');
  const tc = useTranslations('Common');
  return (
    <header className="border-b border-divider">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 pt-2 lg:px-6">
        <Link
          href="/"
          className="inline-flex min-h-touch items-center gap-2 text-title-sm font-semibold tracking-logo text-current no-underline"
        >
          {brand.name}
          <span className="text-sm font-medium uppercase tracking-menu">{tc('panel')}</span>
        </Link>
        <div className="flex items-center gap-4 text-xs">
          <span>
            {user.isExample && <Example />}
            {t('signedInAs', { name: user.name, role: tc(`roles.${user.role}`) })}
          </span>
          <form action={signOut}>
            <button type="submit" className={buttonClassName({ variant: 'secondary', size: 'sm' })}>
              {t('signOut')}
            </button>
          </form>
        </div>
      </div>
      <nav aria-label={t('label')} className="mx-auto max-w-page px-4 lg:px-6">
        <ul className="m-0 flex list-none gap-6 overflow-x-auto p-0 scrollbar-hidden">
          {items.map(([href, key]) => (
            <li key={href}>
              <NavLink href={href}>
                {t(key)}
                {key === 'review' && queueCount > 0 && (
                  <span className="ml-1 tabular">({queueCount})</span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
