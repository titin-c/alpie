// Valores del design system que algún componente necesita en JavaScript (06-design-system.md §9.4).
// Mismos números que theme.css; si cambian allí, cambian aquí.
export const tokens = {
  motion: {
    instant: 80,
    fast: 120,
    base: 200,
    slow: 320,
    roulette: 900,
    finderDelay: 250,
    carouselInterval: 5000,
  },
  touch: { min: 44, control: 48 },
} as const;

export type ButtonVariant = 'primary' | 'secondary';
export type ButtonSize = 'sm' | 'md' | 'lg';
