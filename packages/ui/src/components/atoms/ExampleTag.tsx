/**
 * Etiqueta "Ejemplo" (boceto aprobado, clase .ejemplo): marca todo dato de ejemplo mientras no hay
 * datos reales. Contorno de 1 px, 12 px. Sin textos propios (@repo/ui no lleva textos): la etiqueta
 * llega por props. La web tiene aún su versión con next-intl (PENDIENTES §16: unificar).
 */
export function ExampleTag({ label }: { label: string }) {
  return (
    <span className="mr-2 inline-block border border-text px-1 align-baseline text-2xs font-normal normal-case tracking-none text-text">
      {label}
    </span>
  );
}
