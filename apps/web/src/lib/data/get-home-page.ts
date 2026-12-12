import { getCatalogSource } from '@repo/db/catalog';
import type { Locale } from '@repo/db/catalog-types';
import { unstable_cache } from 'next/cache';
import { reportAmazonDisclosure, summaryAmazonOffers } from './amazon-disclosure-guard';

export const getHomePage = (locale: Locale) =>
  unstable_cache(
    async () =>
      reportAmazonDisclosure(await getCatalogSource().getHomePage(locale), (home) =>
        summaryAmazonOffers(home.selection),
      ),
    // 'v2': la forma de los datos cambió (preguntas frecuentes, ronda 5); una clave nueva evita
    // servir de la caché de datos una portada guardada con la forma anterior.
    ['home', 'v2', locale],
    {
      revalidate: 3600,
      tags: ['listing'],
    },
  )();
