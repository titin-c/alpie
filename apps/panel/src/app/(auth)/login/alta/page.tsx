import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { TextField } from '@repo/ui/text-field';
import { PageTitle } from '@/components/atoms/PageTitle';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import { StatusMessage } from '@/components/molecules/StatusMessage';
import { getAuthMode } from '@/lib/auth/mode';
import { signOut, verifyTotpCode } from '@/lib/auth/actions';
import { supabaseServerClient } from '@/lib/auth/supabase-client';
import { enrolStep, type AuthClient } from '@/lib/auth/supabase-flow';

export const metadata: Metadata = { title: 'Configurar el código de acceso' };
// Cada visita crea un alta nueva (con su QR): nunca en caché.
export const dynamic = 'force-dynamic';

/**
 * Primera entrada: dar de alta la app de autenticación (obligatoria para todo el equipo). Solo con
 * la contraseña ya comprobada (el proxy lo exige) y si aún no hay una app verificada.
 */
export default async function EnrolPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (getAuthMode() !== 'supabase') redirect('/login');
  const t = await getTranslations('Login');
  const { error } = await searchParams;
  const store = await cookies();
  const client = supabaseServerClient({ getAll: () => store.getAll() }) as unknown as AuthClient;
  const step = await enrolStep(client);
  if (step.kind === 'has_factor') redirect('/login/codigo');
  return (
    <div className="flex max-w-measure flex-col gap-6">
      <PageTitle>{t('enrolTitle')}</PageTitle>
      {step.kind === 'error' ? (
        <StatusMessage tone="error">{t('enrolError')}</StatusMessage>
      ) : (
        <>
          <ol className="m-0 flex flex-col gap-2 pl-5 text-md font-light">
            <li>{t('enrolStep1')}</li>
            <li>{t('enrolStep2')}</li>
            <li>{t('enrolStep3')}</li>
          </ol>
          {/* QR en SVG generado por Supabase Auth (data: URL, sin peticiones a terceros). */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={step.qrCode}
            alt={t('enrolQrAlt')}
            width={192}
            height={192}
            className="border border-divider"
          />
          <p className="m-0 text-sm font-light">
            {t('enrolSecret')} <code className="break-all font-medium">{step.secret}</code>
          </p>
          <form action={verifyTotpCode} className="flex flex-col gap-2">
            <input type="hidden" name="factorId" value={step.factorId} />
            <TextField
              id="code"
              name="code"
              label={t('code')}
              hint={t('codeHint')}
              error={error === 'codigo' ? t('enrolCodeError') : undefined}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 ]{6,7}"
              maxLength={7}
              required
            />
            <div>
              <SubmitButton>{t('enrolConfirm')}</SubmitButton>
            </div>
          </form>
        </>
      )}
      <form action={signOut}>
        <SubmitButton variant="secondary">{t('cancel')}</SubmitButton>
      </form>
    </div>
  );
}
