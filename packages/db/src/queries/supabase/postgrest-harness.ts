/**
 * PostgREST de usar y tirar para las comprobaciones contra Postgres (scripts/check-db.mjs): lo mismo que
 * usa Supabase, con la clave pública (rol anon: RLS de verdad). Sin contraseñas: el secreto de los
 * tokens se genera al momento y no se guarda en ningún sitio. Solo para *.db-check.ts.
 */
import { spawn } from 'node:child_process';
import { createHmac, randomBytes } from 'node:crypto';
import { createServer, request, type Server } from 'node:http';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import postgres from 'postgres';

export function connect(dbUrl: string) {
  const socket = new URL(dbUrl).searchParams.get('host');
  if (socket?.startsWith('/')) {
    const clean = new URL(dbUrl);
    clean.searchParams.delete('host');
    return postgres(clean.href, { host: socket, max: 1, onnotice: () => {} });
  }
  return postgres(dbUrl, { max: 1, onnotice: () => {} });
}

const b64 = (value: string | Buffer) => Buffer.from(value).toString('base64url');
function jwt(secret: string, payload: Record<string, unknown>) {
  const head = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64(JSON.stringify(payload));
  const sig = createHmac('sha256', secret).update(`${head}.${body}`).digest('base64url');
  return `${head}.${body}.${sig}`;
}

function startProxy(pgrstPort: number, proxyPort: number): Promise<Server> {
  // supabase-js llama a {url}/rest/v1/…; PostgREST sirve en la raíz.
  const server = createServer((req, res) => {
    const path = (req.url ?? '/').replace(/^\/rest\/v1/, '') || '/';
    const upstream = request(
      { host: '127.0.0.1', port: pgrstPort, path, method: req.method, headers: req.headers },
      (r) => {
        res.writeHead(r.statusCode ?? 502, r.headers);
        r.pipe(res);
      },
    );
    upstream.on('error', () => res.writeHead(502).end());
    req.pipe(upstream);
  });
  return new Promise((resolve) => server.listen(proxyPort, '127.0.0.1', () => resolve(server)));
}

async function waitReady(port: number) {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/`);
      if (r.status < 500) return;
    } catch {
      // aún arrancando
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('PostgREST no arranca');
}

/** Arranca PostgREST contra la base y devuelve un cliente con la clave pública (y la clave, para una web local). */
export async function startPostgrest(
  dbUrl: string,
  bin: string,
  ports: { pgrst: number; proxy: number },
): Promise<{ client: SupabaseClient; anonKey: string; stop: () => void }> {
  const secret = randomBytes(32).toString('hex');
  const pgrst = spawn(bin, [], {
    env: {
      ...process.env,
      PGRST_DB_URI: dbUrl,
      PGRST_DB_SCHEMAS: 'public',
      PGRST_DB_ANON_ROLE: 'anon',
      PGRST_JWT_SECRET: secret,
      PGRST_SERVER_PORT: String(ports.pgrst),
      PGRST_SERVER_HOST: '127.0.0.1',
      PGRST_LOG_LEVEL: 'error',
    },
    stdio: 'ignore',
  });
  const proxy = await startProxy(ports.pgrst, ports.proxy);
  const stop = () => {
    pgrst.kill();
    proxy.close();
  };
  try {
    await waitReady(ports.pgrst);
  } catch (error) {
    stop();
    throw error;
  }
  const anonKey = jwt(secret, { role: 'anon', iss: 'prueba' });
  const client = createClient(`http://127.0.0.1:${ports.proxy}`, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return { client, anonKey, stop };
}
