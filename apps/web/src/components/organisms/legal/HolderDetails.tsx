import { brand } from '@repo/brand/brand';
import { getTranslations } from 'next-intl/server';
import { PendingValue } from '../../atoms/PendingValue';

const FIELDS = ['legalName', 'taxId', 'address', 'email'] as const;

/**
 * Datos del titular (LSSI art. 10; boceto §11, lista `datos`): salen de @repo/brand (usuario,
 * 12-12-2026: "datos del titular en la configuración de marca"). Lo que falte, hueco marcado.
 */
export async function HolderDetails() {
  const t = await getTranslations('Legal.holder');
  return (
    <dl className="m-0 max-w-measure border-t border-divider">
      {FIELDS.map((field) => (
        <div
          key={field}
          className="grid grid-cols-1 gap-1 border-b border-divider py-3 md:grid-cols-2 md:gap-6"
        >
          <dt className="text-sm">{t(field)}</dt>
          <dd className="m-0">{brand.holder[field] ?? <PendingValue label={t(field)} />}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Correo de contacto del titular o su hueco. */
export async function HolderEmail() {
  const t = await getTranslations('Legal.holder');
  return brand.holder.email ?? <PendingValue label={t('email')} />;
}
