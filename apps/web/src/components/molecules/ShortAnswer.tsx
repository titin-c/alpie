import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { cx } from '@repo/ui/cx';
import { Overline } from '../atoms/Overline';

type ShortAnswerProps = {
  id: string;
  text: ReactNode;
  whatToLookAt?: ReactNode[];
  /** Tema de la página para "Qué mirar en {tema}" (15-seo B3: la principal en un H3). */
  topic?: string;
  className?: string;
};

/**
 * Respuesta corta (06 §7.3): regla izquierda verde de 3 px, rótulo "RESPUESTA CORTA" (H2), 1-3
 * frases de 16 px 300; opcional "Qué mirar". Sin caja.
 */
export async function ShortAnswer({ id, text, whatToLookAt, topic, className }: ShortAnswerProps) {
  const t = await getTranslations('ShortAnswer');
  return (
    <section
      aria-labelledby={id}
      className={cx('max-w-measure border-l-3 border-accent-ui py-1 pl-4', className)}
    >
      <Overline as="h2" id={id}>
        {t('title')}
      </Overline>
      <p className="mt-2 mb-0 text-md">{text}</p>
      {whatToLookAt && whatToLookAt.length > 0 && (
        <>
          <Overline as="h3" className="mt-4">
            {topic ? t('whatToLookAtTopic', { topic }) : t('whatToLookAt')}
          </Overline>
          <ul className="mt-2 mb-0 list-disc pl-5 text-md">
            {whatToLookAt.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
