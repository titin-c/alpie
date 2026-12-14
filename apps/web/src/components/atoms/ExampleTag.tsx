import { useTranslations } from 'next-intl';

/**
 * Etiqueta "Ejemplo" (boceto aprobado, clase .ejemplo): marca todo dato de ejemplo mientras no hay
 * datos reales (paso 11). Contorno de 1 px, 12 px 600. Componente nuevo: ARCHITECTURE.md §3.1.
 * Sin directiva: se pinta igual en el servidor y en las islas de cliente (filas pedidas al servidor).
 * `kind="placeholder"`: "Relleno", el texto legal sin redactar (ronda 7). Lleva `data-legal-placeholder`
 * para que la compilación de producción falle si queda alguno (scripts/check-legal.mjs).
 * La variante "Ejemplo" lleva `data-example` (17-qa-final M2): un texto sin aprobar tampoco puede
 * llegar a producción (CLAUDE.md: textos en nombre de la marca, nunca sin aprobación humana).
 */
export function ExampleTag({ kind = 'example' }: { kind?: 'example' | 'placeholder' }) {
  const t = useTranslations('Common');
  return (
    <span
      data-legal-placeholder={kind === 'placeholder' ? '' : undefined}
      data-example={kind === 'example' ? '' : undefined}
      className="mr-2 inline-block border border-text px-1 align-baseline text-2xs font-normal normal-case tracking-none text-text"
    >
      {t(kind)}
    </span>
  );
}
