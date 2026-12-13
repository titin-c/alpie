// Fechas del panel en castellano y hora de Madrid (el equipo trabaja en España).
const TZ = 'Europe/Madrid';
const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'always' });
const dateTime = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: TZ,
});
const dateOnly = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: TZ });

/** "hace 5 horas", "hace 2 días", "dentro de 2 días". */
export function formatRelative(iso: string, now = Date.now()): string {
  const minutes = Math.round((Date.parse(iso) - now) / 60_000);
  const abs = Math.abs(minutes);
  if (abs < 60) return rtf.format(minutes, 'minute');
  if (abs < 60 * 24) return rtf.format(Math.round(minutes / 60), 'hour');
  return rtf.format(Math.round(minutes / (60 * 24)), 'day');
}

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatDate = (iso: string) => dateOnly.format(new Date(iso));
