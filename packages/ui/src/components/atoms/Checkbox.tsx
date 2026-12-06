import type { InputHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../cx';

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: ReactNode;
  /** Recuento "(12)" en metadato; con 0 se muestra en gris y la casilla queda desactivada. */
  count?: number;
  type?: 'checkbox' | 'radio';
};

/** Casilla de filtro (06-design-system.md §7.2): 24 px, fila de 48 px con línea de 1 px. */
export function Checkbox({
  label,
  count,
  type = 'checkbox',
  className,
  disabled,
  ...rest
}: CheckboxProps) {
  const empty = count === 0;
  return (
    <label
      className={cx(
        'flex min-h-control cursor-pointer items-center gap-3 border-b border-divider text-md',
        (disabled || empty) && 'cursor-default text-text-secondary',
        className,
      )}
    >
      <input
        type={type}
        disabled={disabled || empty}
        className="size-icon-lg shrink-0 accent-text"
        {...rest}
      />
      <span>
        {label}
        {count !== undefined && (
          <span className={cx('ml-1 text-xs', empty ? 'text-text-secondary' : 'text-text-meta')}>
            ({count})
          </span>
        )}
      </span>
    </label>
  );
}
