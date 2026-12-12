import { cx } from '@repo/ui/cx';
import type { ComponentProps } from 'react';

type FinderOptionProps = Omit<ComponentProps<'button'>, 'type' | 'aria-pressed' | 'children'> & {
  label: string;
  help?: string;
  pressed: boolean;
  /** Salidas ("No lo sé", "Juega en varios"): sin hueco de foto y peso 500, nunca escondidas. */
  exit?: boolean;
};

/**
 * Opción del asistente (06 §7.2 `OpcionAsistente`): botón rectangular a todo el ancho, borde de 1 px,
 * hueco de foto de 56 px, título 18 px y ayuda 14 px gris; al pasar el ratón, borde negro; elegida
 * (`aria-pressed`) negra con texto blanco. Sin fotos de opciones todavía: el hueco queda gris
 * (PENDIENTES, fotos del asistente).
 */
export function FinderOption({
  label,
  help,
  pressed,
  exit = false,
  className,
  ...rest
}: FinderOptionProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cx(
        'flex w-full items-center gap-4 rounded-button border p-3 text-left transition-colors motion-fast',
        pressed
          ? 'border-action bg-action text-on-action focus-filled'
          : 'border-border-control bg-background text-text hover:border-text focus-control',
        className,
      )}
      {...rest}
    >
      {!exit && <span aria-hidden="true" className="size-thumb shrink-0 bg-surface-subtle" />}
      <span className="flex min-w-0 flex-col">
        <span className={cx('text-lg', exit ? 'font-medium' : 'font-semibold')}>{label}</span>
        {help && (
          <span className={cx('text-sm', pressed ? 'text-on-action' : 'text-text-secondary')}>
            {help}
          </span>
        )}
      </span>
    </button>
  );
}
