// Preparación de las pruebas de @repo/ui (Vitest + jsdom).
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});
