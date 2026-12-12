import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import type { PhotoKey } from '@repo/db/catalog-types';
import { cx } from '@repo/ui/cx';
import { Icon } from '@repo/ui/icon';
import { Photo, PlannedPhoto } from '../atoms/Photo';

type CategoryPhotoProps = {
  title: string;
  /** "Ver todas las botas" → hub (URL pública ya calculada); sin él, solo el nombre. */
  all: { label: string; href: string } | null;
  photo: PhotoKey | null;
  photoDescription: string;
  trackId: string;
  className?: string;
};

/**
 * FotoCategoria (08-ui, "Navegación y listado", §4; megamenú 1 A): foto de banco con velo, nombre de
 * la categoría y "Ver todas…" en blanco. Sin foto de banco, el hueco gris "Foto prevista: …" con el
 * texto en negro arriba. Créditos fuera de la foto (anexo de los textos legales, credits.json).
 */
export function CategoryPhoto({
  title,
  all,
  photo,
  photoDescription,
  trackId,
  className,
}: CategoryPhotoProps) {
  return (
    <div
      className={cx(
        'relative flex aspect-photo flex-col overflow-hidden p-4',
        photo ? 'justify-end dark-context photo-context' : 'justify-start',
        className,
      )}
    >
      {photo ? (
        <Photo photo={photo} scrim sizes="(min-width: 64rem) 320px, 100vw" />
      ) : (
        <PlannedPhoto description={photoDescription} fill />
      )}
      <p className="relative m-0 text-md font-semibold uppercase tracking-title">{title}</p>
      {all && (
        <a
          href={all.href}
          data-track-id={trackId}
          className="group/link relative inline-flex min-h-touch items-center gap-2 text-sm text-current link-underline"
        >
          {all.label}
          <span className="inline-flex transition-transform motion-base group-hover/link:translate-x-1">
            <Icon icon={ArrowRight} />
          </span>
        </a>
      )}
    </div>
  );
}
