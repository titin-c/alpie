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
  | 'team' // equipo y roles
  | 'load_sheet' // "Subir hoja": cargar productos con la hoja (lo mismo que pnpm load:products)
  | 'edit_pages'; // editor de páginas por bloques: guardar borradores y enviarlos a revisión (ronda 12)

const byRole: Record<Role, readonly Permission[]> = {
  // Publicar desde el editor pide además 'review' (quien aprueba publica; 09b FP2, paso 7).
  admin: ['review', 'undo', 'pause', 'settings', 'team', 'load_sheet', 'edit_pages'],
  // Edición también sube hojas (ronda 11A; pendiente de confirmar con el equipo, PENDIENTES §21).
  editor: ['review', 'undo', 'pause', 'load_sheet', 'edit_pages'],
};

export const can = (role: Role, permission: Permission) => byRole[role].includes(permission);
