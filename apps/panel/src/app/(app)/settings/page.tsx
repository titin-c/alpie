import { Warning } from '@phosphor-icons/react/dist/ssr/Warning';
import { DataTable } from '@repo/ui/data-table';
import { Icon } from '@repo/ui/icon';
import { InlineAlert } from '@repo/ui/inline-alert';
import { SelectField, TextField } from '@repo/ui/text-field';
import { brand } from '@repo/brand/brand';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Example } from '@/components/atoms/Example';
import { PageTitle } from '@/components/atoms/PageTitle';
import { SectionTitle } from '@/components/atoms/SectionTitle';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import { StatusMessage } from '@/components/molecules/StatusMessage';
import { can } from '@/lib/auth/permissions';
import { requireUser } from '@/lib/auth/session';
import { getAuthMode } from '@/lib/auth/mode';
import { getPanelSource, getPanelSourceName } from '@/lib/data/panel-source';
import {
  changeRole,
  resetExampleData,
  saveLimits,
  setAmazonEnrolled,
  togglePause,
} from './actions';

export const metadata: Metadata = { title: 'Ajustes' };

type Search = { hecho?: string; error?: string; detalle?: string };

/**
 * Ajustes (09b §4): límite diario de fichas, umbral de pausa por alertas, pausas y equipo. Edición
 * solo pausa y reanuda; Administración cambia límites y roles (09b §3).
 */
