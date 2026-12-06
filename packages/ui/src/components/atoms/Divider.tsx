import { cx } from '../../cx';

/** Línea de 1 px (06-design-system.md §7.2): gris entre filas, negra (`strong`) al abrir un grupo. */
export function Divider({ strong = false, className }: { strong?: boolean; className?: string }) {
  return (
    <hr
      className={cx(
        'm-0 border-0 border-t',
        strong ? 'border-divider-strong' : 'border-divider',
        className,
      )}
    />
  );
}
