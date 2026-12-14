import { describe, expect, it } from 'vitest';
import { answeredCount, isComplete, questionOrder, withoutBudgetQuestion } from './answers';

describe('asistente sin precios válidos (usuario, 14-12-2026)', () => {
  it('sin precios no pregunta el presupuesto', () => {
    expect(questionOrder(true)).toEqual(['who', 'field', 'budget', 'laces']);
    expect(questionOrder(false)).toEqual(['who', 'field', 'laces']);
  });

  it('las 3 respuestas bastan y el gasto cuenta como "sin límite"', () => {
    const answers = { who: 'nino', field: 'ag', laces: 'si' } as const;
    const order = questionOrder(false);
    expect(isComplete(answers, order)).toBe(true);
    expect(isComplete(answers)).toBe(false);
    expect(answeredCount(answers, order)).toBe(3);
    expect(withoutBudgetQuestion(answers).budget).toBe('sin');
  });
});
