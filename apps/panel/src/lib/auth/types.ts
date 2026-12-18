import type { TeamMember } from '@/lib/data/types';

/** Cómo se entra al panel en este despliegue. */
export type AuthMode =
  /** Supabase Auth (URL y clave pública configuradas): correo, contraseña y código TOTP. */
  | 'supabase'
  /** Solo `next dev` sin Supabase: se elige un perfil de ejemplo, sin contraseña. */
  | 'example'
  /** Cualquier otro caso (p. ej. producción sin Supabase): nadie entra. Falla cerrado. */
  | 'closed';

export type CookieReader = {
  get(name: string): { value: string } | undefined;
  getAll(): { name: string; value: string }[];
};

/**
 * Acceso al panel. Misma interfaz para la entrada de ejemplo (desarrollo) y para Supabase Auth.
 * `getUser` lee la sesión de las cookies; null = sin sesión válida.
 */
export type PanelAuth = {
  mode: AuthMode;
  getUser(cookies: CookieReader): Promise<TeamMember | null>;
};

/**
 * Nivel de autenticación de Supabase Auth (claim `aal` del token): `aal1` = solo contraseña; `aal2` =
 * contraseña y un segundo factor verificado (código TOTP de una app de autenticación).
 */
export type AuthAssuranceLevel = 'aal1' | 'aal2';

/** Lo que la implementación real lee de la sesión de Supabase (cookies sb-*). */
export type VerifiedSession = { userId: string; aal: AuthAssuranceLevel };

/**
 * Contrato de la entrada real (usuario, 13-12-2026, opción A): correo y contraseña MÁS un código de un
 * solo uso de una app de autenticación (MFA TOTP de Supabase Auth), obligatorio para todo el equipo.
 * Una sesión sin el segundo factor verificado (aal2) no entra.
 */
export const REQUIRED_AAL: AuthAssuranceLevel = 'aal2';
