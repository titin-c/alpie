'use client';

import { ArrowRight } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { CaretLeft } from '@phosphor-icons/react/dist/ssr/CaretLeft';
import { CaretRight } from '@phosphor-icons/react/dist/ssr/CaretRight';
import { Icon } from '@repo/ui/icon';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { trackId } from '@/lib/analytics/track-id';

export type LevelMenuItem = {
  key: string;
  label: string;
  href: string;
  /** Segundo nivel pintado en el servidor (MegaPanel en móvil); sin él, enlace directo (Guías). */
  level: ReactNode | null;
};

const rowClassName =
  'flex min-h-control w-full items-center justify-between py-3 text-left text-title-sm font-medium uppercase tracking-title text-text no-underline';

/**
 * Menú del móvil por niveles (08-ui, "Navegación y listado", 1 A), dentro del drawer de Menú. Primer
 * nivel: una fila por categoría (botón con flecha) o enlace (Guías). Al tocar una categoría se ve
 * su nivel: "Menú" para volver, su nombre como título (h3, recibe el foco), la foto de la categoría
 * y los grupos de enlaces. "Menú" devuelve el foco al botón de la categoría. Sin trampas de foco:
 * el drawer manda (Escape lo cierra).
 */
export function LevelMenu({
  label,
  backLabel,
  backHint,
  opensLevel,
  items,
}: {
  label: string;
  backLabel: string;
  /** Final oculto del botón de volver ("Menú: volver"; empieza por el texto visible, 2.5.3). */
  backHint: string;
  /** Texto oculto de las filas que abren otro nivel ("Abre sus secciones"). */
  opensLevel: string;
  items: LevelMenuItem[];
}) {
  const [level, setLevel] = useState<string | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  // A dónde va el foco tras cambiar de nivel.
  const focusNext = useRef<{ to: 'title' } | { to: 'item'; key: string } | null>(null);
  useEffect(() => {
    const next = focusNext.current;
    focusNext.current = null;
    if (next?.to === 'title') title.current?.focus();
    if (next?.to === 'item') buttons.current.get(next.key)?.focus();
  }, [level]);

  const current = items.find((item) => item.key === level);
  return (
    <nav aria-label={label}>
      {current ? (
        <div>
          <button
            type="button"
            onClick={() => {
              focusNext.current = { to: 'item', key: current.key };
              setLevel(null);
            }}
            data-track-id="menu-level-back"
            className="inline-flex min-h-touch items-center gap-2 text-sm font-medium uppercase tracking-menu"
          >
            <Icon icon={CaretLeft} />
            {backLabel}
            {/* El lector oye "Menú: volver", no lo mismo que el título del drawer (14-a11y M3). */}
            <span className="sr-only">{backHint}</span>
          </button>
          <h3
            ref={title}
            tabIndex={-1}
            className="mt-2 mb-4 text-title-sm font-semibold uppercase tracking-title focus:outline-none focus-visible:focus-control"
          >
            {current.label}
          </h3>
          {current.level}
        </div>
      ) : (
        <ul className="m-0 list-none border-t border-divider p-0">
          {items.map((item) => (
            <li key={item.key} className="border-b border-divider">
              {item.level ? (
                <button
                  ref={(element) => {
                    if (element) buttons.current.set(item.key, element);
                    else buttons.current.delete(item.key);
                  }}
                  type="button"
                  onClick={() => {
                    focusNext.current = { to: 'title' };
                    setLevel(item.key);
                  }}
                  data-track-id={trackId('menu-level-open', item.key)}
                  aria-describedby="menu-opens-level"
                  className={rowClassName}
                >
                  {item.label}
                  <Icon icon={CaretRight} />
                </button>
              ) : (
                <a
                  href={item.href}
                  data-track-id={trackId('menu-drawer', item.href)}
                  className={rowClassName}
                >
                  {item.label}
                  <Icon icon={ArrowRight} />
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      <span id="menu-opens-level" hidden>
        {opensLevel}
      </span>
    </nav>
  );
}
