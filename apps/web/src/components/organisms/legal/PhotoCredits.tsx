import { getTranslations } from 'next-intl/server';
import { textLinkClassName } from '@repo/ui/text-link';
import { PhotoThumbnail } from '../../atoms/Photo';
import { photoCredits } from '@/lib/legal/credits';
import { trackId } from '@/lib/analytics/track-id';
import { DataTable } from '../DataTable';

/**
 * Créditos de las fotografías (usuario, 12-12-2026, 08-ui 4 A): tabla con miniatura de 64 × 48 y
 * descripción, autor (enlace a su perfil) y web (enlace a la foto), en pestaña nueva avisada.
 */
export async function PhotoCredits() {
  const [t, tCommon] = await Promise.all([
    getTranslations('Legal.credits'),
    getTranslations('Common'),
  ]);
  const external = (href: string, label: string, zone: string) => (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      data-track-id={trackId(zone, href)}
      className={textLinkClassName()}
    >
      {label}
      <span className="sr-only"> {tCommon('opensInNewTab')}</span>
    </a>
  );
  return (
    <DataTable
      id="legal-credits"
      caption={t('caption')}
      captionHidden
      columns={[t('photo'), t('author'), t('web')]}
      rows={photoCredits().map((credit) => ({
        key: credit.photo,
        header: (
          <span className="flex items-center gap-3 font-light">
            <PhotoThumbnail photo={credit.photo} />
            {credit.description}
          </span>
        ),
        cells: [
          external(credit.authorUrl, credit.author, 'credits-author'),
          external(credit.photoUrl, credit.source, 'credits-photo'),
        ],
      }))}
    />
  );
}
