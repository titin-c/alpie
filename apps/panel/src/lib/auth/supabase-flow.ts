/**
 * Pasos de la entrada con Supabase Auth (usuario, 13-12-2026, opción A): contraseña y después el
 * código de la app de autenticación (TOTP), obligatorio. Sin Next ni cookies, para probarlos con un
 * cliente simulado (supabase-flow.test.ts); actions.ts los llama con el cliente real. Ningún mensaje
 * dice si el correo existe: un fallo de contraseña o de código da siempre el mismo aviso.
 */
type AuthError = { message: string; code?: string } | null;
type Factor = { id: string; factor_type: string; status: string };

export type AuthClient = {
  auth: {
    signInWithPassword(input: { email: string; password: string }): Promise<{ error: AuthError }>;
    signOut(): Promise<{ error: AuthError }>;
    mfa: {
      listFactors(): Promise<{ data: { all: Factor[] } | null; error: AuthError }>;
      challengeAndVerify(input: { factorId: string; code: string }): Promise<{ error: AuthError }>;
      unenroll(input: { factorId: string }): Promise<{ error: AuthError }>;
      enroll(input: { factorType: 'totp'; friendlyName?: string }): Promise<{
        data: { id: string; totp: { qr_code: string; secret: string } } | null;
        error: AuthError;
      }>;
    };
  };
};

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}$/;
const CODE = /^\d{6}$/;
export const PASSWORD_MAX = 200;

export type SignInResult = '/login/codigo' | '/login/alta' | '/login?error=credenciales';

export async function signInStep(
  client: AuthClient,
  email: unknown,
  password: unknown,
): Promise<SignInResult> {
  if (typeof email !== 'string' || typeof password !== 'string') return '/login?error=credenciales';
  const cleanEmail = email.trim().toLowerCase();
  if (!EMAIL.test(cleanEmail) || !password || password.length > PASSWORD_MAX) {
    return '/login?error=credenciales';
  }
  const { error } = await client.auth.signInWithPassword({ email: cleanEmail, password });
  if (error) return '/login?error=credenciales';
  return (await verifiedTotp(client)) ? '/login/codigo' : '/login/alta';
}

/** El primer factor TOTP verificado de la persona, o null (entonces toca darlo de alta). */
export async function verifiedTotp(client: AuthClient): Promise<string | null> {
  const { data, error } = await client.auth.mfa.listFactors();
  if (error || !data) return null;
  return data.all.find((f) => f.factor_type === 'totp' && f.status === 'verified')?.id ?? null;
}

export type CodeResult = '/' | '/login/codigo?error=codigo' | '/login/alta?error=codigo';

/**
 * Código de 6 cifras. En el alta, el factor es el recién creado (factorId del formulario; Supabase
 * comprueba que es de esta persona); al entrar, el ya verificado.
 */
export async function verifyStep(
  client: AuthClient,
  code: unknown,
  enrolFactorId?: unknown,
): Promise<CodeResult> {
  const enrolling = typeof enrolFactorId === 'string' && enrolFactorId.length > 0;
  const failed = enrolling ? '/login/alta?error=codigo' : '/login/codigo?error=codigo';
  const clean = typeof code === 'string' ? code.replace(/\s/g, '') : '';
  if (!CODE.test(clean)) return failed;
  const factorId = enrolling ? (enrolFactorId as string) : await verifiedTotp(client);
  if (!factorId) return '/login/alta?error=codigo';
  const { error } = await client.auth.mfa.challengeAndVerify({ factorId, code: clean });
  return error ? failed : '/';
}

/**
 * Alta del segundo factor: solo si aún no tiene uno verificado (si lo tiene, hay que dar el código; con
 * solo la contraseña no se puede añadir otro). Quita los intentos de alta sin terminar y crea uno nuevo.
 */
export async function enrolStep(client: AuthClient) {
  const { data, error } = await client.auth.mfa.listFactors();
  if (error || !data) return { kind: 'error' as const };
  if (data.all.some((f) => f.factor_type === 'totp' && f.status === 'verified')) {
    return { kind: 'has_factor' as const };
  }
  for (const f of data.all.filter((f) => f.factor_type === 'totp' && f.status !== 'verified')) {
    await client.auth.mfa.unenroll({ factorId: f.id });
  }
  const enrolled = await client.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Panel' });
  if (enrolled.error || !enrolled.data) return { kind: 'error' as const };
  return {
    kind: 'enrol' as const,
    factorId: enrolled.data.id,
    qrCode: enrolled.data.totp.qr_code,
    secret: enrolled.data.totp.secret,
  };
}
