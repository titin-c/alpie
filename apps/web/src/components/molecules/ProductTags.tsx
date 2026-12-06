import { getTranslations } from 'next-intl/server';
import { Ruler } from '@phosphor-icons/react/dist/ssr/Ruler';
import { Icon } from '@repo/ui/icon';
import { Tag } from '@repo/ui/tag';
import type { SizeKind } from '@repo/core/types/product';

type ProductTagsProps = {
  sizeKind: SizeKind;
  /** Etiquetas de atributo ("Césped artificial (AG)"); `withAttributes` las muestra (ficha). */
  tags?: string[];
  withAttributes?: boolean;
};

/**
 * Etiquetas de un producto (06 §7.2 Etiqueta, [datos]): talla ("Hay que saber su talla", "Elige
 * según su edad"; "No necesita talla" ya no se muestra) y, en la ficha, los atributos.
 */
export async function ProductTags({
  sizeKind,
  tags = [],
  withAttributes = false,
}: ProductTagsProps) {
  const t = await getTranslations('SizeKind');
  const size = sizeKind === 'must_know' ? t('mustKnow') : sizeKind === 'by_age' ? t('byAge') : null;
  const items = [
    ...(size ? [{ label: size, icon: sizeKind === 'must_know' }] : []),
    ...(withAttributes ? tags.map((label) => ({ label, icon: false })) : []),
  ];
  if (items.length === 0) return null;
  return (
    <ul className="m-0 flex list-none flex-wrap gap-1 p-0">
      {items.map((item) => (
        <li key={item.label}>
          <Tag icon={item.icon ? <Icon icon={Ruler} size="sm" /> : undefined}>{item.label}</Tag>
        </li>
      ))}
    </ul>
  );
}
