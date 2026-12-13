import { afterEach, describe, expect, it } from 'vitest';
import { consentScript } from './consent-script';

/**
 * GA4 nunca se carga sin consentimiento ni sin ID (ronda 8: el informe 14 vio en el proxy un intento
 * de conexión a googletagmanager.com durante una pasada de medición; se comprueba aquí con un ID de
 * prueba, y en e2e vigilando las peticiones de red de la web compilada, que no tiene ID).
 */
const gaScripts = () => document.querySelectorAll('script[src*="googletagmanager"]').length;

function run(gaId: string | null) {
  new Function(consentScript(gaId))();
  // La primera interacción y la carga ya terminada (jsdom está en `complete`).
  window.dispatchEvent(new Event('pointerdown'));
  window.dispatchEvent(new Event('load'));
}

afterEach(() => {
  document.head.innerHTML = '';
  document.cookie = 'consent=;max-age=0;path=/';
  document.documentElement.className = '';
});

describe('GA4 y consentimiento', () => {
  it('con ID pero sin elección hecha: nada de Google', () => {
    run('G-PRUEBA123');
    expect(gaScripts()).toBe(0);
  });

  it('con ID y analítica rechazada: nada de Google', () => {
    document.cookie = 'consent=denied;path=/';
    run('G-PRUEBA123');
    expect(gaScripts()).toBe(0);
  });

  it('sin ID, aunque se haya aceptado: nada de Google', () => {
    document.cookie = 'consent=granted;path=/';
    run(null);
    expect(gaScripts()).toBe(0);
  });

  it('con ID y analítica aceptada: GA4 se carga tras la primera interacción', () => {
    document.cookie = 'consent=granted;path=/';
    run('G-PRUEBA123');
    expect(gaScripts()).toBe(1);
  });
});
