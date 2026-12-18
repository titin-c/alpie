import type { TeamMember } from '@/lib/data/types';
import { REQUIRED_AAL, type CookieReader, type PanelAuth, type VerifiedSession } from './types';

/**
 * Supabase Auth (cada persona con su cuenta; 09b §3) con segundo factor obligatorio (usuario,
 * 13-12-2026, opción A: correo, contraseña y código TOTP de una app de autenticación). Sin sesión, sin
 * aal2 o sin fila activa en `team_members`, nadie entra. La sesión real la lee supabase-client.ts
 * (firma del token comprobada); aquí queda la regla, probada con un cliente simulado.
 */
export function supabaseAuthWith(deps: {
  readSession(cookies: CookieReader): Promise<VerifiedSession | null>;
  findMember(userId: string): Promise<TeamMember | null>;
}): PanelAuth {
  return {
    mode: 'supabase',
    async getUser(cookies) {
      const session = await deps.readSession(cookies);
      if (!session || session.aal !== REQUIRED_AAL) return null;
      const member = await deps.findMember(session.userId);
      return member?.active ? member : null;
    },
  };
}

export const closedAuth: PanelAuth = {
  mode: 'closed',
  async getUser() {
    return null;
  },
};
