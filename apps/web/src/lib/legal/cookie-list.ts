/**
 * Cookies de la web (tabla de /cookies/; boceto §11). `duration: null` pinta el hueco "[Duración]":
 * las duraciones las confirma la revisión legal (PENDIENTES §14). La cookie `consent` es la nuestra
 * (lib/analytics/consent.ts); `_ga` y `_ga_*` solo existen si se acepta la analítica y hay ID de GA4.
 */
export type CookieRow = {
  name: string;
  purpose: 'consentPurpose' | 'analyticsPurpose';
  owner: 'ours' | 'google';
  duration: string | null;
};

export const cookieList: CookieRow[] = [
  { name: 'consent', purpose: 'consentPurpose', owner: 'ours', duration: null },
  { name: '_ga, _ga_…', purpose: 'analyticsPurpose', owner: 'google', duration: null },
];
