import type { ComponentProps, ReactNode } from 'react';
import type { ButtonSize, ButtonVariant } from '../../tokens';
import { cx } from '../../cx';

type ButtonStyleOptions = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Ancho completo (acción del bloque en móvil, ofertas). */
  block?: boolean;
  /** Mínimo de 240 px en escritorio cuando es la acción del bloque (§7.2). */
  blockAction?: boolean;
  /** Botón de filtro de la barra del listado: borde gris (#767676), negro al pasar el ratón. */
  filter?: boolean;
  className?: string;
};

const sizeClasses: Record<ButtonSize, string> = {
  lg: 'min-h-button-lg px-6 py-2 text-product',
  md: 'min-h-button-md px-4 py-1 text-sm',
  sm: 'min-h-button-sm px-3 py-1 text-xs',
};

/**
 * Clases del Botón (06-design-system.md §7.2). Se exportan para pintar un enlace con aspecto de
 * botón (<Link className={buttonClassName(...)}>) sin que @repo/ui dependa del enrutado.
 * Recto, borde de 1 px, letra 400 en caja normal; nunca cambia de ancho ni empuja a sus vecinos.
 */
export function buttonClassName({
  variant = 'primary',
  size = 'lg',
  block = false,
  blockAction = false,
  filter = false,
  className,
}: ButtonStyleOptions = {}) {
  return cx(
    'group/button relative inline-flex items-center justify-center rounded-button border font-normal',
    'text-center no-underline transition-colors motion-fast active:translate-y-px',
    'aria-disabled:pointer-events-none',
    sizeClasses[size],
    // Zona táctil de M y S ampliada 4 px por lado (§7.2).
    size !== 'lg' && 'before:absolute before:-inset-1',
    variant === 'primary'
      ? 'border-action bg-action text-on-action hover:border-action-hover hover:bg-action-hover focus-filled aria-pressed:focus-filled'
      : cx(
          'bg-transparent text-text hover:bg-surface-subtle focus-control',
          filter ? 'border-border-control hover:border-text' : 'border-text',
          'aria-pressed:border-action aria-pressed:bg-action aria-pressed:text-on-action aria-pressed:focus-filled',
        ),
    // Desactivado (boceto .btn[aria-disabled]): blanco, borde gris y texto secundario, de cualquier variante.
    'aria-disabled:border-border-control aria-disabled:bg-background aria-disabled:text-text-secondary',
    block ? 'flex w-full' : blockAction ? 'w-full lg:w-auto lg:min-w-button-min' : '',
    className,
  );
}

type ButtonContentProps = {
  children: ReactNode;
  /** Icono a la derecha, en un hueco siempre reservado (§7.2): entra al pasar el ratón o enfocar. */
  icon?: ReactNode;
};

/** Texto + icono del Botón. Con ratón, el icono entra deslizando; sin ratón se ve siempre. */
export function ButtonContent({ children, icon }: ButtonContentProps) {
  if (!icon) return <span>{children}</span>;
  return (
    <>
      <span className="translate-x-icon-shift transition-transform motion-base group-hover/button:translate-x-0 group-focus-visible/button:translate-x-0 pointer-coarse:translate-x-0">
        {children}
      </span>
      <span className="ml-2 inline-flex w-icon-md opacity-0 transition-opacity motion-base group-hover/button:opacity-100 group-focus-visible/button:opacity-100 pointer-coarse:opacity-100">
        {icon}
      </span>
    </>
  );
}

type ButtonProps = ComponentProps<'button'> &
  ButtonStyleOptions & {
    icon?: ReactNode;
  };

/** Botón del design system (elemento <button>). Para enlaces, usar buttonClassName + ButtonContent. */
export function Button({
  variant,
  size,
  block,
  blockAction,
  filter,
  className,
  icon,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, block, blockAction, filter, className })}
      {...rest}
    >
      <ButtonContent icon={icon}>{children}</ButtonContent>
    </button>
  );
}
