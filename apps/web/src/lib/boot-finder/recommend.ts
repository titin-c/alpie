import type { BootFinderProduct } from '@repo/db/catalog-types';
import type { CompleteAnswers } from './answers';

export type Surface = 'ag' | 'fg' | 'tf' | 'ic';
export const SURFACES: Surface[] = ['ag', 'fg', 'tf', 'ic'];

/** Por qué entra una bota que no cumple todo (02-ux F5, relajación). */
export type Relaxation = 'budget' | 'laces' | null;
export type Pick = { product: BootFinderProduct; relaxed: Relaxation };
export type SurfaceResult = { surface: Surface; picks: Pick[] };

export const RESULT_SIZE = 3;
const BUDGET_STEPS = ['30', '50', '100'] as const;

const surfaceOf = (field: CompleteAnswers['field']): Surface | null =>
  field === 'ag'
    ? 'ag'
    : field === 'fg'
      ? 'fg'
      : field === 'tierra'
        ? 'tf'
        : field === 'pista'
          ? 'ic'
          : null;

const audienceOk = (p: BootFinderProduct, who: CompleteAnswers['who']) => {
  const audience = p.filterValues.audience ?? [];
  return who === 'nino'
    ? audience.includes('girl') || audience.includes('boy')
    : audience.includes('adult');
};

const surfaceOk = (p: BootFinderProduct, surface: Surface) =>
  (p.filterValues.surface ?? []).includes(surface) &&
  // Pista: zapatillas de fútbol sala, no botas de tacos (02-ux F5).
  (surface === 'ic' ? p.family === 'futsal' : p.family === 'boots');

/** Gasto: con límite, solo precios válidos dentro del tramo (CLAUDE.md, precio válido). */
const budgetOk = (p: BootFinderProduct, budget: string | null) =>
  budget === null || (p.filterValues.maxPrice ?? []).includes(budget);

const lacesOk = (p: BootFinderProduct, laces: CompleteAnswers['laces']) => {
  const closure = p.filterValues.closure ?? [];
  switch (laces) {
    case 'no':
      return closure.includes('velcro') || closure.includes('laceless');
    case 'con':
      return closure.includes('laces');
    case 'sin':
      return closure.includes('laceless');
    default:
      return true;
  }
};

/** Tope de gasto de la respuesta; "Más de 100 €" y "No tengo un límite", sin tope. */
const budgetLimit = (budget: CompleteAnswers['budget']) =>
  budget === 'mas' || budget === 'sin' ? null : budget;

/**
 * Hasta 3 botas para un tipo de campo, en el orden editorial. Si no llegan a 3: primero se sube al
 * tramo de gasto siguiente (y se dice), después se deja de lado la pregunta 4 (cordones). Nunca se
 * cambia quién juega ni el campo (02-ux F5).
 */
export function recommendFor(
  products: readonly BootFinderProduct[],
  answers: CompleteAnswers,
  surface: Surface,
): Pick[] {
  const base = products.filter((p) => audienceOk(p, answers.who) && surfaceOk(p, surface));
  const picks: Pick[] = [];
  const add = (match: (p: BootFinderProduct) => boolean, relaxed: Relaxation) => {
    for (const product of base) {
      if (picks.length >= RESULT_SIZE) return;
      if (picks.some((pick) => pick.product.id === product.id)) continue;
      if (match(product)) picks.push({ product, relaxed });
    }
  };
  const limit = budgetLimit(answers.budget);
  add((p) => budgetOk(p, limit) && lacesOk(p, answers.laces), null);
  if (limit !== null) {
    // Solo tramos con cifra: lo que no tiene precio válido (Amazon sin API) no entra con un tope.
    const steps = BUDGET_STEPS.slice(BUDGET_STEPS.indexOf(limit) + 1);
    for (const next of steps) add((p) => budgetOk(p, next) && lacesOk(p, answers.laces), 'budget');
  }
  add((p) => budgetOk(p, limit), 'laces');
  return picks;
}

/** Resultado: un campo, o los cuatro si "No lo sé" o "Juega en varios" (02-ux F5). */
export function recommend(
  products: readonly BootFinderProduct[],
  answers: CompleteAnswers,
): SurfaceResult[] {
  const surface = surfaceOf(answers.field);
  const surfaces = surface ? [surface] : SURFACES;
  return surfaces.map((s) => ({ surface: s, picks: recommendFor(products, answers, s) }));
}
