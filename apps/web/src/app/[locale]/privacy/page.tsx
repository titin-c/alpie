import { LegalTemplate } from '@/components/templates/LegalTemplate';
import { legalLocale, legalMetadata } from '@/lib/legal/metadata';

// Política de privacidad (/privacidad/): estático (textos de messages y datos de @repo/brand).
type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => legalMetadata('privacy', params);

export default async function PrivacyPage({ params }: Props) {
  await legalLocale(params);
  return <LegalTemplate doc="privacy" />;
}
