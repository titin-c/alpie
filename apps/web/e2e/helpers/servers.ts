// Puertos de los servidores de las pruebas e2e (playwright.config.ts los arranca). Se pueden cambiar
// con E2E_PORT y E2E_NO_PRICES_PORT (p. ej. con varios agentes a la vez; ronda 11B).
export const PORT = Number(process.env.E2E_PORT ?? 3100);
/**
 * La misma compilación con los datos de ejemplo sin precios (EXAMPLE_DATA_PRICES=none, como al
 * principio de verdad: solo Amazon, sin cifra). La usan las pruebas `*.no-prices.spec.ts`.
 */
export const NO_PRICES_PORT = Number(process.env.E2E_NO_PRICES_PORT ?? 3101);

/** Dirección de la web de las pruebas (la de `baseURL`). */
export const BASE_URL = `http://localhost:${PORT}`;
