import type { PanelAuth } from './types';

/**
 * Supabase Auth (cada persona con su cuenta; 09b §3). Sin programar hasta que exista el proyecto de
 * Supabase (PENDIENTES §16): leerá la sesión de las cookies sb-* limitadas al subdominio del panel y
 * su fila en `team_members` (rol y activo). Mientras, falla cerrado: nadie entra.
 */
export const supabaseAuth: PanelAuth = {
  mode: 'supabase',
  async getUser() {
    return null;
  },
};

export const closedAuth: PanelAuth = {
  mode: 'closed',
  async getUser() {
    return null;
  },
};
