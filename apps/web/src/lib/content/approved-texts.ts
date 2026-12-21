/**
 * Textos de interfaz (messages) escritos por el equipo de desarrollo que aún no ha aprobado el usuario
 * (CLAUDE.md: textos en nombre de la marca, nunca sin aprobación humana). Mientras valgan `false`, la
 * web los marca con la etiqueta "Ejemplo" (`data-example`) y la compilación de producción falla
 * (scripts/check-legal.mjs). Al aprobarlos, se pone `true` en el mismo cambio que el texto aprobado.
 * Mismo patrón que los textos legales (lib/legal/approved-texts.ts).
 */
export const approvedUiTexts = {
  /** Bloque de la portada hacia el asistente (FinderCta.home*; ronda 14). */
  finderHome: false,
  /** Bloque de "Para mí" hacia el asistente, hablando al jugador (FinderCta.self*; ronda 14). */
  finderSelf: false,
} as const;
