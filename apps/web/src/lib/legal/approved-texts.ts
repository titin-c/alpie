/**
 * Textos legales fijos que la revisión legal aún no ha aprobado (17-qa-final M2). Mientras valgan
 * `false`, la web los marca con la etiqueta "Ejemplo" (`data-example`) y la compilación de producción
 * falla (scripts/check-legal.mjs). Cuando la revisión legal apruebe el texto de messages (Cookies.*),
 * se pone a `true` en el mismo cambio que el texto aprobado. No hay otra forma de quitar la etiqueta.
 */
export const approvedLegalTexts = {
  /** Texto del banner de cookies (Cookies.bannerText). */
  cookieBanner: false,
  /** Introducción del panel de cookies (Cookies.panelIntro). */
  cookiePanel: false,
} as const;
