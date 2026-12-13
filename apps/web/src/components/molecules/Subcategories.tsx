import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import type { Href, SubcategoryNav } from '@repo/db/catalog-types';
import { chipClassName } from '@repo/ui/chip';
import { Icon } from '@repo/ui/icon';
import { getPathname } from '@/i18n/navigation';
import { toLinkHref } from '@/i18n/href';
import type { AppLocale } from '@/i18n/routing';
import { trackId } from '@/lib/analytics/track-id';
import { CurrentLink } from '../atoms/CurrentLink';
import { LinkGroup } from './LinkGroup';
import { ScrollRow } from '../atoms/ScrollRow';

type SubcategoriesProps = {
  data: SubcategoryNav;
  locale: AppLocale;
  /** column: columna de 240 px a la izquierda (escritorio); row: fila de enlaces bajo el H1 (móvil). */
  variant: 'column' | 'row';
};

/**
 * Subcategorias (08-ui, "Navegación y listado", 2 A): enlaces a las páginas hermanas del listado
 * (ir a otra página), separados de Filtrar (filtrar esta). En escritorio, columna con "Todas…" y los
 * grupos; en el móvil, fila desplazable con "Todas" y los primeros grupos, en chips de 13 px 400,
 * más pequeños que Filtrar (escala de importancia, §18.8). La página actual, con aria-current y en
 * negro relleno (no solo color).
 */
export function Subcategories({ data, locale, variant }: SubcategoriesProps) {
  const url = (href: Href) => getPathname({ href: toLinkHref(href), locale });
  if (variant === 'row') {
    // Sin repetir un enlace idéntico (mismo texto y destino): con las etiquetas largas de 15-seo §6,
    // "Material de entrenamiento" es a la vez "Todas" y el primer enlace de su grupo.
    const links = [
      { label: data.all.shortLabel, href: url(data.all.href) },
      ...data.groups
        .slice(0, data.rowGroupCount)
        .flatMap((group) =>
          group.links.map((link) => ({ label: link.label, href: url(link.href) })),
        ),
    ].filter(
      (link, i, all) =>
        all.findIndex((other) => other.href === link.href && other.label === link.label) === i,
    );
    return (
      <nav aria-label={data.rowLabel} className="lg:hidden">
        <ScrollRow className="-mx-4 m-0 flex list-none gap-2 overflow-x-auto scrollbar-hidden px-4 py-2">
          {links.map((link) => (
            <li key={link.href + link.label} className="shrink-0">
              <CurrentLink
                href={link.href}
                trackId={trackId('subcategory-row', link.href)}
                idleClassName={chipClassName({ variant: 'secondary', link: true })}
                currentClassName={chipClassName({ variant: 'primary', link: true })}
              >
                {link.label}
              </CurrentLink>
            </li>
          ))}
        </ScrollRow>
      </nav>
    );
  }
  const titleId = 'subcategories-title';
  return (
    <nav aria-labelledby={titleId} className="hidden w-aside shrink-0 pt-2 lg:block">
      {/* Rótulo, no encabezado: como H2 repetía la principal del hub en cada página hija (15-seo M1). */}
      <p id={titleId} className="m-0 text-md font-semibold uppercase tracking-title">
        {data.title}
      </p>
      <CurrentLink
        href={url(data.all.href)}
        trackId={trackId('subcategory-column', url(data.all.href))}
        className="group/link inline-flex min-h-touch items-center gap-2 text-sm text-current"
        idleClassName="font-light link-underline"
        currentClassName="font-semibold link-underline"
      >
        {data.all.label}
        <span className="inline-flex transition-transform motion-base group-hover/link:translate-x-1">
          <Icon icon={ArrowRight} />
        </span>
      </CurrentLink>
      {data.groups.map((group, index) => (
        <LinkGroup
          key={group.label}
          id={`subcategories-${index}`}
          group={{
            label: group.label,
            links: group.links.map((link) => ({ label: link.label, href: url(link.href) })),
          }}
          trackZone="subcategory-column"
          className="mt-4"
        />
      ))}
    </nav>
  );
}
