import type { ReactNode } from 'react';
import { cx } from '@repo/ui/cx';

type OverlineProps = {
  children: ReactNode;
  as?: 'p' | 'h2' | 'h3';
  id?: string;
  /** 600 por defecto; 500 en el pie (sobre negro el 600 se veía "muy basto", usuario 08-12-2026). */
  weight?: 'semibold' | 'medium';
  className?: string;
};

/** Rótulo (06 §7.2): 12 px, mayúsculas, +0,08 em, 600. Verde en el pie (por contexto). */
export function Overline({
  children,
  as: Tag = 'p',
  id,
  weight = 'semibold',
  className,
}: OverlineProps) {
  return (
    <Tag
      id={id}
      className={cx(
        'm-0 text-2xs uppercase tracking-overline',
        weight === 'medium' ? 'font-medium' : 'font-semibold',
        className,
      )}
    >
      {children}
    </Tag>
  );
}
