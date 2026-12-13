import type { TeamMember } from '@/lib/data/types';
import { REQUIRED_AAL, type CookieReader, type PanelAuth, type VerifiedSession } from './types';

/**
 * Supabase Auth (cada persona con su cuenta; 09b §3) con segundo factor obligatorio (usuario,
 * 13-12-2026, opción A: correo, contraseña y código TOTP de una app de autenticación). La lectura de
 * la sesión está sin programar hasta que exista el proyecto de Supabase (PENDIENTES §15 y §16): leerá
 * las cookies sb-* limitadas al subdominio del panel y el claim `aal` del token. Esta envoltura fija el
 * contrato: sin sesión, sin aal2 o sin fila activa en `team_members`, nadie entra.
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

/** Sin programar: ninguna sesión todavía, así que falla cerrado. */
export const supabaseAuth: PanelAuth = supabaseAuthWith({
  async readSession() {
    return null;
  },
  async findMember() {
    return null;
  },
});

export const closedAuth: PanelAuth = {
  mode: 'closed',
  async getUser() {
    return null;
  },
};
