import { NextRequest } from 'next/server';
import type * as NextServer from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const OFFER = '0b6f9c0e-4c7a-4a59-9d3e-2f7f5f0b2a11';
const db = vi.hoisted(() => ({
  getOutboundUrl: vi.fn<(id: string) => Promise<string | null>>(),
  recordOutboundClick: vi.fn<(id: string, path: string | null) => Promise<void>>(),
}));
const pending = vi.hoisted(() => [] as (() => Promise<void>)[]);
vi.mock('@repo/db/outbound', () => db);
vi.mock('next/server', async (original) => ({
  ...(await original<typeof NextServer>()),
  // after(): se guarda la tarea para comprobar que corre después de responder.
  after: (task: () => Promise<void>) => pending.push(task),
}));

const { GET } = await import('./route');

function go(offerId: string, referer?: string) {
  const request = new NextRequest(new URL(`/ir/${offerId}/`, 'http://localhost:3000'), {
    headers: referer ? { referer } : {},
  });
  return GET(request, { params: Promise.resolve({ offerId }) });
}

beforeEach(() => {
  db.getOutboundUrl.mockReset();
  db.recordOutboundClick.mockReset().mockResolvedValue();
  pending.length = 0;
});

describe('/ir/{oferta}/ (salida a tienda)', () => {
  it('redirige al enlace de afiliado al momento, sin caché y con noindex', async () => {
    db.getOutboundUrl.mockResolvedValue('https://tienda.example/bota?aff=1');
    const response = await go(OFFER, 'http://localhost:3000/producto/bota/?q=algo');
    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toBe('https://tienda.example/bota?aff=1');
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    // El clic se guarda después de responder, con la ruta de la ficha y sin parámetros.
    expect(db.recordOutboundClick).not.toHaveBeenCalled();
    await Promise.all(pending.map((task) => task()));
    expect(db.recordOutboundClick).toHaveBeenCalledWith(OFFER, '/producto/bota/');
  });

  it('desde otro sitio o sin Referer: el clic se guarda sin ruta', async () => {
    db.getOutboundUrl.mockResolvedValue('https://tienda.example/');
    await go(OFFER, 'https://otro.example/pagina/');
    await go(OFFER);
    await Promise.all(pending.map((task) => task()));
    expect(db.recordOutboundClick.mock.calls).toEqual([
      [OFFER, null],
      [OFFER, null],
    ]);
  });

  it('si guardar el clic falla, la redirección ya ha salido y no rompe nada', async () => {
    db.getOutboundUrl.mockResolvedValue('https://tienda.example/');
    db.recordOutboundClick.mockRejectedValue(new Error('caída'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const response = await go(OFFER);
    expect(response.status).toBe(302);
    await Promise.all(pending.map((task) => task()));
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });

  it('oferta que no existe (o de ejemplo, sin enlace): 404 sin guardar nada', async () => {
    db.getOutboundUrl.mockResolvedValue(null);
    const response = await go('example-offer-a');
    expect(response.status).toBe(404);
    expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(pending).toHaveLength(0);
  });

  it('si la base de datos falla: 503 sin caché', async () => {
    db.getOutboundUrl.mockRejectedValue(new Error('caída'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const response = await go(OFFER);
    expect(response.status).toBe(503);
    expect(response.headers.get('cache-control')).toBe('no-store');
    error.mockRestore();
  });
});
