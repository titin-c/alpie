import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import type { CollectionLinkData } from '@repo/db/catalog-types';
import { Icon } from '@repo/ui/icon';
import { Link } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import { hrefTrackKey, trackId } from '@/lib/analytics/track-id';
import { PlannedPhoto } from '../atoms/Photo';

type CollectionLinkProps = {
  item: CollectionLinkData;
  /** Dentro de un bloque negro o con foto: solo texto y flecha, sin imagen (06 §7.3). */
  onDark?: boolean;
  /** Zona para el identificador de analítica ("product-types", "ideas"…). */
  trackZone?: string;
};

/**
 * Colección (06 §7.3): índice tipográfico, no tarjeta. Foto 4:3 (o foto prevista), título 16 px 600
 * en mayúsculas, descripción en metadato y flecha de 20 px que avanza 4 px. Todo es el enlace.
 */
export function CollectionLink({
  item,
  onDark = false,
  trackZone = 'collection',
}: CollectionLinkProps) {
  return (
    <Link
      href={toLinkHref(item.href)}
      data-track-id={trackId(trackZone, hrefTrackKey(item.href))}
      className="group/link flex h-full flex-col gap-2 text-current no-underline"
    >
      {!onDark && item.photoDescription && (
        <PlannedPhoto description={item.photoDescription} className="aspect-photo w-full" />
      )}
      <span className="text-md font-semibold uppercase tracking-title">{item.title}</span>
      <span className="text-xs text-text-meta">{item.description}</span>
      <span className="mt-auto inline-flex pt-1 transition-transform motion-base group-hover/link:translate-x-1">
        <Icon icon={ArrowRight} />
      </span>
    </Link>
  );
}
