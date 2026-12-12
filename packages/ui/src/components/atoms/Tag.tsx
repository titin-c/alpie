import type { ReactNode } from 'react';
import { cx } from '../../cx';

type TagProps = { children: ReactNode; icon?: ReactNode; className?: string };

/** Etiqueta (06-design-system.md §7.2): rectángulo #F2F2F2 sin borde, 12 px 600 negro, alto 24 px. */
export function Tag({ children, icon, className }: TagProps) {
  return (
    <span
      className={cx(
        'inline-flex min-h-tag items-center gap-1 rounded-tag bg-surface-subtle px-2 text-2xs font-semibold text-text-on-tag',
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
