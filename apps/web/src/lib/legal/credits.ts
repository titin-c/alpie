import type { PhotoKey } from '@repo/db/catalog-types';
import credits from '@/assets/photos/credits.json';

export type PhotoCredit = {
  photo: PhotoKey;
  description: string;
  source: string;
  author: string;
  authorUrl: string;
  photoUrl: string;
};

/**
 * Créditos de las fotos de banco (anexo del aviso legal; usuario, 12-12-2026, 4 A y 5 A), generados
 * desde assets/photos/credits.json: al añadir una foto, su crédito sale solo.
 */
export function photoCredits(): PhotoCredit[] {
  return Object.entries(credits).map(([photo, c]) => ({
    photo: photo as PhotoKey,
    description: c.description,
    source: c.source,
    author: c.author,
    authorUrl: c.authorUrl,
    photoUrl: c.photoUrl,
  }));
}
