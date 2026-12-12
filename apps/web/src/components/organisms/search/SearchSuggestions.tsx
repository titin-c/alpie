'use client';

import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { cx } from '@repo/ui/cx';
import { Icon } from '@repo/ui/icon';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react';
import type { Suggestion, SuggestionsResponse } from '@/app/api/search/[locale]/route';
import { trackId } from '@/lib/analytics/track-id';
import { ExampleTag } from '../../atoms/ExampleTag';
import type { SearchSuggestionsConfig } from './SearchBoxEnhancer';

/** 02-ux F6: sugerencias desde 2 letras y 300 ms sin escribir. */
const MIN_CHARS = 2;
const DEBOUNCE_MS = 300;

type Option = {
  key: string;
  url: string;
  track: string;
  content: ReactNode;
};
type Group = { id: string; title: ReactNode; options: Option[]; chips?: boolean };

/** Quita tildes letra a letra sin cambiar la longitud (para resaltar lo escrito en lo encontrado). */
const fold = (text: string) =>
  [...text].map((c) => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()[0] ?? c).join('');

/** Lo escrito, en negrita 600 dentro del texto (boceto: "lo escrito en negrita"). */
function highlight(text: string, query: string): ReactNode {
  const at = fold(text).indexOf(fold(query.trim()));
  if (!query.trim() || at < 0) return text;
  const end = at + query.trim().length;
  return (
    <>
      {text.slice(0, at)}
      <b className="font-semibold">{text.slice(at, end)}</b>
      {text.slice(end)}
    </>
  );
}

type Props = SearchSuggestionsConfig & {
  inputRef: RefObject<HTMLInputElement | null>;
  listboxId: string;
  onExpandedChange: (expanded: boolean) => void;
};

/**
 * Sugerencias del buscador (organismo `Sugerencias`, boceto §9 a): lista `listbox` con grupos
 * (`group` + rótulo) y opciones. Sin escribir: "Búsquedas populares" y "Accesos". Desde 2 letras:
 * Páginas, Productos y Guías (el grupo vacío no sale) y "Ver todos los resultados de «…»".
 * Teclado: flechas recorren (la opción activa con `aria-activedescendant`, fondo gris y contorno de
 * 2 px), Intro abre la opción o, sin opción marcada, los resultados; Escape cierra la lista
 * (desplegable). Si la red falla, la lista desaparece sin mensaje e Intro sigue funcionando.
 */
