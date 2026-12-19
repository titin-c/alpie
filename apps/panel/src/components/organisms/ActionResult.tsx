import { useTranslations } from 'next-intl';
import { SubmitButton } from '@/components/atoms/SubmitButton';
import { StatusMessage } from '@/components/molecules/StatusMessage';
import { undoChange } from '@/lib/data/undo-actions';

export type ResultParams = {
  hecho?: string;
  asunto?: string;
  cambio?: string;
  error?: string;
  detalle?: string;
};

const DONE = [
  'approve',
  'request_changes',
  'discard',
  'edit',
  // Editor de páginas (ronda 12).
  'save',
  'submit_review',
  'publish',
  'discard_draft',
] as const;
const ERRORS = [
  'not_found',
  'not_open',
  'blocked_by_checks',
  'empty_comment',
  'invalid_value',
  'last_admin',
  'undo_conflict',
  'already_undone',
  'not_undoable',
  'version_conflict',
  'not_editable',
  'no_changes',
  'keyword_taken',
  // Desde el editor: no se envió ni publicó, pero lo escrito quedó como borrador.
  'blocked_saved',
  'keyword_taken_saved',
] as const;

/**
 * Resultado de la última acción, con "Deshacer" al lado (09b FP1: "Publicada" con "Deshacer"). Se
 * pinta en el servidor a partir de la URL: funciona sin JavaScript.
 */
export function ActionResult({ params, returnTo }: { params: ResultParams; returnTo: string }) {
  const t = useTranslations('Review');
  const tc = useTranslations('Changes');
  if (params.error && (ERRORS as readonly string[]).includes(params.error)) {
    return (
      <StatusMessage tone="error">
        {t(`errors.${params.error as (typeof ERRORS)[number]}`, { detail: params.detalle ?? '' })}
      </StatusMessage>
    );
  }
  if (params.hecho === 'undo') {
    return <StatusMessage>{tc('done', { subject: params.asunto ?? '' })}</StatusMessage>;
  }
  if (!params.hecho || !(DONE as readonly string[]).includes(params.hecho)) return null;
  return (
    <StatusMessage
      action={
        params.cambio && (
          <form action={undoChange}>
            <input type="hidden" name="changeId" value={params.cambio} />
            <input type="hidden" name="subject" value={params.asunto ?? ''} />
            <input type="hidden" name="returnTo" value={returnTo} />
            <SubmitButton variant="secondary" size="sm">
              {t('undo')}
            </SubmitButton>
          </form>
        )
      }
    >
      {t(`done.${params.hecho as (typeof DONE)[number]}`, { subject: params.asunto ?? '' })}
    </StatusMessage>
  );
}
