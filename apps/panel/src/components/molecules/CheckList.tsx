import type { RevisionCheck } from '@repo/core/content/checks';
import { useTranslations } from 'next-intl';
import { AlertLine } from '@/components/molecules/StatusMessage';

/**
 * Comprobaciones de una revisión (09b §8.2): primero lo que bloquea (en rojo, con "Bloquea:" escrito,
 * no solo por el color) y después los avisos (línea naranja). La usan el editor y la vista previa.
 */
export function CheckList({ checks }: { checks: readonly RevisionCheck[] }) {
  const t = useTranslations('Editor');
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {checks.length === 0 && <li className="text-sm">{t('checksOk')}</li>}
      {checks.map((c, i) => {
        const text = t(`checks.${c.code}`, { value: c.value ?? 0, detail: c.detail ?? '' });
        return (
          <li key={`${c.code}-${i}`}>
            {c.level === 'block' ? (
              <p className="m-0 text-sm font-semibold text-error">{text}</p>
            ) : (
              <AlertLine>{text}</AlertLine>
            )}
          </li>
        );
      })}
    </ul>
  );
}
