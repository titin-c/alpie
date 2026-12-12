/**
 * Estructura de los textos legales (ronda 7; boceto §11, 08-ui "Pantallas públicas restantes"). Solo
 * el orden de las secciones y qué pieza va en cada una: los textos están en messages (`Legal.*`) y los
 * datos del titular en @repo/brand. Nada de esto es texto legal redactado: cada `placeholder` es un
 * párrafo "Relleno" que sustituirá la revisión legal (PENDIENTES §14). Al recibir el texto aprobado, se
 * añade en messages y aquí se cambia `{ kind: 'placeholder' }` por `{ kind: 'text', message: '…' }`.
 * Mientras quede un `placeholder` o un dato del titular vacío, la compilación de producción falla
 * (scripts/check-legal.mjs).
 */
export type LegalDocKey = 'legalNotice' | 'privacy' | 'cookies';

/** Rutas tipadas de i18n/routing.ts de cada texto legal. */
export const legalRoutes = {
  legalNotice: '/legal-notice',
  privacy: '/privacy',
  cookies: '/cookies',
} as const satisfies Record<LegalDocKey, string>;

/** Rutas de las páginas de servicio que también son textos legales ([...path]). */
export const servicePaths = {
  affiliate: ['afiliacion'],
  authenticity: ['autenticidad-camisetas'],
} as const;

export type LegalBlock =
  /** Párrafo de relleno genérico (`Legal.placeholder`), marcado "Relleno". */
  | { kind: 'placeholder' }
  /** Frase de relleno propia de la sección (`Legal.{doc}.{message}`), marcada "Relleno". */
  | { kind: 'placeholderNote'; message: string }
  /** Texto aprobado (`Legal.{doc}.{message}`). Hoy no hay ninguno. */
  | { kind: 'text'; message: string }
  /** Datos del titular (LSSI art. 10) desde @repo/brand. */
  | { kind: 'holder' }
  /** "Escríbenos a {correo}" con el correo de @repo/brand. */
  | { kind: 'contact' }
  /** Enlace a una página de servicio (`Legal.{doc}.{message}`). */
  | { kind: 'serviceLink'; message: string; target: keyof typeof servicePaths }
  /** Tabla de cookies y botón "Configurar cookies". */
  | { kind: 'cookieTable' }
  | { kind: 'cookieSettings' }
  /** Anexo de créditos de las fotos (assets/photos/credits.json). */
  | { kind: 'credits' };

export type LegalSection = { id: string; blocks: LegalBlock[] };

export const legalDocuments: Record<LegalDocKey, LegalSection[]> = {
  legalNotice: [
    {
      id: 'holder',
      blocks: [{ kind: 'placeholderNote', message: 'holderNote' }, { kind: 'holder' }],
    },
    { id: 'use', blocks: [{ kind: 'placeholder' }, { kind: 'placeholder' }] },
    {
      id: 'affiliate',
      blocks: [
        { kind: 'placeholder' },
        { kind: 'serviceLink', message: 'affiliateLink', target: 'affiliate' },
      ],
    },
    {
      id: 'shirts',
      blocks: [
        { kind: 'placeholder' },
        { kind: 'serviceLink', message: 'shirtsLink', target: 'authenticity' },
      ],
    },
    { id: 'ip', blocks: [{ kind: 'placeholder' }] },
    // Créditos (usuario, 12-12-2026, 4 A y 5 A): última sección del aviso legal, con su enlace en el índice.
    {
      id: 'credits',
      blocks: [{ kind: 'placeholderNote', message: 'creditsIntro' }, { kind: 'credits' }],
    },
  ],
  // Sin sección de newsletter: la web no recoge correos hasta elegir proveedor (PENDIENTES §13).
  privacy: [
    { id: 'controller', blocks: [{ kind: 'holder' }] },
    { id: 'data', blocks: [{ kind: 'placeholder' }, { kind: 'placeholder' }] },
    { id: 'rights', blocks: [{ kind: 'placeholder' }, { kind: 'contact' }] },
    { id: 'retention', blocks: [{ kind: 'placeholder' }] },
  ],
  cookies: [
    { id: 'what', blocks: [{ kind: 'placeholder' }] },
    { id: 'list', blocks: [{ kind: 'cookieTable' }] },
    {
      id: 'change',
      blocks: [{ kind: 'placeholderNote', message: 'changeText' }, { kind: 'cookieSettings' }],
    },
  ],
};
