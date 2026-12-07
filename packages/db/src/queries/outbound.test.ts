import { afterEach, describe, expect, it, vi } from 'vitest';
import { getOutboundUrl, isOfferId, recordOutboundClick } from './outbound';

afterEach(() => vi.unstubAllEnvs());

describe('salida a tienda (consultas)', () => {
  it('solo ids con forma de uuid', () => {
    expect(isOfferId('0b6f9c0e-4c7a-4a59-9d3e-2f7f5f0b2a11')).toBe(true);
    expect(isOfferId('example-offer-a')).toBe(false);
    expect(isOfferId("1' or '1'='1")).toBe(false);
  });

  it('con los datos de ejemplo no hay enlace ni se guarda nada', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
    expect(await getOutboundUrl('0b6f9c0e-4c7a-4a59-9d3e-2f7f5f0b2a11')).toBeNull();
    await expect(recordOutboundClick('x', null)).resolves.toBeUndefined();
  });
});
