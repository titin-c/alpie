/**
 * R-MARCA: único sitio del código con el nombre, el dominio, la firma y los datos de la marca.
 * Cambiar la marca = cambiar este archivo (y los colores de brand.css). Los textos usan {brand}.
 * Decisiones en CLAUDE.md ("Marca", 05-12-2026): nombre de trabajo, dominio provisional y aún no
 * comprado. Lo que no está decidido queda vacío, nunca inventado.
 */
export const brand = {
  /** Nombre visible (logo de texto, firma, `og:site_name`, JSON-LD). */
  name: 'Cortita y al pie',
  /** Nombre corto (por ahora el mismo: no hay uno aprobado). */
  shortName: 'Cortita y al pie',
  /** Dominio previsto (CLAUDE.md: provisional, sin comprar). La URL de cada entorno sale de NEXT_PUBLIC_SITE_URL. */
  defaultDomain: 'cortitayalpie.com',
  /** Otros nombres del sitio para `WebSite.alternateName` (03 §7.6.2). */
  alternateNames: ['cortitayalpie.com'] as readonly string[],
  /** Perfiles sociales reales (`sameAs`). Vacío hasta reservarlos (docs/PENDIENTES.md §1). */
  socialProfiles: [] as readonly string[],
  /** Datos del titular para el aviso legal: pendientes (docs/PENDIENTES.md §1). */
  holder: null as null | { legalName: string; taxId: string; address: string; email: string },
  /** Color del favicon (el mismo valor que --brand-ink de brand.css; el favicon se genera sin CSS). */
  faviconColor: '#111111',
  /**
   * ¿Estamos dados de alta en Amazon Afiliados (Amazon Associates)? Mientras sea `false`, la frase de
   * Amazon no se muestra: diría algo falso. El acuerdo operativo del programa (Associates Program
   * Operating Agreement) exige mostrarla en cuanto se entra en él, así que el día del alta se pone a
   * `true` aquí, sin tocar el código (usuario, 12-12-2026; PENDIENTES §18.5).
   */
  amazonAssociatesEnrolled: false as boolean,
  /** Frase obligatoria de Amazon, en singular (excepción aceptada en CLAUDE.md). */
  amazonDisclosure:
    'Como afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables.',
} as const;

/** Frase de Amazon que se muestra: solo con el alta en Amazon Afiliados; si no, ninguna. */
export function amazonDisclosureText(
  config: Pick<typeof brand, 'amazonAssociatesEnrolled' | 'amazonDisclosure'> = brand,
): string | null {
  return config.amazonAssociatesEnrolled ? config.amazonDisclosure : null;
}

/** Firma de contenidos: "Equipo {marca}" (CLAUDE.md, sin revelar cuántos somos). */
export const brandSignature = `Equipo ${brand.name}`;
