import { Plus_Jakarta_Sans } from 'next/font/google';

/**
 * Plus Jakarta Sans autoalojada por next/font (se descarga al compilar; ninguna petición a Google
 * desde el navegador). Fuente variable, solo el subconjunto latin, un archivo (ARCHITECTURE.md §4.9).
 * Pesos que usa el design system: 300, 400, 500 y 600 (sin 700; 06-design-system.md §3.2).
 * Expone la variable CSS --brand-font, que theme.css usa en --font-sans.
 */
export const brandFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--brand-font',
  adjustFontFallback: true,
});
