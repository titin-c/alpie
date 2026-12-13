import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { cx } from '../../cx';

/**
 * Campo (06-design-system.md §7.2): rectángulo, borde #767676 de 1 px, fondo blanco, 48 px de alto
 * mínimo (nunca alto fijo), 16 px por los lados, texto 16 px 300. Etiqueta visible encima; ayuda y
 * error debajo, unidos con aria-describedby; con error, aria-invalid y borde rojo. El hueco del
 * mensaje queda reservado para que el error no empuje lo de debajo.
 */
const control =
  'block w-full min-h-control rounded-field border border-border-control bg-background px-4 py-2 text-md font-light text-text focus-control';

type FieldFrameProps = {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  className?: string;
  children: (describedBy: string | undefined) => ReactNode;
};

function FieldFrame({ id, label, hint, error, className, children }: FieldFrameProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = `${id}-error`;
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cx('flex flex-col gap-1', className)}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="m-0 text-xs font-normal">
          {hint}
        </p>
      )}
      {children(describedBy)}
      <p id={errorId} className="m-0 min-h-icon-md text-xs font-medium text-error">
        {error}
      </p>
    </div>
  );
}

type CommonProps = {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
};

export function TextField({
  id,
  label,
  hint,
  error,
  wrapperClassName,
  className,
  ...rest
}: CommonProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} className={wrapperClassName}>
      {(describedBy) => (
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cx(control, Boolean(error) && 'field-error', className)}
          {...rest}
        />
      )}
    </FieldFrame>
  );
}

export function TextArea({
  id,
  label,
  hint,
  error,
  wrapperClassName,
  className,
  rows = 6,
  ...rest
}: CommonProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} className={wrapperClassName}>
      {(describedBy) => (
        <textarea
          id={id}
          rows={rows}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cx(control, 'resize-y', Boolean(error) && 'field-error', className)}
          {...rest}
        />
      )}
    </FieldFrame>
  );
}

export function SelectField({
  id,
  label,
  hint,
  error,
  wrapperClassName,
  className,
  children,
  ...rest
}: CommonProps & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} className={wrapperClassName}>
      {(describedBy) => (
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cx(control, 'cursor-pointer', Boolean(error) && 'field-error', className)}
          {...rest}
        >
          {children}
        </select>
      )}
    </FieldFrame>
  );
}
