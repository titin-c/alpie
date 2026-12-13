import { describe, expect, it } from 'vitest';
import { exampleTeam } from '@/lib/data/example-data';
import type { TeamMember } from '@/lib/data/types';
import { supabaseAuth, supabaseAuthWith } from './supabase-auth';
import type { VerifiedSession } from './types';

// Contrato de la entrada real (usuario, 13-12-2026, opción A): contraseña y código TOTP (aal2).
const cookies = { get: () => undefined };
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
  it('la implementación sin programar falla cerrado', async () => {
    expect(supabaseAuth.mode).toBe('supabase');
    expect(await supabaseAuth.getUser(cookies)).toBeNull();
  });
});
