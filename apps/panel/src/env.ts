/** Configuración del panel desde variables de entorno (nunca en el repositorio). */
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

/** El acceso solo existe si Supabase está configurado; si no, nadie entra (falla cerrado). */
export const authConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
