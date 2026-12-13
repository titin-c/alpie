import type { Role } from '@/lib/data/types';

/**
 * Permisos por rol (09b §3, pregunta 6 = A: Administración y Edición). El agente y el importador no
 * entran al panel: actúan con permisos de servidor propios (no hay rol para ellos aquí).
 */
export type Permission =
  | 'review' // aprobar, pedir cambios, descartar y editar en la cola
  | 'undo' // deshacer cambios propios y de otros
  | 'pause' // pausar y reanudar la publicación automática y el agente
  | 'settings' // límites y umbrales
  | 'team'; // equipo y roles

const byRole: Record<Role, readonly Permission[]> = {
  admin: ['review', 'undo', 'pause', 'settings', 'team'],
  editor: ['review', 'undo', 'pause'],
};

export const can = (role: Role, permission: Permission) => byRole[role].includes(permission);
