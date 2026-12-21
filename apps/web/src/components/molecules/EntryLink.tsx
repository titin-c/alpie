import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { Gift } from '@phosphor-icons/react/dist/ssr/Gift';
import { User } from '@phosphor-icons/react/dist/ssr/User';
import { Users } from '@phosphor-icons/react/dist/ssr/Users';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import type { CollectionLinkData, Href } from '@repo/db/catalog-types';
import { Icon } from '@repo/ui/icon';
import { Link } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';

/*
 * Acceso de portada (06 §7.3 Acceso): fila con foto de 56 px, título en mayúsculas 16 px 600 (20 px
 * en escritorio), descripción en metadato y flecha. En escritorio, foto 16:9 arriba. Toda la fila es
 * el enlace.
 * Ronda 13 (18-qa M4): sin foto real todavía, el acceso va sin hueco de foto (el cuadro gris de "Foto
 * prevista" parecía roto). `photoDescription` se queda en los datos para cuando el equipo elija las
 * fotos; opciones en 11-dev, ronda 13.
 * Ronda 14 (usuario, 21-12-2026, 18-qa M4 B): mientras no hay fotos, un icono Phosphor Light por acceso
 * (genérico, sin ilustraciones ni marcas), decorativo: el título ya dice adónde lleva. A la izquierda en
 * el móvil (donde iría la foto de 56 px) y arriba en escritorio (donde iría la foto 16:9).
 */
const ENTRY_ICONS: Record<string, PhosphorIcon> = {
  'para-ninos-y-ninas': Users,
  'para-regalar': Gift,
  'para-mi': User,
};

/** Icono del acceso por su página (la ruta en la base); otra página, sin icono. */
export function entryIcon(href: Href): PhosphorIcon | null {
  return href.kind === 'path' && href.path.length === 1
    ? (ENTRY_ICONS[href.path[0]!] ?? null)
    : null;
}

/** Acceso de portada (ver arriba). */
export function EntryLink({ item }: { item: CollectionLinkData }) {
  const icon = entryIcon(item.href);
  return (
    <Link
      href={toLinkHref(item.href)}
      data-track-id={trackId('entry-link', hrefTrackKey(item.href))}
      className="group/link flex items-center gap-4 py-4 text-current no-underline lg:flex-col lg:items-stretch lg:gap-3 lg:p-6"
    >
      {icon && <Icon icon={icon} size="lg" />}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-md font-semibold uppercase tracking-title lg:text-title-sm">
          {item.title}
        </span>
        <span className="text-xs text-text-meta">{item.description}</span>
      </span>
      <span className="inline-flex transition-transform motion-base group-hover/link:translate-x-1">
        <Icon icon={ArrowRight} />
      </span>
    </Link>
  );
}