export function SearchSuggestions({
  action,
  apiUrl,
  popular,
  popularIsExample,
  shortcuts,
  variant,
  inputRef,
  listboxId,
  onExpandedChange,
}: Props) {
  const t = useTranslations('SearchBox');
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [data, setData] = useState<{ q: string; body: SuggestionsResponse } | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(variant === 'fixed');
  const [active, setActive] = useState(-1);
  const timer = useRef<number | undefined>(undefined);
  const request = useRef<AbortController | null>(null);

  const typed = query.trim();
  const resultsUrl = (q: string) =>
    `${action}${action.endsWith('/') ? '' : '/'}?q=${encodeURIComponent(q)}`;
  const groups: Group[] = [];
  if (typed.length < MIN_CHARS) {
    groups.push({
      id: 'popular',
      title: (
        <>
          {t('popular')} {popularIsExample && <ExampleTag />}
        </>
      ),
      chips: true,
      options: popular.map((term) => ({
        key: `popular-${term}`,
        url: resultsUrl(term),
        track: trackId('search-popular', term),
        content: term,
      })),
    });
    groups.push({
      id: 'shortcuts',
      title: t('shortcuts'),
      options: shortcuts.map((s) => ({
        key: `shortcut-${s.url}`,
        url: s.url,
        track: trackId('search-shortcut', s.url),
        content: s.label,
      })),
    });
  } else if (data && data.q === typed && !failed) {
    const toOptions = (kind: string, items: Suggestion[]) =>
      items.map((s) => ({
        key: `${kind}-${s.url}`,
        url: s.url,
        track: trackId(`search-suggestion-${kind}`, s.trackKey),
        content: (
          <span className="flex flex-col">
            <span>
              {s.example && <ExampleTag />}
              {highlight(s.label, typed)}
            </span>
            {s.detail && <span className="text-xs text-text-meta">{s.detail}</span>}
          </span>
        ),
      }));
    if (data.body.pages.length)
      groups.push({ id: 'pages', title: t('pages'), options: toOptions('page', data.body.pages) });
    if (data.body.products.length)
      groups.push({
        id: 'products',
        title: t('products'),
        options: toOptions('product', data.body.products),
      });
    if (data.body.guides.length)
      groups.push({
        id: 'guides',
        title: t('guides'),
        options: toOptions('guide', data.body.guides),
      });
    groups.push({
      id: 'all',
      title: null,
      options: [
        {
          key: 'all',
          url: resultsUrl(typed),
          track: trackId('search-suggestion', 'all-results'),
          content: t('allResults', { query: typed }),
        },
      ],
    });
  }
  const options = groups.flatMap((g) => g.options);
  const visible = open && options.length > 0;
  const optionId = (i: number) => `${listboxId}-o${i}`;

  // El estado "desplegado" lo pinta SearchBox en el campo (aria-expanded y aria-controls).
  useEffect(() => onExpandedChange(visible), [visible, onExpandedChange]);

  // Opción activa: aria-activedescendant en el campo (el foco se queda en él).
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    if (visible && active >= 0 && active < options.length) {
      input.setAttribute('aria-activedescendant', optionId(active));
      document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  });

  const go = (url: string) => {
    setOpen(variant === 'fixed');
    router.push(url);
  };

  // Escucha el campo (lo pinta SearchBox; este módulo llega después, bajo demanda).
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const fetchSuggestions = (q: string) => {
      request.current?.abort();
      const controller = new AbortController();
      request.current = controller;
      fetch(`${apiUrl}?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json() as Promise<SuggestionsResponse>;
        })
        .then((body) => {
          setFailed(false);
          setData({ q, body });
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === 'AbortError') return;
          // 02 F6: error de red → la lista desaparece sin mensaje; Intro sigue funcionando.
          setFailed(true);
        });
    };
    const onInput = () => {
      const q = input.value;
      setQuery(q);
      setActive(-1);
      setOpen(variant === 'fixed' || document.activeElement === input);
      window.clearTimeout(timer.current);
      if (q.trim().length >= MIN_CHARS) {
        timer.current = window.setTimeout(() => fetchSuggestions(q.trim()), DEBOUNCE_MS);
      }
    };
    const onFocus = () => setOpen(true);
    const onBlur = () => {
      if (variant === 'dropdown') setOpen(false);
    };
    input.addEventListener('input', onInput);
    input.addEventListener('focus', onFocus);
    input.addEventListener('blur', onBlur);
    if (document.activeElement === input) setOpen(true);
    // Lo escrito antes de que llegara este módulo (o lo buscado en /buscar/) cuenta como escrito.
    if (input.value) input.dispatchEvent(new Event('input'));
    return () => {
      input.removeEventListener('input', onInput);
      input.removeEventListener('focus', onFocus);
      input.removeEventListener('blur', onBlur);
      window.clearTimeout(timer.current);
      request.current?.abort();
    };
  }, [apiUrl, inputRef, variant]);

  // Teclado del combobox (en el campo).
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        if (options.length === 0) return;
        event.preventDefault();
        setOpen(true);
        const last = options.length - 1;
        setActive((i) =>
          event.key === 'ArrowDown' ? (i >= last ? 0 : i + 1) : i <= 0 ? last : i - 1,
        );
        return;
      }
      if (event.key === 'Enter' && visible && active >= 0 && options[active]) {
        event.preventDefault();
        go(options[active].url);
        return;
      }
      if (event.key === 'Escape' && variant === 'dropdown' && visible) {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        setActive(-1);
      }
    };
    input.addEventListener('keydown', onKeyDown);
    return () => input.removeEventListener('keydown', onKeyDown);
  });

  let index = 0;
  return (
    <>
      {visible && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={t('listLabel')}
          className={cx(
            'bg-background text-text',
            variant === 'dropdown'
              ? 'light-context absolute top-full right-0 z-(--z-dropdown) mt-1 max-h-dropdown w-full min-w-search-dropdown overflow-y-auto border border-text p-2'
              : 'mt-4',
          )}
        >
          {groups.map((group) => (
            <div
              key={group.id}
              role="group"
              aria-labelledby={group.title ? `${listboxId}-${group.id}` : undefined}
              className="py-1"
            >
              {group.title && (
                <p
                  id={`${listboxId}-${group.id}`}
                  className="m-0 px-2 py-2 text-2xs font-semibold uppercase tracking-overline"
                >
                  {group.title}
                </p>
              )}
              <ul
                role="presentation"
                className={cx('m-0 list-none p-0', group.chips && 'flex flex-wrap gap-2 px-2')}
              >
                {group.options.map((option) => {
                  const i = index++;
                  return (
                    <li
                      key={option.key}
                      id={optionId(i)}
                      role="option"
                      aria-selected={i === active}
                      data-track-id={option.track}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => go(option.url)}
                      className={cx(
                        'cursor-pointer text-sm aria-selected:bg-surface-subtle aria-selected:outline-2 aria-selected:-outline-offset-2 aria-selected:outline-text hover:bg-surface-subtle',
                        group.chips
                          ? 'inline-flex min-h-button-sm items-center border border-text px-3'
                          : 'flex min-h-touch items-center justify-between gap-3 px-2 py-2',
                      )}
                    >
                      {option.content}
                      {!group.chips && group.id !== 'products' && <Icon icon={ArrowRight} />}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
      <p role="status" className="sr-only">
        {visible && typed.length >= MIN_CHARS ? t('count', { count: options.length - 1 }) : ''}
      </p>
    </>
  );
}
