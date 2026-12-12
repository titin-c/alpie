// Con la bandera de alta en Amazon Afiliados encendida, el pie muestra la frase de Amazon.
import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/test/intl';
import type * as BrandModule from '@repo/brand/brand';

vi.mock('@repo/brand/brand', async (importOriginal) => {
  const real = await importOriginal<typeof BrandModule>();
  const brand = { ...real.brand, amazonAssociatesEnrolled: true };
  return { ...real, brand, amazonDisclosureText: () => real.amazonDisclosureText(brand) };
});

const { SiteFooter } = await import('./SiteFooter');
const { brand } = await import('@repo/brand/brand');

describe('SiteFooter con el alta en Amazon Afiliados', () => {
  it('muestra la frase de Amazon', async () => {
    await renderWithIntl(<SiteFooter columns={[]} />);
    expect(screen.getByText(brand.amazonDisclosure)).toBeTruthy();
  });
});
