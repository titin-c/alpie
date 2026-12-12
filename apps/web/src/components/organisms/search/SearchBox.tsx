import { MagnifyingGlass } from '@phosphor-icons/react/dist/ssr/MagnifyingGlass';
import { cx } from '@repo/ui/cx';
import { Icon } from '@repo/ui/icon';
import { SearchBoxEnhancer, type SearchSuggestionsConfig } from './SearchBoxEnhancer';

export type SearchBoxProps = SearchSuggestionsConfig & {
  id: string;
  label: string;
  placeholder: string;
  className?: string;
  autoFocus?: boolean;
};

/**
 * Buscador con sugerencias (boceto §9 a; patrón combobox ARIA 1.2 de la skill aria-patterns): el campo
 * es el `combobox` (`aria-autocomplete="list"`, `aria-expanded`; `aria-controls` solo con la lista en
 * el DOM). Mismo aspecto que el Buscador (06 §7.2).
 * El campo se pinta en el servidor (sin JS: formulario GET a /buscar/?q=); lo de cliente es solo
 * SearchBoxEnhancer, que descarga las sugerencias al acercarse al campo. Así el buscador, que está en
 * todas las páginas, apenas pesa (regalos va al límite de 175 KB, 10-wpo §3).
 */
export function SearchBox({
  id,
  label,
  placeholder,
  className,
  autoFocus,
  ...config
}: SearchBoxProps) {
  return (
    <form role="search" action={config.action} method="get" className={cx('relative', className)}>
      <div className="flex min-h-control items-center gap-3 rounded-field border border-border-control bg-background px-4 focus-within-control over-photo:bg-transparent">
        <Icon icon={MagnifyingGlass} />
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <input
          id={id}
          name="q"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={false}
          autoComplete="off"
          placeholder={placeholder}
          autoFocus={autoFocus}
          data-initial-focus={autoFocus ? '' : undefined}
          className="min-w-0 flex-1 bg-transparent py-2 text-md font-light text-current outline-none focus-visible:outline-none"
        />
      </div>
      <SearchBoxEnhancer {...config} inputId={id} />
    </form>
  );
}
