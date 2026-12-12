import { MagnifyingGlass } from '@phosphor-icons/react/dist/ssr/MagnifyingGlass';
import { Icon } from '@repo/ui/icon';
import { cx } from '@repo/ui/cx';

type SearchFieldProps = {
  id: string;
  /** Acción del formulario: la URL pública de /buscar (la calcula quien lo usa). */
  action: string;
  label: string;
  placeholder: string;
  className?: string;
  autoFocus?: boolean;
  /** Lo ya buscado (campo de /buscar/). */
  defaultValue?: string;
};

/**
 * Buscador (06 §7.2): rectángulo, borde #767676 de 1 px, 48 px de alto mínimo, texto 16 px 300.
 * Etiqueta solo para lectores ("Buscar en {marca}"). Formulario GET nativo: funciona sin JavaScript.
 */
export function SearchField({
  id,
  action,
  label,
  placeholder,
  className,
  autoFocus,
  defaultValue,
}: SearchFieldProps) {
  return (
    <form role="search" action={action} method="get" className={className}>
      <div
        className={cx(
          'flex min-h-control items-center gap-3 rounded-field border border-border-control bg-background px-4',
          'focus-within-control over-photo:bg-transparent',
        )}
      >
        <Icon icon={MagnifyingGlass} />
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <input
          id={id}
          name="q"
          type="search"
          placeholder={placeholder}
          autoFocus={autoFocus}
          defaultValue={defaultValue}
          data-initial-focus={autoFocus ? '' : undefined}
          className="min-w-0 flex-1 bg-transparent py-2 text-md font-light text-current outline-none focus-visible:outline-none"
        />
      </div>
    </form>
  );
}
