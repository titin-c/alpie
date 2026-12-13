import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { PageTitle } from '@/components/atoms/PageTitle';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import { StatusMessage } from '@/components/molecules/StatusMessage';
import { getAuthMode } from '@/lib/auth/mode';
import { exampleTeam } from '@/lib/data/example-data';
import { signInWithExampleProfile } from '@/lib/auth/actions';

export const metadata: Metadata = { title: 'Entrar' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ salida?: string }>;
}) {
  const t = await getTranslations('Login');
  const tc = await getTranslations('Common');
  const mode = getAuthMode();
  const { salida } = await searchParams;
  return (
    <div className="flex max-w-measure flex-col gap-6">
      <PageTitle>{t('title')}</PageTitle>
      {salida && <StatusMessage>{t('signedOut')}</StatusMessage>}
      {mode === 'example' ? (
        <>
          <p className="m-0 text-md font-light">{t('exampleIntro')}</p>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {exampleTeam.map((member) => (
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
      ) : (
        <p className="m-0 text-md font-light">
          {t(mode === 'supabase' ? 'supabasePending' : 'closed')}
        </p>
      )}
    </div>
  );
}
