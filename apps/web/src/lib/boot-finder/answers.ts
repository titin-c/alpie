/**
 * Respuestas del asistente "Encuentra tu bota" (02-ux F5): 4 preguntas; la talla va después, en la
 * ficha. Valores cortos y estables: viajan en la URL del resultado y se guardan en el navegador.
 */
export const QUESTIONS = {
  who: ['nino', 'mujer', 'hombre'],
  field: ['ag', 'fg', 'tierra', 'pista', 'varios', 'nose'],
  budget: ['30', '50', '100', 'mas', 'sin'],
  laces: ['si', 'no', 'con', 'sin', 'igual'],
} as const;

export type QuestionKey = keyof typeof QUESTIONS;
export type Answers = { [K in QuestionKey]?: (typeof QUESTIONS)[K][number] };
export type CompleteAnswers = Required<Answers>;

export const QUESTION_ORDER: QuestionKey[] = ['who', 'field', 'budget', 'laces'];

/**
 * Preguntas que se hacen: sin precios válidos en la web, la de presupuesto no (usuario, 14-12-2026;
 * price-gate.ts): no se puede filtrar por gasto sin precios. Vuelve sola cuando los haya.
 */
export const questionOrder = (withBudget: boolean): QuestionKey[] =>
  withBudget ? QUESTION_ORDER : QUESTION_ORDER.filter((key) => key !== 'budget');

/** Sin la pregunta de presupuesto, la respuesta es "No tengo un límite" (no filtra por gasto). */
export const withoutBudgetQuestion = (answers: Answers): Answers => ({ ...answers, budget: 'sin' });

/** Parámetro de la URL de cada pregunta (en castellano: la URL es pública). */
export const PARAM: Record<QuestionKey, string> = {
  who: 'quien',
  field: 'campo',
  budget: 'gasto',
  laces: 'cordones',
};

/** Opciones de la pregunta 4 según quién juega: niños, "¿se ata los cordones?"; adultos, "¿con o sin?". */
export const lacesOptions = (who: Answers['who']) =>
  who === 'nino' ? (['si', 'no', 'igual'] as const) : (['con', 'sin', 'igual'] as const);

const isValue = <K extends QuestionKey>(key: K, value: unknown): value is Answers[K] =>
  typeof value === 'string' && (QUESTIONS[key] as readonly string[]).includes(value);

/** Respuestas válidas de un objeto cualquiera (URL o navegador); lo que no encaja se descarta. */
export function readAnswers(get: (param: string) => string | null | undefined): Answers {
  const answers: Answers = {};
  for (const key of QUESTION_ORDER) {
    const value = get(PARAM[key]);
    if (isValue(key, value)) (answers as Record<string, string>)[key] = value as string;
  }
  if (answers.laces && !(lacesOptions(answers.who) as readonly string[]).includes(answers.laces)) {
    delete answers.laces;
  }
  return answers;
}

export const isComplete = (
  answers: Answers,
  order: readonly QuestionKey[] = QUESTION_ORDER,
): answers is CompleteAnswers => order.every((key) => answers[key] !== undefined);

/** Búsqueda de la URL del resultado (`?quien=…&campo=…&gasto=…&cordones=…`). */
export function answersQuery(answers: Answers): Record<string, string> {
  const query: Record<string, string> = {};
  for (const key of QUESTION_ORDER) {
    const value = answers[key];
    if (value) query[PARAM[key]] = value;
  }
  return query;
}

/** Cuántas preguntas seguidas, desde la primera, están respondidas. */
export const answeredCount = (answers: Answers, order: readonly QuestionKey[] = QUESTION_ORDER) => {
  const index = order.findIndex((key) => answers[key] === undefined);
  return index === -1 ? order.length : index;
};
