import { useTranslations } from 'next-intl';
import { diffWords } from '@/lib/diff/text-diff';

/**
 * Diferencias por palabras (09b §4). Lo añadido, subrayado sobre gris claro; lo quitado, tachado en
 * gris oscuro. No depende solo del color: subrayado y tachado, y el lector de pantalla oye
 * "Añadido:" y "Quitado:" antes de cada trozo (<ins>/<del> no se anuncian por sí solos).
 */
export function DiffText({ before, after }: { before: string; after: string }) {
  const t = useTranslations('Review');
  return (
    <p className="m-0 text-sm whitespace-pre-line">
      {diffWords(before, after).map((part, i) =>
        part.kind === 'same' ? (
          <span key={i}>{part.text}</span>
        ) : part.kind === 'added' ? (
          <ins key={i} className="bg-surface-subtle font-medium underline decoration-2">
            <span className="sr-only">{`${t('added')} `}</span>
            {part.text}
          </ins>
        ) : (
          <del key={i} className="text-text-secondary line-through">
            <span className="sr-only">{`${t('removed')} `}</span>
            {part.text}
          </del>
        ),
      )}
    </p>
  );
}
