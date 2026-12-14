/**
 * Amazon Afiliados (usuario, 14-12-2026, opción A): las fotos solo se sirven desde Amazon (SiteStripe o
 * su API), nunca se descargan ni se copian. Una sola lista de dominios para la carga de productos, la
 * política de seguridad de contenidos (CSP, img-src) y la web (estas imágenes van sin el optimizador de
 * Next, que las descargaría y guardaría una copia).
 */
export const AMAZON_IMAGE_HOSTS = [
  'm.media-amazon.com',
  'images-eu.ssl-images-amazon.com',
  'images-na.ssl-images-amazon.com',
  // Imagen de SiteStripe ("Imagen" en la barra de Amazon): un widget que redirige a la foto.
  'ws-eu.amazon-adsystem.com',
] as const;

/** Dominios de los enlaces de Amazon España que se aceptan en la hoja (enlace largo y corto). */
export const AMAZON_LINK_HOSTS = ['www.amazon.es', 'amazon.es', 'amzn.to', 'amzn.eu'] as const;

/**
 * Dominio de una dirección https (null si no es https o trae usuario, `https://a.com@b.com/`). Sin
 * `URL`: @repo/core no carga los tipos del navegador ni de Node.
 */
const hostOf = (url: string): string | null =>
  /^https:\/\/([^/?#:@\s]+)(?::\d+)?(?:[/?#]|$)/i.exec(url.trim())?.[1]?.toLowerCase() ?? null;

/** Imagen servida por Amazon (https y uno de sus dominios de imágenes). */
export const isAmazonImageUrl = (url: string): boolean =>
  (AMAZON_IMAGE_HOSTS as readonly string[]).includes(hostOf(url) ?? '');

/** Enlace a Amazon España (https). */
export const isAmazonLink = (url: string): boolean =>
  (AMAZON_LINK_HOSTS as readonly string[]).includes(hostOf(url) ?? '');

/** ASIN: 10 caracteres, mayúsculas y cifras. */
export const isAsin = (value: string): boolean => /^[A-Z0-9]{10}$/.test(value);
