// Conexión directa del servidor del panel a la base (CATALOG_DATABASE_URL: la cadena de conexión de
// Supabase, la misma que usa `pnpm load:products`). Solo en el servidor; nunca con NEXT_PUBLIC_.
// Una sola conexión por proceso, reutilizada entre peticiones (y entre recargas en desarrollo).
import 'server-only';
import postgres from 'postgres';

const holder = globalThis as typeof globalThis & { __panelSql?: postgres.Sql };

export function getPanelSql(): postgres.Sql {
  if (holder.__panelSql) return holder.__panelSql;
  const url = process.env.CATALOG_DATABASE_URL;
  if (!url) throw new Error('Falta CATALOG_DATABASE_URL en el servidor del panel.');
  const options = {
    // El pooler de Supabase en modo transacción no admite sentencias preparadas.
    prepare: false,
    max: 5,
    idle_timeout: 20,
    onnotice: () => {},
  };
  // En local, el socket en la forma de psql (`postgresql:///base?host=/var/run/postgresql`).
  const socket = new URL(url).searchParams.get('host');
  if (socket?.startsWith('/')) {
    const clean = new URL(url);
    clean.searchParams.delete('host');
    holder.__panelSql = postgres(clean.href, { ...options, host: socket });
  } else {
    holder.__panelSql = postgres(url, options);
  }
  return holder.__panelSql;
}
