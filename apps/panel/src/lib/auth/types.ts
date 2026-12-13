import type { TeamMember } from '@/lib/data/types';

/** Cómo se entra al panel en este despliegue. */
export type AuthMode =
  /** Supabase Auth (URL y clave pública configuradas). Sin programar: nadie entra todavía. */
  | 'supabase'
  /** Solo `next dev` sin Supabase: se elige un perfil de ejemplo, sin contraseña. */
  | 'example'
  /** Cualquier otro caso (p. ej. producción sin Supabase): nadie entra. Falla cerrado. */
  | 'closed';

export type CookieReader = { get(name: string): { value: string } | undefined };

/**
 * Acceso al panel. Misma interfaz para la entrada de ejemplo (desarrollo) y para Supabase Auth.
 * `getUser` lee la sesión de las cookies; null = sin sesión válida.
 */
export type PanelAuth = {
  mode: AuthMode;
  getUser(cookies: CookieReader): Promise<TeamMember | null>;
};
