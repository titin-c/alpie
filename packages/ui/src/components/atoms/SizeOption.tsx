import type { InputHTMLAttributes, ReactNode } from 'react';
import { cx } from '../../cx';

type SizeOptionProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> & {
  /** La talla ("32"). */
  label: string;
  /** checkbox: filtro de talla del listado (varias); radio: "Elegir talla" de la ficha (una). */
  type?: 'checkbox' | 'radio';
  /**
   * Talla sin ofertas disponibles: borde gris, número tachado y la palabra ("agotada") debajo, que
   * también forma parte del nombre accesible. Se puede elegir (la ficha explica qué hacer).
   */
  unavailableLabel?: string;
};

/**
 * Talla en píldora (06 §7.2 Talla, boceto .talla): input nativo invisible sobre una caja de 48 px de
 * alto, borde negro de 1 px, cifra 600 centrada; elegida, rellena de negro. El foco del input se
 * pinta en la caja (borde de 4 px; anillo separado 2 px si está elegida). Recta.
 */
export function SizeOption({
  label,
  type = 'checkbox',
  unavailableLabel,
  className,
  ...rest
}: SizeOptionProps) {
  const unavailable = Boolean(unavailableLabel);
  return (
    <label className={cx('relative block', className)}>
      <input
        type={type}
        className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0"
        {...rest}
      />
      <span
        className={cx(
          'grid min-h-control place-items-center rounded-button border px-2 py-1 text-center font-semibold',
          'transition-colors motion-fast peer-checked:border-action peer-checked:bg-action peer-checked:text-on-action',
          'focus-control-sibling',
          unavailable ? 'border-border-control text-text-secondary' : 'border-action',
        )}
      >
        <span className={cx(unavailable && 'line-through')}>{label}</span>
        {/* Espacio para que el nombre accesible sea "33 agotada" (en la rejilla no ocupa sitio). */}
        {unavailable && ' '}
        {unavailable && <small className="block text-xs font-normal">{unavailableLabel}</small>}
      </span>
    </label>
  );
}

/** Rejilla de tallas: columnas de 72 px como mínimo que llenan el ancho (boceto .tallas). */
export function SizeOptionGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cx('grid grid-cols-(--size-grid) gap-2', className)}>{children}</div>;
}
