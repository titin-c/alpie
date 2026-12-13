import type { PanelSource } from './panel-source';

/**
 * Fuente real del panel (Supabase, clave de servicio, solo servidor). Sin programar hasta que exista
 * el proyecto de Supabase y las tablas de equipo y revisión (PENDIENTES §16). Falla de forma
 * explícita para no enseñar una cola vacía como si fuera real.
 */
function notReady(): never {
  throw new Error(
    'La fuente Supabase del panel aún no está programada: quita NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY para usar los datos de ejemplo.',
  );
}

export const supabasePanelSource: PanelSource = {
  listTeam: async () => notReady(),
  getMember: async () => notReady(),
  listQueue: async () => notReady(),
  countOpenQueue: async () => notReady(),
  getQueueItem: async () => notReady(),
  approve: async () => notReady(),
  requestChanges: async () => notReady(),
  discard: async () => notReady(),
  edit: async () => notReady(),
  listProducts: async () => notReady(),
  getProductsByIds: async () => notReady(),
  countAmazonOffers: async () => notReady(),
  listPages: async () => notReady(),
  getPagesByIds: async () => notReady(),
  listChanges: async () => notReady(),
  undo: async () => notReady(),
  undoBatch: async () => notReady(),
  getSettings: async () => notReady(),
  updateSettings: async () => notReady(),
  setRole: async () => notReady(),
  listSystemAlerts: async () => notReady(),
  getDailySummary: async () => notReady(),
  getAutoPublication: async () => notReady(),
};
