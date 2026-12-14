/**
 * Salvaguardas de la publicación automática (CLAUDE.md, "Reglas de publicación"): límite diario de
 * fichas publicadas y pausa automática si hay muchas alertas. Solo afectan a lo que se publica SOLO
 * (importador); lo que aprueba una persona en el panel no cuenta para el límite ni se detiene con la
 * pausa (usuario, 13-12-2026). La hoja de productos no cuenta para el límite, pero sí respeta las
 * pausas (usuario, 14-12-2026): ver personPreparedState.
 * Funciones puras: las usan el panel (pantalla Hoy, Ajustes) y, más adelante, el importador.
 */

export type SafeguardInput = {
  /** Fichas publicadas solas hoy (día de Madrid). */
  publishedToday: number;
  /** Límite diario de fichas publicadas solas (Ajustes). */
  dailyLimit: number;
  /** Alertas abiertas que cuentan para la pausa (las del importador). */
  openAlerts: number;
  /** A partir de cuántas alertas abiertas se pausa la publicación automática (Ajustes). */
  alertPauseThreshold: number;
  /** Pausa puesta a mano por una persona (Hoy o Ajustes). */
  pausedByPerson: boolean;
};

export type AutoPublicationState =
  | { status: 'running'; remainingToday: number }
  | { status: 'limit_reached' }
  | { status: 'paused_by_alerts'; openAlerts: number; threshold: number }
  | { status: 'paused_by_person' };

/** Estado de la publicación automática. Orden: pausa a mano > pausa por alertas > límite diario. */
export function autoPublicationState(input: SafeguardInput): AutoPublicationState {
  if (input.pausedByPerson) return { status: 'paused_by_person' };
  if (input.openAlerts >= input.alertPauseThreshold) {
    return {
      status: 'paused_by_alerts',
      openAlerts: input.openAlerts,
      threshold: input.alertPauseThreshold,
    };
  }
  const remainingToday = Math.max(0, input.dailyLimit - input.publishedToday);
  return remainingToday === 0 ? { status: 'limit_reached' } : { status: 'running', remainingToday };
}

export type PersonPreparedState =
  | { status: 'running' }
  | { status: 'paused_by_alerts'; openAlerts: number; threshold: number }
  | { status: 'paused_by_person' };

/**
 * Estado para lo que prepara una persona del equipo (la hoja de `pnpm load:products`): NO cuenta para
 * el límite diario (usuario, 14-12-2026, opción A: "lo que aprueba una persona no cuenta"), pero sí
 * respeta las otras salvaguardas: la pausa a mano y la pausa por alertas abiertas.
 */
export function personPreparedState(
  input: Omit<SafeguardInput, 'publishedToday' | 'dailyLimit'>,
): PersonPreparedState {
  if (input.pausedByPerson) return { status: 'paused_by_person' };
  if (input.openAlerts >= input.alertPauseThreshold) {
    return {
      status: 'paused_by_alerts',
      openAlerts: input.openAlerts,
      threshold: input.alertPauseThreshold,
    };
  }
  return { status: 'running' };
}

/**
 * Reparte las fichas listas para publicarse solas: las que caben hoy y las que esperan (al día
 * siguiente, en el mismo orden). Con la publicación en pausa, esperan todas.
 */
export function splitByDailyLimit<T>(
  candidates: readonly T[],
  state: AutoPublicationState,
): { publish: T[]; held: T[] } {
  const room = state.status === 'running' ? state.remainingToday : 0;
  return { publish: candidates.slice(0, room), held: candidates.slice(room) };
}

/** Valor válido para el límite diario o el umbral de pausa: entero de 1 en adelante. */
export function isValidSafeguardValue(value: number): boolean {
  return Number.isInteger(value) && value >= 1;
}
