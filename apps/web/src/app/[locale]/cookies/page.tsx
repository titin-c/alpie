import { LegalTemplate } from '@/components/templates/LegalTemplate';
import { legalLocale, legalMetadata } from '@/lib/legal/metadata';

// Política de cookies (/cookies/): estático (textos de messages y datos de @repo/brand).
type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => legalMetadata('cookies', params);

export default async function CookiesPage({ params }: Props) {
  await legalLocale(params);
  return <LegalTemplate doc="cookies" />;
}