export default async function SettingsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const t = await getTranslations('Settings');
  const tc = await getTranslations('Common');
  const user = await requireUser();
  const { hecho, error, detalle } = await searchParams;
  const source = getPanelSource();
  const [settings, team] = await Promise.all([source.getSettings(), source.listTeam()]);
  const mayEdit = can(user.role, 'settings');
  const isExample = (key: 'dailyLimit' | 'alertPauseThreshold') =>
    settings.exampleValues.includes(key);
  const fieldError = (key: string) =>
    error === 'invalid_number' && detalle === key ? t('invalidNumber') : undefined;

  const pauseForm = (which: 'auto' | 'agent', paused: boolean) => (
    <form action={togglePause} className="flex flex-col gap-2">
      <input type="hidden" name="which" value={which} />
      <input type="hidden" name="value" value={String(!paused)} />
      <p className="m-0 text-sm">
        {which === 'auto'
          ? t(paused ? 'autoPaused' : 'autoRunning')
          : t(paused ? 'agentPaused' : 'agentRunning')}
      </p>
      <SubmitButton variant="secondary" className="self-start">
        {which === 'auto'
          ? t(paused ? 'resumeAuto' : 'pauseAuto')
          : t(paused ? 'resumeAgent' : 'pauseAgent')}
      </SubmitButton>
    </form>
  );

  return (
    <>
      <PageTitle>{t('title')}</PageTitle>
      {hecho === 'settings' && <StatusMessage>{t('saved')}</StatusMessage>}
      {hecho === 'role' && <StatusMessage>{t('roleSaved')}</StatusMessage>}
      {hecho === 'amazon' && <StatusMessage>{t('amazon.saved')}</StatusMessage>}
      {hecho === 'reset' && <StatusMessage>{t('resetDone')}</StatusMessage>}
      {error === 'last_admin' && <StatusMessage tone="error">{t('lastAdmin')}</StatusMessage>}

      <section aria-labelledby="publicacion" className="flex max-w-measure flex-col gap-4">
        <SectionTitle id="publicacion">{t('publication')}</SectionTitle>
        {mayEdit ? (
          <form action={saveLimits} className="flex flex-col gap-2">
            {(['dailyLimit', 'alertPauseThreshold'] as const).map((key) => (
              <TextField
                key={key}
                id={key}
                name={key}
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                required
                label={t(key)}
                hint={
                  <>
                    {t(`${key}Hint`)}
                    {isExample(key) && (
                      <span className="mt-1 block">
                        <Example />
                        {t('exampleValue')}
                      </span>
                    )}
                  </>
                }
                error={fieldError(key)}
                defaultValue={settings[key]}
                className="max-w-search"
              />
            ))}
            <SubmitButton className="self-start">{t('save')}</SubmitButton>
          </form>
        ) : (
          <>
            <p className="m-0 text-sm">
              {t('dailyLimit')}: <strong className="tabular">{settings.dailyLimit}</strong>
              {isExample('dailyLimit') && <Example />}
            </p>
            <p className="m-0 text-sm">
              {t('alertPauseThreshold')}:{' '}
              <strong className="tabular">{settings.alertPauseThreshold}</strong>
              {isExample('alertPauseThreshold') && <Example />}
            </p>
            <p className="m-0 text-xs font-normal">{t('editorOnlyPause')}</p>
          </>
        )}
      </section>

      <section aria-labelledby="pausas" className="flex max-w-measure flex-col gap-6">
        <SectionTitle id="pausas">{t('pauses')}</SectionTitle>
        {pauseForm('auto', settings.autoPublicationPausedByPerson)}
        {pauseForm('agent', settings.agentPaused)}
        <p className="m-0 text-sm">{t('agentWeeklyLimit', { count: settings.agentWeeklyLimit })}</p>
      </section>

      <section aria-labelledby="amazon" className="flex max-w-measure flex-col gap-4">
        <SectionTitle id="amazon">{t('amazon.title')}</SectionTitle>
        <p className="m-0 text-sm">{t('amazon.intro')}</p>
        <dl className="m-0 flex flex-col gap-3 text-sm">
          <div>
            <dt className="font-semibold">{t('amazon.databaseLabel')}</dt>
            <dd className="m-0">
              {t(settings.amazonAssociatesEnrolled ? 'amazon.databaseOn' : 'amazon.databaseOff')}
            </dd>
          </div>
          <div>
            <dt className="font-semibold">{t('amazon.brandLabel')}</dt>
            <dd className="m-0">
              {t(brand.amazonAssociatesEnrolled ? 'amazon.brandOn' : 'amazon.brandOff')}
            </dd>
          </div>
        </dl>
        {settings.amazonAssociatesEnrolled !== brand.amazonAssociatesEnrolled && (
          <InlineAlert icon={<Icon icon={Warning} />}>{t('amazon.mismatch')}</InlineAlert>
        )}
        {mayEdit ? (
          <form action={setAmazonEnrolled} className="flex flex-col gap-2">
            <input type="hidden" name="value" value={String(!settings.amazonAssociatesEnrolled)} />
            <p className="m-0 text-xs font-normal">
              {t(settings.amazonAssociatesEnrolled ? 'amazon.turnOffHint' : 'amazon.turnOnHint')}
            </p>
            <SubmitButton variant="secondary" className="self-start">
              {t(settings.amazonAssociatesEnrolled ? 'amazon.turnOff' : 'amazon.turnOn')}
            </SubmitButton>
          </form>
        ) : (
          <p className="m-0 text-xs font-normal">{t('amazon.adminOnly')}</p>
        )}
      </section>

      {getAuthMode() === 'example' && getPanelSourceName() === 'example' && (
        <form
          action={resetExampleData}
          className="flex max-w-measure flex-col gap-2 border-t border-divider pt-6"
        >
          <p className="m-0 text-xs font-normal">{t('resetExampleHint')}</p>
          <SubmitButton variant="secondary" className="self-start">
            {t('resetExample')}
          </SubmitButton>
        </form>
      )}

      {can(user.role, 'team') && (
        <section aria-labelledby="equipo" className="flex flex-col gap-4">
          <SectionTitle id="equipo">{t('team')}</SectionTitle>
          <DataTable
            id="tabla-equipo"
            caption={t('teamCaption')}
            captionHidden
            columns={[t('teamColumns.person'), t('teamColumns.role'), t('teamColumns.change')]}
            rows={team.map((m) => ({
              key: m.id,
              header: (
                <>
                  <Example show={m.isExample} />
                  {m.name}
                </>
              ),
              cells: [
                tc(`roles.${m.role}`),
                <form key="rol" action={changeRole} className="flex flex-wrap items-start gap-2">
                  <input type="hidden" name="memberId" value={m.id} />
                  <SelectField
                    id={`rol-${m.id}`}
                    name="role"
                    label={t('changeRole', { name: m.name })}
                    defaultValue={m.role}
                    labelHidden
                  >
                    <option value="admin">{tc('roles.admin')}</option>
                    <option value="editor">{tc('roles.editor')}</option>
                  </SelectField>
                  <SubmitButton variant="secondary" className="mt-1">
                    {t('saveRole')}
                  </SubmitButton>
                </form>,
              ],
            }))}
          />
        </section>
      )}
    </>
  );
}
