import { LegalTemplate } from '@/components/templates/LegalTemplate';
import { legalLocale, legalMetadata } from '@/lib/legal/metadata';

// Aviso legal (/aviso-legal/): estático (textos de messages y datos de @repo/brand).
type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) => legalMetadata('legalNotice', params);

export default async function LegalNoticePage({ params }: Props) {
  await legalLocale(params);
  return <LegalTemplate doc="legalNotice" />;
}
