import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPanelSource } from '@/lib/data/panel-source';
import type { Actor, TeamMember } from '@/lib/data/types';
import { exampleAuth } from './example-auth';
import { getAuthMode } from './mode';
import { can, type Permission } from './permissions';
import { closedAuth, supabaseAuthWith } from './supabase-auth';
import { verifiedSession } from './supabase-client';
import type { PanelAuth } from './types';

export function getPanelAuth(): PanelAuth {
  const mode = getAuthMode();
  if (mode === 'supabase') {
    return supabaseAuthWith({
      readSession: (cookies) => verifiedSession(cookies),
      findMember: (id) => getPanelSource().getMember(id),
    });
  }
  if (mode === 'example') return exampleAuth(() => getPanelSource().listTeam());
  return closedAuth;
}

/** Persona con sesión, o null. Segunda comprobación además del proxy (defensa en profundidad). */
export async function getCurrentUser(): Promise<TeamMember | null> {
  return getPanelAuth().getUser(await cookies());
}

export async function requireUser(): Promise<TeamMember> {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return user;
}

/** Para acciones de servidor: sesión y permiso, o error (nunca confiar en que el botón no se vea). */
export async function requirePermission(permission: Permission): Promise<TeamMember> {
  const user = await requireUser();
  if (!can(user.role, permission)) throw new Error(`Sin permiso: ${permission}`);
  return user;
}

export const actorOf = (user: TeamMember): Actor => ({
  kind: 'person',
  memberId: user.id,
  name: user.name,
});
