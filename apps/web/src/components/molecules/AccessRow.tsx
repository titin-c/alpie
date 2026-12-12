import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import type { Href } from '@repo/db/catalog-types';
import { Icon } from '@repo/ui/icon';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';

/**
 * Acceso en lista (boceto `accesos--lista`, 08-ui §4: también en una columna en escritorio): título
 * 600 en mayúsculas, descripción en metadato y flecha; toda la fila es el enlace, con línea de 1 px.
 * Guías y "Mira en" de la búsqueda.
 */
export function AccessRow({
  title,
  description,
  href,
  trackZone,
}: {
  title: ReactNode;
  description?: string;
  href: Href;
  trackZone: string;
}) {
  return (
    <Link
      href={toLinkHref(href)}
      data-track-id={trackId(trackZone, hrefTrackKey(href))}
      className="group/link flex min-h-touch items-center gap-4 border-b border-divider py-4 text-current no-underline"
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-md font-semibold uppercase tracking-title">{title}</span>
        {description && <span className="text-xs text-text-meta">{description}</span>}
      </span>
      <span className="inline-flex transition-transform motion-base group-hover/link:translate-x-1">
        <Icon icon={ArrowRight} />
      </span>
    </Link>
  );
}
