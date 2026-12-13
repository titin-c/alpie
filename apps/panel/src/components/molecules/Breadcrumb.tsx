import { useTranslations } from 'next-intl';
import Link from 'next/link';

/** Migas como único "volver" (CLAUDE.md, design system): aquí, un solo nivel hasta la lista. */
export function Breadcrumb({ href, label }: { href: string; label: string }) {
  const t = useTranslations('Nav');
  return (
    <nav aria-label={t('label')}>
      <ol className="m-0 flex list-none p-0 text-xs font-medium uppercase tracking-meta">
        <li>
          <Link
            href={href}
            className="inline-flex min-h-tag items-center text-current link-underline"
          >
            {label}
          </Link>
        </li>
      </ol>
    </nav>
  );
}
