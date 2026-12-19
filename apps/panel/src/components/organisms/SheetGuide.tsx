import type { CatalogGuide } from '@repo/importer/sheet/catalog-guide';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { SectionTitle } from '../atoms/SectionTitle';

/** Grupo plegable (<details> nativo, sin JavaScript), con el mismo resumen que "Ver detalle" de Cambios. */
function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details>
      <summary className="inline-flex min-h-touch cursor-pointer items-center text-sm font-semibold link-underline">
        {label}
      </summary>
      <div className="pb-2 text-sm">{children}</div>
    </details>
  );
}

const listClass = 'm-0 flex list-none flex-col gap-1 p-0';

/**
 * Valores válidos de la hoja (ronda 13, 18-qa M2): tipos con sus atributos, categorías y selecciones,
 * leídos de la base (lo mismo que `pnpm load:products --tipos`). Así no hay que adivinar qué escribir
 * en las columnas `tipo`, `atr_…`, `categorias` y `colecciones`.
 */
export async function SheetGuide({ guide }: { guide: CatalogGuide }) {
  const t = await getTranslations('Upload.guide');
  return (
    <section aria-labelledby="valores-hoja" className="flex max-w-measure flex-col gap-2">
      <SectionTitle id="valores-hoja">{t('title')}</SectionTitle>
      <p className="m-0 text-sm font-light">{t('intro')}</p>
      <Group label={t('types', { count: guide.types.length })}>
        <ul className={listClass}>
          {guide.types.map((type) => (
            <li key={type.key}>
              <code className="font-semibold">{type.key}</code>
              {type.names.length > 0 && ` (${type.names.join(', ')})`}
              {type.attributes.length > 0 && (
                <ul className="m-0 mt-1 mb-2 list-none pl-4">
                  {type.attributes.map((a) => (
                    <li key={a.column}>
                      <code className="font-medium">{a.column}</code>: {a.values}
                      {a.requiresSource && ` ${t('requiresSource')}`}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </Group>
      <Group label={t('categories', { count: guide.categories.length })}>
        <ul className={listClass}>
          {guide.categories.map((path) => (
            <li key={path}>
              <code>{path}</code>
            </li>
          ))}
        </ul>
      </Group>
      <Group label={t('collections', { count: guide.collections.length })}>
        {guide.collections.length > 0 ? (
          <ul className={listClass}>
            {guide.collections.map((path) => (
              <li key={path}>
                <code>{path}</code>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0">{t('noCollections')}</p>
        )}
      </Group>
    </section>
  );
}
