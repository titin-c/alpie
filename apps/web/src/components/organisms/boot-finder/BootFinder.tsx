'use client';

import { CaretLeft } from '@phosphor-icons/react/dist/ssr/CaretLeft';
import { X } from '@phosphor-icons/react/dist/ssr/X';
import { Button } from '@repo/ui/button';
import { cx } from '@repo/ui/cx';
import { Icon } from '@repo/ui/icon';
import { iconButtonClassName, IconButton } from '@repo/ui/icon-button';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Link, useRouter } from '@/i18n/navigation';
import { useFinderAnswers } from '@/hooks/use-finder-answers';
import { trackId } from '@/lib/analytics/track-id';
import {
  type Answers,
  answeredCount,
  answersQuery,
  isComplete,
  lacesOptions,
  questionOrder,
  QUESTIONS,
  type QuestionKey,
  readAnswers,
} from '@/lib/boot-finder/answers';
import { FinderOption } from '../../molecules/FinderOption';

// El aviso (Radix Dialog) se descarga al acercarse a "Empezar de nuevo", no con la página.
const loadAlertDialog = () => import('@repo/ui/alert-dialog').then((m) => m.AlertDialog);
const AlertDialog = dynamic(loadAlertDialog, { ssr: false });
const preloadAlertDialog = () => void loadAlertDialog();

/** Pausa antes de pasar a la siguiente pregunta, para ver la opción marcada (02-ux F5). */
const ADVANCE_MS = 250;
const EXITS = new Set(['varios', 'nose', 'sin', 'igual']);
const HELPS = new Set(['field_ag', 'field_fg', 'field_tierra', 'field_pista', 'laces_no']);
const PREFIX: Record<QuestionKey, string> = {
  who: 'who',
  field: 'field',
  budget: 'budget',
  laces: 'laces',
};

/**
 * Asistente "Encuentra tu bota" (boceto 5, 02-ux F5): 4 preguntas de una en una, con "Pregunta
 * anterior" y "Salir"; progreso de 4 segmentos; al elegir, se anuncia y pasa sola a la siguiente.
 * Las respuestas se guardan en este navegador; al volver con preguntas a medias, "¿Seguir donde lo
 * dejaste?". Tras la cuarta, el resultado (`/encuentra-tu-bota/resultado/?…`, calculado en el
 * servidor). `?pregunta=N` (desde "Cambiar" del resultado, con sus respuestas) abre esa pregunta.
 */
export function BootFinder({ withBudget = true }: { withBudget?: boolean }) {
  return <BootFinderView params={useSearchParams()} withBudget={withBudget} />;
}

const NO_PARAMS = { get: () => null };

/**
 * Primera pregunta pintada en el servidor (16-wpo A2): `fallback` del Suspense de la página, con el
 * mismo HTML que el asistente sin parámetros. Sin ella, el HTML llegaba sin pregunta y el pie subía y
 * bajaba al hidratar (CLS 0,444).
 */
export function BootFinderFirstQuestion({ withBudget = true }: { withBudget?: boolean }) {
  return <BootFinderView params={NO_PARAMS} withBudget={withBudget} />;
}

