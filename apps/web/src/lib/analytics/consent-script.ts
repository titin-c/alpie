import { analyticsEvents, OUTBOUND_PREFIX } from './events';
import { CONSENT_COOKIE, CONSENT_MAX_AGE_DAYS, CONSENT_PENDING_CLASS } from './consent';

type RuntimeConfig = {
  cookie: string;
  maxAge: number;
  pending: string;
  gaId: string | null;
  select: string;
  outbound: string;
  outboundPrefix: string;
};

/**
 * Lo que corre en el navegador (se inserta como texto: no puede usar nada de fuera de la función).
 * Sin React ni JS de la página: el banner funciona desde el primer pintado y no suma al presupuesto
 * de JS (ARCHITECTURE.md §4.6: script en línea del <head>; ronda 7: también los botones del banner y
 * del panel, por delegación, en vez de una isla de cliente).
 * - Sin cookie `consent`: clase `consent-pending` en <html> (muestra el banner, sin esperar a React).
 * - GA4 solo si hay ID y el visitante aceptó la analítica (usuario, 12-12-2026): con la elección ya
 *   guardada, tras la primera interacción y nunca antes de terminar la carga (paso 10); al aceptar,
 *   en ese momento. Sin ID, nada de Google.
 * - Eventos (events.ts): `select_content` para cada clic en un `data-track-id` y `outbound_click` para
 *   los enlaces a tienda, solo con GA4 cargado.
 */
function consentRuntime(c: RuntimeConfig) {
  const d = document;
  const w = window as unknown as Window & { dataLayer: unknown[]; gtag: (...a: unknown[]) => void };
  const root = d.documentElement;
  const match = d.cookie.match(new RegExp('(?:^|; )' + c.cookie + '=(granted|denied)'));
  let state = match ? match[1] : null;
  let gaLoaded = false;
  let panel: HTMLDialogElement | null = null;
  let opener: HTMLElement | null = null;
  if (!state) root.classList.add(c.pending);

  function gtag() {
    // eslint-disable-next-line prefer-rest-params -- gtag.js exige el objeto `arguments`.
    w.dataLayer.push(arguments);
  }
  function loadGa() {
    if (!c.gaId || gaLoaded || state !== 'granted') return;
    gaLoaded = true;
    w.dataLayer = w.dataLayer || [];
    w.gtag = gtag as (...a: unknown[]) => void;
    w.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    w.gtag('js', new Date());
    w.gtag('config', c.gaId);
    const s = d.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(c.gaId);
    d.head.appendChild(s);
  }
  function afterLoad() {
    if (d.readyState === 'complete') loadGa();
    else w.addEventListener('load', loadGa, { once: true });
  }
  if (state === 'granted' && c.gaId) {
    const evs = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    const first = function () {
      evs.forEach(function (e) {
        w.removeEventListener(e, first, true);
      });
      afterLoad();
    };
    evs.forEach(function (e) {
      w.addEventListener(e, first, { capture: true, passive: true });
    });
  }
  function measure() {
    const b = d.querySelector<HTMLElement>('[data-cookie-banner]');
    if (b && root.classList.contains(c.pending)) {
      root.style.setProperty('--consent-layer-height', b.offsetHeight + 'px');
    }
  }
  d.addEventListener('DOMContentLoaded', measure);
  w.addEventListener('resize', measure);

  function save(v: string) {
    const secure = location.protocol === 'https:' ? ';Secure' : '';
    d.cookie = c.cookie + '=' + v + ';max-age=' + c.maxAge + ';path=/;SameSite=Lax' + secure;
    state = v;
    root.classList.remove(c.pending);
    root.style.removeProperty('--consent-layer-height');
    if (v === 'granted') {
      afterLoad();
    } else {
      // Retirar la aceptación: GA4 deja de medir y se borran sus cookies.
      if (c.gaId) (w as unknown as Record<string, boolean>)['ga-disable-' + c.gaId] = true;
      d.cookie.split('; ').forEach(function (kv) {
        const name = kv.split('=')[0] || '';
        if (/^_ga/.test(name)) {
          d.cookie = name + '=;max-age=0;path=/';
          d.cookie = name + '=;max-age=0;path=/;domain=.' + location.hostname.replace(/^www\./, '');
        }
      });
    }
    const st = d.querySelector('[data-consent-status]');
    if (st) {
      st.textContent = '';
      const msg = st.getAttribute(v === 'granted' ? 'data-msg-granted' : 'data-msg-denied');
      setTimeout(function () {
        st!.textContent = msg;
      }, 100);
    }
  }
  function focusLogo() {
    const logo = d.querySelector<HTMLElement>('[data-track-id="header-logo"]');
    if (logo) logo.focus();
  }

  d.addEventListener('click', function (e) {
    const t = e.target as Element | null;
    if (!t || !t.closest) return;
    if (panel && t === panel) {
      // Clic en el velo (fuera del panel): se cierra sin guardar.
      panel.close();
      return;
    }
    const choice = t.closest('[data-consent-choice]');
    if (choice) {
      let v = choice.getAttribute('data-consent-choice') as string;
      if (v === 'save') {
        const cb = d.getElementById('consent-analytics') as HTMLInputElement | null;
        v = cb && cb.checked ? 'granted' : 'denied';
      }
      save(v);
      if (panel && panel.open) panel.close();
      else focusLogo();
      return;
    }
    const settings = t.closest<HTMLElement>('[data-cookie-settings]');
    if (settings) {
      panel = d.getElementById('cookie-panel') as HTMLDialogElement | null;
      if (!panel) return;
      opener = settings;
      const box = d.getElementById('consent-analytics') as HTMLInputElement | null;
      if (box) box.checked = state === 'granted';
      panel.showModal();
      const first = panel.querySelector<HTMLElement>('[data-initial-focus]');
      if (first) first.focus();
      panel.addEventListener(
        'close',
        function () {
          // El foco vuelve a quien lo abrió; si era el banner (ya oculto), al logo.
          if (opener && opener.offsetParent !== null) opener.focus();
          else focusLogo();
        },
        { once: true },
      );
      return;
    }
    if (t.closest('[data-consent-close]')) {
      if (panel) panel.close();
      return;
    }
    const el = t.closest('[data-track-id]');
    if (el && gaLoaded && state === 'granted') {
      const id = el.getAttribute('data-track-id');
      const href = el.getAttribute('href') || '';
      if (href.indexOf(c.outboundPrefix) === 0) {
        w.gtag('event', c.outbound, { link_id: id, page_path: location.pathname });
      } else {
        w.gtag('event', c.select, {
          content_type: el.tagName === 'A' ? 'link' : 'button',
          content_id: id,
        });
      }
    }
  });
}

/** Texto del script en línea del <head> (lo inserta [locale]/layout.tsx). */
export function consentScript(gaId: string | null): string {
  const config: RuntimeConfig = {
    cookie: CONSENT_COOKIE,
    maxAge: CONSENT_MAX_AGE_DAYS * 24 * 60 * 60,
    pending: CONSENT_PENDING_CLASS,
    gaId,
    select: analyticsEvents.selectContent,
    outbound: analyticsEvents.outboundClick,
    outboundPrefix: OUTBOUND_PREFIX,
  };
  return `(${consentRuntime.toString()})(${JSON.stringify(config)})`;
}
