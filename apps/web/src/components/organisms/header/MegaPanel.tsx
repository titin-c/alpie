import type { NavMenuItem } from '@repo/db/catalog-types';
import { trackId } from '@/lib/analytics/track-id';
import { CategoryPhoto } from '../../molecules/CategoryPhoto';
import { LinkGroup, type LinkGroupData } from '../../molecules/LinkGroup';

export type ResolvedPanel = Omit<NonNullable<NavMenuItem['panel']>, 'all' | 'groups'> & {
  all: { label: string; href: string } | null;
  groups: LinkGroupData[];
};

type MegaPanelProps = {
  /** Prefijo único de los ids de los rótulos ("mega-botas", "level-botas"). */
  idPrefix: string;
  panel: ResolvedPanel;
  /** desktop: foto a la izquierda y grupos en 4 columnas; mobile: nivel del menú del móvil. */
  layout: 'desktop' | 'mobile';
};

/**
 * Contenido de una categoría del menú (08-ui 1 A): FotoCategoria y los grupos de subcategorías. En
 * escritorio, dentro del panel del megamenú; en el móvil, en el segundo nivel del menú.
 */
export function MegaPanel({ idPrefix, panel, layout }: MegaPanelProps) {
  const zone = layout === 'desktop' ? 'mega-menu' : 'menu-level';
  const photo = (
    <CategoryPhoto
      title={panel.title}
      all={panel.all}
      photo={panel.photo}
      photoDescription={panel.photoDescription}
      trackId={trackId(`${zone}-all`, panel.all?.href)}
    />
  );
  const groups = panel.groups.map((group, index) => (
    <LinkGroup
      key={group.label}
      id={`${idPrefix}-${index}`}
      group={group}
      size={layout === 'mobile' ? 'large' : 'default'}
      trackZone={zone}
      className={layout === 'mobile' ? 'mt-6' : undefined}
    />
  ));
  if (layout === 'mobile') {
    return (
      <>
        {photo}
        {groups}
      </>
    );
  }
  return (
    <div className="flex items-start gap-8">
      <div className="w-aside shrink-0">{photo}</div>
      <div className="grid flex-1 grid-cols-4 gap-x-8 gap-y-6">{groups}</div>
    </div>
  );
}
