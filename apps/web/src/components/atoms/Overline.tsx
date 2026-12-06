import type { ReactNode } from 'react';
import { cx } from '@repo/ui/cx';

type OverlineProps = {
  children: ReactNode;
  as?: 'p' | 'h2' | 'h3';
  id?: string;
  className?: string;
};

/** Rótulo (06 §7.2): 12 px, mayúsculas, +0,08 em, 600. Verde en el pie (por contexto). */
export function Overline({ children, as: Tag = 'p', id, className }: OverlineProps) {
  return (
    <Tag
      id={id}
      className={cx('m-0 text-2xs font-semibold uppercase tracking-overline', className)}
    >
      {children}
    </Tag>
  );
}
