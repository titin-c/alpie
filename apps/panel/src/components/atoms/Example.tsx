import { ExampleTag } from '@repo/ui/example-tag';
import { useTranslations } from 'next-intl';

/** Etiqueta "Ejemplo" con el texto del panel; solo se pinta si el dato es de ejemplo. */
export function Example({ show = true }: { show?: boolean }) {
  const t = useTranslations('Common');
  return show ? <ExampleTag label={t('example')} /> : null;
}
