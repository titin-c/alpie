/** Zona horaria de las horas de comprobación ("hoy a las 9:40"): la del público, España peninsular. */
export const DISPLAY_TIME_ZONE = 'Europe/Madrid';

const DAY = 86_400_000;

/** Número de día (desde 1970) de la fecha de calendario en Madrid. */
function calendarDay(d: Date): number {
  const ymd = new Intl.DateTimeFormat('en-CA', {
    timeZone: DISPLAY_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);
  return Math.round(Date.parse(`${ymd}T00:00:00Z`) / DAY);
}

/**
 * Texto relativo de una comprobación de precio, calculado en el dispositivo (06 §7.3 AvisoPrecio):
 * "hoy a las 9:40" si es del mismo día; si no, "hace N días" (o "ayer").
 */
export function describeCheckedAt(iso: string, now: Date) {
  const date = new Date(iso);
  const dayKey = (d: Date) =>
    new Intl.DateTimeFormat('es-ES', { timeZone: DISPLAY_TIME_ZONE, dateStyle: 'short' }).format(d);
  const time = new Intl.DateTimeFormat('es-ES', {
    timeZone: DISPLAY_TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
  const sameDay = dayKey(date) === dayKey(now);
  // Días de calendario en Madrid ("ayer" es el día anterior, no "hace 24 h"); mínimo 1.
  const days = Math.max(1, calendarDay(now) - calendarDay(date));
  const ago = new Intl.RelativeTimeFormat('es-ES', { numeric: 'auto' }).format(-days, 'day');
  return { sameDay, time, ago, date: dayKey(date) };
}
