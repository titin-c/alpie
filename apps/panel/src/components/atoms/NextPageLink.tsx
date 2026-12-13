import { textLinkClassName } from '@repo/ui/text-link';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

/** Siguiente página de una lista larga (50 filas por página; 16-wpo A4). Enlace normal, rastreable. */
export function NextPageLink({ href }: { href: string }) {
  const t = useTranslations('Common');
  return (
    <Link
      href={href}
      className={textLinkClassName({ standalone: true, className: 'self-start text-sm' })}
    >
      {t('nextPage')}
    </Link>
  );
}
