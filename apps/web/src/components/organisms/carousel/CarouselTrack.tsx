'use client';

import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { CaretLeft } from '@phosphor-icons/react/dist/ssr/CaretLeft';
import { CaretRight } from '@phosphor-icons/react/dist/ssr/CaretRight';
import { Pause } from '@phosphor-icons/react/dist/ssr/Pause';
import { Play } from '@phosphor-icons/react/dist/ssr/Play';
import { Icon } from '@repo/ui/icon';
import { IconButton } from '@repo/ui/icon-button';
import { tokens } from '@repo/ui/tokens';
import { cx } from '@repo/ui/cx';

type Labels = { previous: string; next: string; pause: string; resume: string; status: string };

type CarouselTrackProps = {
  id: string;
  layout: 'products' | 'collections' | 'gallery';
  onDark: boolean;
  autoAdvance: boolean;
  labels: Labels;
  children: ReactNode;
};

const itemWidth = {
  products: 'basis-carousel-item lg:basis-1/4',
  collections: 'basis-carousel-item lg:basis-1/5',
  gallery: 'basis-full',
} as const;

const behavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

const pad = (n: number, auto: boolean) => (auto ? String(n).padStart(2, '0') : String(n));

/** Pista del carrusel: desplazamiento, posición, progreso, flechas y avance automático con pausa. */
export function CarouselTrack({
  id,
  layout,
  onDark,
  autoAdvance,
  labels,
  children,
}: CarouselTrackProps) {
  const items = Children.toArray(children);
  const total = items.length;
  const trackRef = useRef<HTMLUListElement>(null);
  const [range, setRange] = useState({ from: 1, to: Math.min(total, 1) });
  const [announced, setAnnounced] = useState('');
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);

  const measure = useCallback(() => {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return;
    const step = first.getBoundingClientRect().width || 1;
    const perView = Math.max(1, Math.round(track.clientWidth / step));
    const from = Math.min(total, Math.round(track.scrollLeft / step) + 1);
    const to = Math.min(total, from + perView - 1);
    setRange({ from, to });
  }, [total]);

  useEffect(() => {
    measure();
    const track = trackRef.current;
    if (!track) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      measure();
      clearTimeout(timer);
      timer = setTimeout(() => setAnnounced('changed'), 400);
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      track.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      clearTimeout(timer);
    };
  }, [measure]);

  const scrollByPage = useCallback((direction: 1 | -1, loop = false) => {
    const track = trackRef.current;
    if (!track) return;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    if (loop && direction === 1 && atEnd) {
      track.scrollTo({ left: 0, behavior: behavior() });
      return;
    }
    track.scrollBy({ left: direction * track.clientWidth, behavior: behavior() });
  }, []);

  // Avance automático cada 5 s (solo "Ideas por edad"); se detiene con Pausar, al pasar el ratón
  // o con el foco dentro, y no arranca si se pide reducir movimiento.
  useEffect(() => {
    if (!autoAdvance || paused || hovering) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const interval = setInterval(() => scrollByPage(1, true), tokens.motion.carouselInterval);
    return () => clearInterval(interval);
  }, [autoAdvance, paused, hovering, scrollByPage]);

  const atStart = range.from <= 1;
  const atEnd = range.to >= total;
  const progress = total > 0 ? range.to / total : 0;
  const statusText = announced
    ? labels.status
        .replace('{from}', String(range.from))
        .replace('{to}', String(range.to))
        .replace('{total}', String(total))
    : '';

  return (
    <div
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
    >
      <ul
        ref={trackRef}
        id={`${id}-track`}
        className="m-0 flex list-none snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth p-1 motion-reduce:scroll-auto scrollbar-hidden"
      >
        {items.map((item, index) => (
          <li
            key={index}
            className={cx(
              'shrink-0 grow-0 snap-start',
              itemWidth[layout],
              layout !== 'gallery' && 'border-l border-divider-strong px-3',
            )}
          >
            {item}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center gap-4">
        <p
          aria-hidden="true"
          className="m-0 min-w-12 text-2xs font-semibold tracking-meta text-text-meta"
        >
          {autoAdvance
            ? `${pad(range.from, true)} / ${pad(total, true)}`
            : `${range.from === range.to ? range.from : `${range.from}–${range.to}`} / ${total}`}
        </p>
        <div aria-hidden="true" className="relative h-progress flex-1 overflow-hidden bg-divider">
          <span
            className={cx(
              'absolute inset-y-0 left-0 w-full origin-left scale-x-(--progress) transition-transform motion-slow',
              onDark ? 'bg-accent-on-dark' : 'bg-text',
            )}
            style={{ '--progress': progress } as CSSProperties}
          />
        </div>
        <div className="flex gap-2">
          {autoAdvance && (
            <IconButton
              appearance="outlined"
              label={paused ? labels.resume : labels.pause}
              aria-controls={`${id}-track`}
              onClick={() => setPaused((p) => !p)}
              data-track-id={`carousel-${paused ? 'resume' : 'pause'}:${id}`}
            >
              <Icon icon={paused ? Play : Pause} />
            </IconButton>
          )}
          <IconButton
            appearance="outlined"
            label={labels.previous}
            aria-controls={`${id}-track`}
            aria-disabled={atStart || undefined}
            onClick={() => !atStart && scrollByPage(-1)}
            data-track-id={`carousel-previous:${id}`}
          >
            <Icon icon={CaretLeft} />
          </IconButton>
          <IconButton
            appearance="outlined"
            label={labels.next}
            aria-controls={`${id}-track`}
            aria-disabled={atEnd || undefined}
            onClick={() => !atEnd && scrollByPage(1)}
            data-track-id={`carousel-next:${id}`}
          >
            <Icon icon={CaretRight} />
          </IconButton>
        </div>
      </div>
      <p role="status" className="sr-only">
        {statusText}
      </p>
    </div>
  );
}
