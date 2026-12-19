'use client';

import { Warning } from '@phosphor-icons/react/dist/ssr/Warning';
import { Icon } from '@repo/ui/icon';
import { InlineAlert } from '@repo/ui/inline-alert';
import { ActionLink } from '@repo/ui/text-link';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useSavedList, writeSavedList } from '@/hooks/use-saved-list';
import { useRouter } from '@/i18n/navigation';
import { MY_LIST_TITLE_ID, parseSavedIds } from '@/lib/my-list/saved-ids';

type MyListViewProps = {
  /** Ids de la URL, ya pintados por el servidor (los que existen están en `rows`). */
  requestedIds: string[];
  /** Fila de cada producto encontrado, por id (ProductRow, pintado en el servidor). */
  rows: Record<string, ReactNode>;
  /** Nombre de cada producto encontrado, para "Quitado de tu lista: {producto}". */
  names: Record<string, string>;
  /** Estado vacío (E12): accesos para empezar a guardar. */
  emptyLinks: ReactNode;
};

type Removed = { id: string; index: number; name: string };

/**
 * Isla de Mi lista. Estado local (useState) + la lista del dispositivo (useSavedList): solo la usa esta
 * pantalla. Lo más nuevo, arriba. Si en el dispositivo hay ids que la URL no trae, la URL se cambia
 * (router.replace) y el servidor pinta sus filas. Quitar con el corazón oculta la fila y deja
 * "Quitado de tu lista: {producto}. Deshacer" (no desaparece solo); el foco pasa a "Deshacer", porque
 * el corazón pulsado ya no existe. Los guardados que ya no existen se avisan con su acción para quitarlos.
 */
export function MyListView({ requestedIds, rows, names, emptyLinks }: MyListViewProps) {
  const t = useTranslations('MyList');
  const router = useRouter();
  const saved = useSavedList();
  const [removed, setRemoved] = useState<Removed | null>(null);
  const [status, setStatus] = useState('');
  const previous = useRef<string[] | null>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<'undo' | 'title' | null>(null);

  // Lo más nuevo primero (se guarda al final) y con el mismo límite y limpieza que lee el servidor.
  const wanted = saved ? parseSavedIds([...saved].reverse().join(',')) : null;
  const requested = new Set(requestedIds);
  const pending = wanted ? wanted.filter((id) => !requested.has(id)) : [];
  const wantedKey = wanted?.join(',') ?? '';

  useEffect(() => {
    if (pending.length === 0 || !wantedKey) return;
    router.replace({ pathname: '/my-list', query: { ids: wantedKey } }, { scroll: false });
  }, [router, wantedKey, pending.length]);

  // Quitado con el corazón de una fila (o desde otra pestaña): aviso con Deshacer.
  useEffect(() => {
    const before = previous.current;
    previous.current = saved;
    if (!before || !saved) return;
    const gone = before.filter((id) => !saved.includes(id) && rows[id]);
    const [id] = gone;
    if (gone.length !== 1 || !id) return;
    const name = names[id] ?? '';
    setRemoved({ id, index: before.indexOf(id), name });
    setStatus(t('removed', { product: name }));
    focusNext.current = 'undo';
  }, [saved, rows, names, t]);

  // Tras pintar: "Deshacer" existe un pintado después de quitar (el aviso se pone en el efecto de arriba).
  useEffect(() => {
    const target =
      focusNext.current === 'undo'
        ? undoButton.current
        : focusNext.current === 'title'
          ? document.getElementById(MY_LIST_TITLE_ID)
          : null;
    if (!target) return;
    focusNext.current = null;
    target.focus();
  });

  if (!saved || !wanted || pending.length > 0) {
    return (
      <p role="status" className="mt-4 mb-0 min-h-touch text-sm">
        {t('loading')}
      </p>
    );
  }

  const visible = wanted.filter((id) => rows[id]);
  const unavailable = wanted.filter((id) => !rows[id]);

  const undo = () => {
    if (!removed) return;
    const current = saved.filter((id) => id !== removed.id);
    current.splice(Math.min(removed.index, current.length), 0, removed.id);
    // Se escribe antes de limpiar el aviso: así el efecto de "quitado" ve la lista ya completa.
    previous.current = current;
    writeSavedList(current);
    setRemoved(null);
    setStatus('');
  };

  const removeUnavailable = () => {
    writeSavedList(saved.filter((id) => !unavailable.includes(id)));
    setRemoved(null);
    setStatus(t('removedUnavailable'));
    focusNext.current = 'title';
  };

  return (
    <>
      <p className="mt-2 mb-0 text-sm">
        {visible.length > 0 && <>{t('count', { count: visible.length })}. </>}
        {t('deviceNote')}
      </p>

      {unavailable.length > 0 && (
        <InlineAlert icon={<Icon icon={Warning} />} className="mt-4">
          {t('unavailable', { count: unavailable.length })}{' '}
          <ActionLink
            size="sm"
            onClick={removeUnavailable}
            data-track-id="my-list-remove-unavailable"
          >
            {t('removeUnavailable', { count: unavailable.length })}
          </ActionLink>
        </InlineAlert>
      )}

      <p role="status" className="mt-2 mb-0 min-h-touch text-sm">
        {status}
        {removed && (
          <>
            {' '}
            <button
              ref={undoButton}
              type="button"
              className="min-h-touch font-semibold link-underline"
              onClick={undo}
              data-track-id="my-list-remove-undo"
            >
              {t('undo')}
            </button>
          </>
        )}
      </p>

      {visible.length > 0 ? (
        <section aria-labelledby="my-list-rows" className="max-w-measure">
          <h2 id="my-list-rows" className="sr-only">
            {t('listTitle')}
          </h2>
          {visible.map((id) => (
            <div key={id}>{rows[id]}</div>
          ))}
        </section>
      ) : (
        unavailable.length === 0 && (
          <>
            <p className="mt-2 max-w-measure text-md font-light">{t('empty')}</p>
            <div className="mt-8">{emptyLinks}</div>
          </>
        )
      )}
    </>
  );
}
