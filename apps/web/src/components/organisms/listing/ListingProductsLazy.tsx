'use client';

import dynamic from 'next/dynamic';

/**
 * ListingProducts en su propio trozo de JS (ronda 6): /guias/[slug]/ y el resolutor [...path] pintan
 * también guías, regalos y "Cómo elegimos", y sin esto esas páginas cargaban el JS del listado sin
 * usarlo (presupuesto de 175 KB). Se sigue pintando en el servidor (ssr por defecto).
 */
export const ListingProductsLazy = dynamic(() =>
  import('./ListingProducts').then((m) => m.ListingProducts),
);
