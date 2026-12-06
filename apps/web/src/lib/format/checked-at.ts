/** Zona horaria de las horas de comprobación ("hoy a las 9:40"): la del público, España peninsular. */
export const DISPLAY_TIME_ZONE = 'Europe/Madrid';

const DAY = 86_400_000;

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
  const days = Math.max(1, Math.round((now.getTime() - date.getTime()) / DAY));
  const ago = new Intl.RelativeTimeFormat('es-ES', { numeric: 'auto' }).format(-days, 'day');
  return { sameDay, time, ago, date: dayKey(date) };
}