function BootFinderView({
  params,
  withBudget,
}: {
  params: { get(name: string): string | null };
  /** Pregunta de presupuesto: solo con precios válidos en la web (usuario, 14-12-2026). */
  withBudget: boolean;
}) {
  const order = questionOrder(withBudget);
  const t = useTranslations('BootFinder');
  const router = useRouter();
  const { answers: stored, ready, save } = useFinderAnswers();
  const urlAnswers = readAnswers((param) => params.get(param));
  const requested = Number(params.get('pregunta'));
  const [draft, setDraft] = useState<Answers | null>(null);
  const [step, setStep] = useState<number | null>(
    requested >= 1 && requested <= order.length ? requested - 1 : null,
  );
  const [status, setStatus] = useState('');
  const [confirmRestart, setConfirmRestart] = useState(false);
  const restartButton = useRef<HTMLButtonElement>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  const answers = draft ?? (Object.keys(urlAnswers).length > 0 ? urlAnswers : stored);
  const count = answeredCount(stored, order);
  const resume = step === null && ready && count > 0;
  const current = step ?? 0;

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    // Foco en la pregunta al cambiar (no al cargar la página).
    if (moved.current) questionRef.current?.focus();
  }, [step]);

  const goTo = (next: number) => {
    moved.current = true;
    setStatus('');
    setStep(next);
  };

  const showResult = (final: Answers) => {
    router.push({ pathname: '/boot-finder/result', query: answersQuery(final) });
  };

  const choose = (key: QuestionKey, value: string, label: string) => {
    const next = { ...answers, [key]: value } as Answers;
    if (
      key === 'who' &&
      next.laces &&
      !(lacesOptions(next.who) as readonly string[]).includes(next.laces)
    ) {
      delete next.laces;
    }
    setDraft(next);
    save(answersQuery(next));
    setStatus(t('chosen', { option: label }));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (current < order.length - 1) goTo(current + 1);
      else if (isComplete(next, order)) showResult(next);
      else goTo(answeredCount(next, order));
    }, ADVANCE_MS);
  };

  if (resume) {
    return (
      <section aria-labelledby="finder-resume-title" className="mt-6">
        <h2
          id="finder-resume-title"
          className="m-0 text-page-title font-semibold uppercase tracking-display lg:text-title-lg"
        >
          {t('resumeTitle')}
        </h2>
        <p className="mt-2 mb-6">{t('resumeText', { count, total: order.length })}</p>
        <div role="group" aria-labelledby="finder-resume-title" className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            onClick={() => (isComplete(stored, order) ? showResult(stored) : goTo(count))}
            data-track-id={trackId('boot-finder-resume', 'continue')}
          >
            {t('resumeContinue')}
          </Button>
          {/* Ronda 6, respuesta 2 A: antes de borrar, el aviso "¿Empezar de nuevo?" (boceto 5). */}
          <Button
            ref={restartButton}
            variant="secondary"
            aria-haspopup="dialog"
            onPointerEnter={preloadAlertDialog}
            onFocus={preloadAlertDialog}
            onClick={() => setConfirmRestart(true)}
            data-track-id={trackId('boot-finder-resume', 'restart')}
          >
            {t('resumeRestart')}
          </Button>
        </div>
        {confirmRestart && (
          <AlertDialog
            open
            onOpenChange={setConfirmRestart}
            title={t('restartTitle')}
            description={t('restartText')}
            cancelLabel={t('restartCancel')}
            confirmLabel={t('restartConfirm')}
            returnFocusRef={restartButton}
            trackZone="boot-finder-restart"
            onConfirm={() => {
              save({});
              setDraft({});
              goTo(0);
            }}
          />
        )}
      </section>
    );
  }

  const key = order[current]!;
  const values: readonly string[] = key === 'laces' ? lacesOptions(answers.who) : QUESTIONS[key];
  const question =
    key === 'laces' ? t(answers.who === 'nino' ? 'q_laces_kids' : 'q_laces_adult') : t(`q_${key}`);
  const help = key === 'who' || key === 'field' ? t(`q_${key}_help`) : null;

  return (
    <div className="mt-4">
      <div className="flex min-h-touch items-center justify-between">
        {current > 0 ? (
          <IconButton
            label={t('back')}
            onClick={() => goTo(current - 1)}
            data-track-id={trackId('boot-finder', 'back')}
          >
            <Icon icon={CaretLeft} size="lg" />
          </IconButton>
        ) : (
          <span />
        )}
        <Link
          href="/"
          aria-label={t('exit')}
          data-track-id={trackId('boot-finder', 'exit')}
          className={iconButtonClassName()}
        >
          <Icon icon={X} size="lg" />
        </Link>
      </div>
      <div
        aria-hidden="true"
        className={cx('mt-2 grid gap-1', order.length === 4 ? 'grid-cols-4' : 'grid-cols-3')}
      >
        {order.map((q, i) => (
          <span
            key={q}
            className={cx(
              'h-1',
              i < current ? 'bg-text' : i === current ? 'bg-accent-ui' : 'bg-divider',
            )}
          />
        ))}
      </div>
      {/* "Pregunta 2 de 4" se oye al llegar a la pregunta (14-accessibility M2). */}
      <p id="finder-progress" className="mt-2 mb-0 text-xs text-text-meta">
        {t('progress', { current: current + 1, total: order.length })}
      </p>
      <h2
        ref={questionRef}
        tabIndex={-1}
        aria-describedby="finder-progress"
        className="mt-4 mb-0 text-page-title font-semibold uppercase tracking-display focus:outline-none focus-visible:focus-control lg:text-title-lg"
      >
        {question}
      </h2>
      {help && <p className="mt-2 mb-0 max-w-measure text-sm text-text-secondary">{help}</p>}
      <ul className="mt-6 mb-0 flex list-none flex-col gap-2 p-0">
        {values.map((value) => {
          const id = `${PREFIX[key]}_${value}`;
          const label = t(id);
          return (
            <li key={value}>
              <FinderOption
                label={label}
                help={HELPS.has(id) ? t(`${id}_help`) : undefined}
                exit={EXITS.has(value)}
                pressed={answers[key] === value}
                onClick={() => choose(key, value, label)}
                data-track-id={trackId('boot-finder-option', id)}
              />
            </li>
          );
        })}
      </ul>
      <p role="status" className="sr-only">
        {status}
      </p>
    </div>
  );
}
