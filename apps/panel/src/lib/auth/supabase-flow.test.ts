import { describe, expect, it, vi } from 'vitest';
import { enrolStep, signInStep, verifyStep, type AuthClient } from './supabase-flow';

// Cliente de Supabase Auth simulado: lo que queda por probar con la cuenta real está en PENDIENTES §21.
function client(opts: {
  passwordOk?: boolean;
  factors?: { id: string; factor_type: string; status: string }[];
  codeOk?: boolean;
}) {
  const calls: string[] = [];
  const c: AuthClient = {
    auth: {
      signInWithPassword: vi.fn(async () => ({
        error: opts.passwordOk ? null : { message: 'Invalid login credentials' },
      })),
      signOut: vi.fn(async () => ({ error: null })),
      mfa: {
        listFactors: vi.fn(async () => ({ data: { all: opts.factors ?? [] }, error: null })),
        challengeAndVerify: vi.fn(async ({ factorId }) => {
          calls.push(`verify:${factorId}`);
          return { error: opts.codeOk ? null : { message: 'Invalid TOTP code entered' } };
        }),
        unenroll: vi.fn(async ({ factorId }) => {
          calls.push(`unenroll:${factorId}`);
          return { error: null };
        }),
        enroll: vi.fn(async () => ({
          data: { id: 'nuevo', totp: { qr_code: 'data:image/svg+xml;utf-8,<svg/>', secret: 'S' } },
          error: null,
        })),
      },
    },
  };
  return { c, calls };
}
const verified = { id: 'f1', factor_type: 'totp', status: 'verified' };
const pending = { id: 'f0', factor_type: 'totp', status: 'unverified' };

describe('entrada: contraseña', () => {
  it('contraseña correcta con app ya dada de alta: pide el código', async () => {
    const { c } = client({ passwordOk: true, factors: [verified] });
    expect(await signInStep(c, ' Persona@Ejemplo.org ', 'x')).toBe('/login/codigo');
    expect(c.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'persona@ejemplo.org',
      password: 'x',
    });
  });
  it('contraseña correcta sin app: al alta del segundo factor (obligatorio)', async () => {
    const { c } = client({ passwordOk: true, factors: [pending] });
    expect(await signInStep(c, 'a@b.org', 'x')).toBe('/login/alta');
  });
  it('contraseña incorrecta o datos vacíos: el mismo aviso, sin decir si el correo existe', async () => {
    const { c } = client({ passwordOk: false });
    expect(await signInStep(c, 'a@b.org', 'x')).toBe('/login?error=credenciales');
    expect(await signInStep(c, 'no-es-correo', 'x')).toBe('/login?error=credenciales');
    expect(await signInStep(c, 'a@b.org', '')).toBe('/login?error=credenciales');
    expect(await signInStep(c, null, null)).toBe('/login?error=credenciales');
    expect(c.auth.signInWithPassword).toHaveBeenCalledTimes(1);
  });
});

describe('entrada: código de la app (TOTP)', () => {
  it('código correcto: entra (aal2)', async () => {
    const { c, calls } = client({ factors: [verified], codeOk: true });
    expect(await verifyStep(c, '123 456')).toBe('/');
    expect(calls).toEqual(['verify:f1']);
  });
  it('código incorrecto o con otra forma: vuelve a pedirlo', async () => {
    const { c } = client({ factors: [verified], codeOk: false });
    expect(await verifyStep(c, '123456')).toBe('/login/codigo?error=codigo');
    expect(await verifyStep(c, '12345')).toBe('/login/codigo?error=codigo');
    expect(await verifyStep(c, 'abcdef')).toBe('/login/codigo?error=codigo');
  });
  it('en el alta, verifica el factor recién creado', async () => {
    const { c, calls } = client({ factors: [], codeOk: true });
    expect(await verifyStep(c, '123456', 'nuevo')).toBe('/');
    expect(calls).toEqual(['verify:nuevo']);
    const bad = client({ factors: [], codeOk: false });
    expect(await verifyStep(bad.c, '123456', 'nuevo')).toBe('/login/alta?error=codigo');
  });
});

describe('alta del segundo factor', () => {
  it('quita los intentos sin terminar y crea uno nuevo con su QR', async () => {
    const { c, calls } = client({ factors: [pending] });
    const result = await enrolStep(c);
    expect(result).toMatchObject({ kind: 'enrol', factorId: 'nuevo', secret: 'S' });
    expect(calls).toEqual(['unenroll:f0']);
  });
  it('con una app ya verificada no deja añadir otra con solo la contraseña', async () => {
    const { c } = client({ factors: [verified] });
    expect(await enrolStep(c)).toEqual({ kind: 'has_factor' });
    expect(c.auth.mfa.enroll).not.toHaveBeenCalled();
  });
});
