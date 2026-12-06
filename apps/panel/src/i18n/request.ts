import { getRequestConfig } from 'next-intl/server';

// El panel es solo en castellano (equipo interno); sin rutas por idioma.
export default getRequestConfig(async () => {
  const locale = 'es';
  return { locale, messages: (await import(`../../messages/${locale}.json`)).default };
});
