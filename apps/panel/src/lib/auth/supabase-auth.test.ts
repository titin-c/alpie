import { describe, expect, it } from 'vitest';
import { exampleTeam } from '@/lib/data/example-data';
import type { TeamMember } from '@/lib/data/types';
import { guardRoute } from './route-guard';
import { supabaseAuthWith } from './supabase-auth';
import type { VerifiedSession } from './types';

// Contrato de la entrada real (usuario, 13-12-2026, opción A): contraseña y código TOTP (aal2).
const cookies = { get: () => undefined, getAll: () => [] };
const member = { ...exampleTeam[0]!, active: true } as TeamMember;
const authWith = (session: VerifiedSession | null, found: TeamMember | null = member) =>
  supabaseAuthWith({
    readSession: async () => session,
    findMember: async (id) => (found && id === found.id ? found : null),
  });

describe('Supabase Auth: segundo factor obligatorio (aal2)', () => {
  it('sesión con contraseña y código verificado (aal2): entra', async () => {
    expect(await authWith({ userId: member.id, aal: 'aal2' }).getUser(cookies)).toEqual(member);
  });
  it('sesión solo con contraseña (aal1): no entra', async () => {
    expect(await authWith({ userId: member.id, aal: 'aal1' }).getUser(cookies)).toBeNull();
  });
  it('sin sesión: no entra', async () => {
    expect(await authWith(null).getUser(cookies)).toBeNull();
  });
  it('aal2 pero la persona está desactivada o no es del equipo: no entra', async () => {
    expect(
      await authWith({ userId: member.id, aal: 'aal2' }, { ...member, active: false }).getUser(
        cookies,
      ),
    ).toBeNull();
    expect(await authWith({ userId: 'otra', aal: 'aal2' }).getUser(cookies)).toBeNull();
  });
  it('si la lectura de la sesión falla (token inválido), no entra', async () => {
    const auth = supabaseAuthWith({
      readSession: async () => null,
      findMember: async () => member,
    });
    expect(await auth.getUser(cookies)).toBeNull();
  });
});

describe('proxy: adónde va cada petición según la sesión', () => {
  it('la entrada siempre se ve', () => {
    expect(guardRoute('/login', null)).toBe('next');
  });
  it('el código y el alta del segundo factor, solo con la contraseña ya comprobada', () => {
    expect(guardRoute('/login/codigo', null)).toBe('/login');
    expect(guardRoute('/login/alta', null)).toBe('/login');
    expect(guardRoute('/login/codigo', 'aal1')).toBe('next');
    expect(guardRoute('/login/alta', 'aal1')).toBe('next');
  });
  it('el resto del panel, solo con el segundo factor (aal2)', () => {
    expect(guardRoute('/', null)).toBe('/login');
    expect(guardRoute('/', 'aal1')).toBe('/login/codigo');
    expect(guardRoute('/products/upload', 'aal1')).toBe('/login/codigo');
    expect(guardRoute('/', 'aal2')).toBe('next');
    expect(guardRoute('/login/otra', 'aal1')).toBe('/login/codigo');
  });
});
