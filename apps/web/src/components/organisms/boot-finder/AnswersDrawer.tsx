'use client';

import { SlidersHorizontal } from '@phosphor-icons/react/dist/ssr/SlidersHorizontal';
import { Icon } from '@repo/ui/icon';
import { IconButton } from '@repo/ui/icon-button';
import { textLinkClassName } from '@repo/ui/text-link';
import { useTranslations } from 'next-intl';
import { Fragment, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { trackId } from '@/lib/analytics/track-id';
import { LazyDrawer, preloadDrawer } from '../LazyDrawer';

export type AnswerItem = {
  key: string;
  question: string;
  answer: string;
  /** Búsqueda de "Cambiar": todas las respuestas y `pregunta=N`. */
  query: Record<string, string>;
};

/**
 * "Cambiar respuestas" del resultado (boceto 5): botón de icono que abre por la izquierda el drawer
 * "Tus respuestas", con cada respuesta y su "Cambiar" (vuelve a esa pregunta con las demás puestas).
 */
export function AnswersDrawer({ items }: { items: AnswerItem[] }) {
  const t = useTranslations('BootFinder');
  const tCommon = useTranslations('Common');
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <>
      <IconButton
        ref={button}
        label={t('changeAnswers')}
        aria-haspopup="dialog"
        onPointerEnter={preloadDrawer}
        onFocus={preloadDrawer}
        onClick={() => setOpen(true)}
        data-track-id={trackId('boot-finder-result', 'change-answers')}
      >
        <Icon icon={SlidersHorizontal} size="lg" />
      </IconButton>
      <LazyDrawer
        open={open}
        onOpenChange={setOpen}
        side="left"
        title={t('yourAnswers')}
        closeLabel={tCommon('close')}
        returnFocusRef={button}
      >
        <dl className="m-0">
          {items.map((item) => (
            <Fragment key={item.key}>
              <dt className="border-t border-divider pt-3 text-xs font-semibold uppercase tracking-overline">
                {item.question}
              </dt>
              <dd className="m-0 flex items-center justify-between gap-4 pb-3">
                <span>{item.answer}</span>
                <Link
                  href={{ pathname: '/boot-finder', query: item.query }}
                  aria-label={t('changeLabel', { question: item.question })}
                  data-track-id={trackId('boot-finder-result-change', item.key)}
                  className={textLinkClassName({ standalone: true })}
                >
                  {t('change')}
                </Link>
              </dd>
            </Fragment>
          ))}
        </dl>
      </LazyDrawer>
    </>
  );
}
