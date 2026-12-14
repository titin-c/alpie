// Puertos de los servidores de las pruebas e2e (playwright.config.ts los arranca).
export const PORT = 3100;
/**
 * La misma compilación con los datos de ejemplo sin precios (EXAMPLE_DATA_PRICES=none, como al
 * principio de verdad: solo Amazon, sin cifra). La usan las pruebas `*.no-prices.spec.ts`.
 */
export const NO_PRICES_PORT = 3101;
