import { describe, expect, it } from 'vitest';
import { exampleProfileFrom } from './example-auth';
import { getAuthMode } from './mode';
import { can } from './permissions';

const env = (vars: Record<string, string>) => vars as unknown as NodeJS.ProcessEnv;
const cookies = (value?: string) => ({
  get: (name: string) => (name === 'panel-example-profile' && value ? { value } : undefined),
});

describe('getAuthMode', () => {
  it('perfiles de ejemplo solo en desarrollo y sin Supabase', () => {
    expect(getAuthMode(env({ NODE_ENV: 'development' }))).toBe('example');
  });
  it('producción sin Supabase: cerrado (nadie entra)', () => {
    expect(getAuthMode(env({ NODE_ENV: 'production' }))).toBe('closed');
    expect(getAuthMode(env({ NODE_ENV: 'test' }))).toBe('closed');
    expect(getAuthMode(env({}))).toBe('closed');
  });
  it('con Supabase (las dos variables): Supabase, también en desarrollo', () => {
    const supa = {
      NEXT_PUBLIC_SUPABASE_URL: 'https://x.example',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'k',
    };
    expect(getAuthMode(env({ ...supa, NODE_ENV: 'development' }))).toBe('supabase');
    expect(getAuthMode(env({ ...supa, NODE_ENV: 'production' }))).toBe('supabase');
  });
  it('con media configuración de Supabase, nunca la entrada de ejemplo en producción', () => {
    expect(
      getAuthMode(env({ NEXT_PUBLIC_SUPABASE_URL: 'https://x.example', NODE_ENV: 'production' })),
    ).toBe('closed');
  });
});

describe('exampleProfileFrom', () => {
  it('lee el perfil elegido solo en desarrollo', () => {
    expect(exampleProfileFrom(cookies('ejemplo-edicion'), env({ NODE_ENV: 'development' }))).toBe(
      'ejemplo-edicion',
    );
    expect(
      exampleProfileFrom(cookies('ejemplo-edicion'), env({ NODE_ENV: 'production' })),
    ).toBeNull();
  });
  it('perfiles desconocidos o sin cookie: sin sesión', () => {
    expect(exampleProfileFrom(cookies('otro'), env({ NODE_ENV: 'development' }))).toBeNull();
    expect(exampleProfileFrom(cookies(), env({ NODE_ENV: 'development' }))).toBeNull();
  });
});

describe('permisos (09b §3)', () => {
  it('Edición revisa, deshace y pausa; no toca límites ni equipo', () => {
    expect(can('editor', 'review')).toBe(true);
    expect(can('editor', 'undo')).toBe(true);
    expect(can('editor', 'pause')).toBe(true);
    expect(can('editor', 'settings')).toBe(false);
    expect(can('editor', 'team')).toBe(false);
  });
  it('Administración lo hace todo', () => {
    for (const p of ['review', 'undo', 'pause', 'settings', 'team'] as const) {
      expect(can('admin', p)).toBe(true);
    }
  });
});
