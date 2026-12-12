import { cx } from '@repo/ui/cx';
import { trackId } from '@/lib/analytics/track-id';
import { CurrentLink } from '../atoms/CurrentLink';
import { Overline } from '../atoms/Overline';

export type LinkGroupData = { label: string; links: { label: string; href: string }[] };

type LinkGroupProps = {
  /** Id del rótulo (la lista se nombra con él). */
  id: string;
  group: LinkGroupData;
  /** large: menú del móvil (16 px, 44 px de alto); default: megamenú y columna del listado (14 px, 32 px). */
  size?: 'default' | 'large';
  trackZone: string;
  className?: string;
};

/**
 * GrupoEnlaces (08-ui, "Navegación y listado", §4): rótulo de 12 px 600 en mayúsculas y lista de
 * enlaces 300 nombrada por él (`aria-labelledby`); la página actual, 600 y subrayada, con
 * aria-current. Se repite en el megamenú, el menú del móvil y la columna de subcategorías.
 */
export function LinkGroup({ id, group, size = 'default', trackZone, className }: LinkGroupProps) {
  return (
    <div className={className}>
      <Overline id={id} className="mb-1">
        {group.label}
      </Overline>
      <ul aria-labelledby={id} className="m-0 list-none p-0">
        {group.links.map((link) => (
          <li key={link.href + link.label}>
            <CurrentLink
              href={link.href}
              trackId={trackId(trackZone, link.href)}
              className={cx(
                'inline-flex items-center text-current',
                size === 'large' ? 'min-h-touch text-md' : 'min-h-button-sm text-sm',
              )}
              idleClassName="font-light no-underline hover:underline"
              currentClassName="font-semibold link-underline"
            >
              {link.label}
            </CurrentLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
