import type { Indexability } from '@repo/core/indexing/indexability';
import { useTranslations } from 'next-intl';

/** Indexable sí/no con su motivo (09b §5.2, D-P1): nunca un "no" sin decir por qué. */
export function IndexabilityLabel({ value }: { value: Indexability }) {
  const t = useTranslations('Indexing');
  if (value.indexable) return <span>{t(value.byText ? 'byText' : 'indexable')}</span>;
  return (
    <span className="font-medium">
      {t(`reasons.${value.reason}`, {
        count: value.count ?? 0,
        threshold: value.threshold ?? 0,
        with: value.overlapsWith ?? '',
      })}
    </span>
  );
}
