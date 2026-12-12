import { cx } from '@repo/ui/cx';

/**
 * Clases del Bloque destacado (FeatureBlock), aparte para usarlas sin la foto: la Ruleta es una isla
 * de cliente y FeatureBlock trae Photo con las fotos de banco (peso de JS; ronda 6).
 */
export const featureBlockClassName = (background: 'dark' | 'photo') =>
  cx(
    // Pegado al bloque oscuro anterior, sin aire blanco (after-dark, base.css; §18.4).
    'relative mt-8 text-text-on-dark dark-context lg:mt-16 after-dark:mt-0 lg:after-dark:mt-0',
    background === 'dark' ? 'bg-surface-dark' : 'bg-photo-placeholder photo-context',
  );

export const featureBlockInnerClassName = (tall = false) =>
  cx(
    'relative z-10 mx-auto max-w-page px-4 lg:px-8',
    tall ? 'pt-24 pb-12 lg:pb-16' : 'py-12 lg:py-16',
  );
