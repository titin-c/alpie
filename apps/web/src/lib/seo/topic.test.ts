import { describe, expect, it } from 'vitest';
import { pageTopic, pageTopicAtStart } from './topic';

describe('pageTopic (15-seo B3)', () => {
  it('parte antes de los dos puntos, con la inicial en minúscula', () => {
    expect(pageTopic('Botas de fútbol para niños y niñas')).toBe(
      'botas de fútbol para niños y niñas',
    );
    expect(pageTopic('Tacos FG, AG, MG y TF: qué significa cada uno')).toBe(
      'tacos FG, AG, MG y TF',
    );
  });
  it('respeta las siglas al principio', () => {
    expect(pageTopic('FG o AG')).toBe('FG o AG');
  });
});

describe('pageTopicAtStart', () => {
  it('con la inicial en mayúscula para empezar un rótulo', () => {
    expect(pageTopicAtStart('Botas de fútbol para niños y niñas')).toBe(
      'Botas de fútbol para niños y niñas',
    );
    expect(pageTopicAtStart('Tacos FG, AG, MG y TF: qué significa cada uno')).toBe(
      'Tacos FG, AG, MG y TF',
    );
  });
});
