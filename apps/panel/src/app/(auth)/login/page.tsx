import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { TextField } from '@repo/ui/text-field';
import { PageTitle } from '@/components/atoms/PageTitle';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import { StatusMessage } from '@/components/molecules/StatusMessage';
import { getAuthMode } from '@/lib/auth/mode';
import { getPanelSource } from '@/lib/data/panel-source';
import { signInWithExampleProfile, signInWithPassword } from '@/lib/auth/actions';
import { PASSWORD_MAX } from '@/lib/auth/supabase-flow';

export const metadata: Metadata = { title: 'Entrar' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ salida?: string; error?: string }>;
}) {
  const t = await getTranslations('Login');
  const tc = await getTranslations('Common');
  const mode = getAuthMode();
  const { salida, error } = await searchParams;
  return (
    <div className="flex max-w-measure flex-col gap-6">
      <PageTitle>{t('title')}</PageTitle>
      {salida && <StatusMessage>{t('signedOut')}</StatusMessage>}
      {mode === 'supabase' && (
        <form action={signInWithPassword} className="flex flex-col gap-2" noValidate={false}>
          {error === 'credenciales' && (
            <StatusMessage tone="error">{t('credentialsError')}</StatusMessage>
          )}
          <TextField
            id="email"
            name="email"
            type="email"
            label={t('email')}
            autoComplete="username"
            required
            maxLength={320}
          />
          <TextField
            id="password"
            name="password"
            type="password"
            label={t('password')}
            autoComplete="current-password"
            required
            maxLength={PASSWORD_MAX}
          />
          <div>
            <SubmitButton>{t('continue')}</SubmitButton>
          </div>
          <p className="m-0 text-sm font-light">{t('secondFactorNote')}</p>
        </form>
      )}
      {mode === 'example' && (
        <>
          <p className="m-0 text-md font-light">{t('exampleIntro')}</p>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {(await getPanelSource().listTeam())
              .filter((member) => member.active)
              .map((member) => (
                <li key={member.id}>
                  <form action={signInWithExampleProfile}>
                    <input type="hidden" name="profile" value={member.id} />
                    <SubmitButton variant="secondary">
                      {t('enterAs', { name: member.name, role: tc(`roles.${member.role}`) })}
                    </SubmitButton>
                  </form>
                </li>
              ))}
          </ul>
        </>
      )}
      {mode === 'closed' && <p className="m-0 text-md font-light">{t('closed')}</p>}
    </div>
  );
}
