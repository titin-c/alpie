import { env } from '@/env';

/**
 * Dato pendiente (`DatoPendiente`, 08-ui "Pantallas públicas restantes", 12-12-2026): hueco "[Titular]"
 * con borde discontinuo de 1 px y fondo gris claro, para que nadie lo tome por contenido real. Es la
 * única línea discontinua del sistema, a propósito. `data-legal-pending` lo busca la comprobación de
 * la compilación de producción (scripts/check-legal.mjs): no se puede publicar con huecos.
 */
export function PendingValue({ label }: { label: string }) {
  // Segunda red (13-security A-3): aunque alguien compile sin el script `build` (sin check-legal), en
  // producción la página con un hueco no se genera.
  if (env.isProduction) {
    throw new Error(
      `Dato legal pendiente "[${label}]" en producción: rellénalo en packages/brand/src/brand.ts.`,
    );
  }
  return (
    <span
      data-legal-pending=""
      className="inline-block border border-dashed border-text-on-tag bg-surface-subtle px-1 text-text-on-tag"
    >
      {`[${label}]`}
    </span>
  );
}
