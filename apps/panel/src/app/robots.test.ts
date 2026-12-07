import { describe, expect, it } from 'vitest';
import robots from './robots';

describe('robots.txt del panel', () => {
  it('lo bloquea todo para todos', () => {
    expect(robots()).toEqual({ rules: [{ userAgent: '*', disallow: '/' }] });
  });
});
