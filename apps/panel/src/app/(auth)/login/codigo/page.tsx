import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { TextField } from '@repo/ui/text-field';
import { PageTitle } from '@/components/atoms/PageTitle';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import { getAuthMode } from '@/lib/auth/mode';
import { signOut, verifyTotpCode } from '@/lib/auth/actions';

export const metadata: Metadata = { title: 'Código de acceso' };
// Depende del modo de acceso y de la sesión de cada petición: nunca prerenderizada.
export const dynamic = 'force-dynamic';

/** Paso 2 de la entrada: el código de la app de autenticación (obligatorio; aal2). */
export default async function CodePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (getAuthMode() !== 'supabase') redirect('/login');
  const t = await getTranslations('Login');
  const { error } = await searchParams;
  return (
    <div className="flex max-w-measure flex-col gap-6">
      <PageTitle>{t('codeTitle')}</PageTitle>
      <p className="m-0 text-md font-light">{t('codeIntro')}</p>
      <form action={verifyTotpCode} className="flex flex-col gap-2">
        <TextField
          id="code"
          name="code"
          label={t('code')}
          hint={t('codeHint')}
          error={error === 'codigo' ? t('codeError') : undefined}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]{6,7}"
          maxLength={7}
          required
          autoFocus
        />
        <div>
          <SubmitButton>{t('enter')}</SubmitButton>
        </div>
      </form>
      <form action={signOut}>
        <SubmitButton variant="secondary">{t('cancel')}</SubmitButton>
      </form>
    </div>
  );
}
