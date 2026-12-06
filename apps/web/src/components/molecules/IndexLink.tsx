import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import type { NavLink } from '@repo/db/catalog-types';
import { Icon } from '@repo/ui/icon';
import { toLinkHref } from '@/i18n/href';
import { Link } from '@/i18n/navigation';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';

/**
 * Enlace de índice tipográfico ("También está en", 08-ui §7.3 Accesos en fila): título en
 * mayúsculas 600 y flecha; en móvil, fila con línea; en escritorio, columna. Todo es el enlace.
 */
export function IndexLink({ link, trackZone }: { link: NavLink; trackZone: string }) {
  return (
    <Link
      href={toLinkHref(link.href)}
      data-track-id={trackId(trackZone, hrefTrackKey(link.href))}
      className="group/link flex h-full items-center justify-between gap-4 border-b border-divider py-4 text-current no-underline lg:flex-col lg:items-start lg:justify-start lg:border-b-0 lg:border-l lg:px-6"
    >
      <span className="text-md font-semibold uppercase tracking-title lg:text-title-sm">
        {link.label}
      </span>
      <span className="inline-flex transition-transform motion-base group-hover/link:translate-x-1">
        <Icon icon={ArrowRight} />
      </span>
    </Link>
  );
}
