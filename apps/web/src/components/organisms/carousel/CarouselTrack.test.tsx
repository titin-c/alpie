// Carrusel: solo "Ideas por edad" avanza solo, cada 5 s, con Pausar/Reanudar (06 §7.4; WCAG 2.2.2),
// se detiene con el ratón o el foco dentro y no arranca si se pide reducir movimiento.
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CarouselTrack } from './CarouselTrack';

const labels = {
  previous: 'Anterior',
  next: 'Siguiente',
  pause: 'Pausar',
  resume: 'Reanudar',
  status: 'Mostrando {from} a {to} de {total}',
};

let scrollBy: ReturnType<typeof vi.fn>;
let scrollTo: ReturnType<typeof vi.fn>;
let reducedMotion = false;

beforeEach(() => {
  vi.useFakeTimers();
  scrollBy = vi.fn();
  scrollTo = vi.fn();
  Element.prototype.scrollBy = scrollBy as unknown as Element['scrollBy'];
  Element.prototype.scrollTo = scrollTo as unknown as Element['scrollTo'];
  reducedMotion = false;
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query.includes('reduced-motion') && reducedMotion,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function renderTrack(autoAdvance: boolean) {
  return render(
    <CarouselTrack
      id="ideas"
      layout="collections"
      onDark={false}
      autoAdvance={autoAdvance}
      labels={labels}
    >
      {['5 a 7 años', '8 a 10 años', '11 y 12 años'].map((t) => (
        <a key={t} href="#x">
          {t}
        </a>
      ))}
    </CarouselTrack>,
  );
}

const advances = () => scrollBy.mock.calls.length + scrollTo.mock.calls.length;

describe('CarouselTrack', () => {
  it('sin avance automático: no se mueve solo y no hay botón de pausa', () => {
    renderTrack(false);
    act(() => vi.advanceTimersByTime(20_000));
    expect(advances()).toBe(0);
    expect(screen.queryByRole('button', { name: 'Pausar' })).toBeNull();
  });

  it('con avance automático: avanza cada 5 s', () => {
    renderTrack(true);
    act(() => vi.advanceTimersByTime(4_999));
    expect(advances()).toBe(0);
    act(() => vi.advanceTimersByTime(1));
    expect(advances()).toBe(1);
    act(() => vi.advanceTimersByTime(10_000));
    expect(advances()).toBe(3);
  });

  it('Pausar lo detiene y pasa a "Reanudar"; Reanudar lo vuelve a mover', () => {
    renderTrack(true);
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }));
    fireEvent.blur(screen.getByRole('button', { name: 'Reanudar' }));
    act(() => vi.advanceTimersByTime(20_000));
    expect(advances()).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: 'Reanudar' }));
    fireEvent.blur(screen.getByRole('button', { name: 'Pausar' }));
    act(() => vi.advanceTimersByTime(5_000));
    expect(advances()).toBe(1);
  });

  it('se detiene con el ratón encima y con el foco dentro', () => {
    const { container } = renderTrack(true);
    const root = container.firstElementChild!;
    fireEvent.mouseEnter(root);
    act(() => vi.advanceTimersByTime(20_000));
    expect(advances()).toBe(0);
    fireEvent.mouseLeave(root);
    fireEvent.focus(screen.getByRole('link', { name: '5 a 7 años' }));
    act(() => vi.advanceTimersByTime(20_000));
    expect(advances()).toBe(0);
  });

  it('con "reducir movimiento" no avanza solo', () => {
    reducedMotion = true;
    renderTrack(true);
    act(() => vi.advanceTimersByTime(20_000));
    expect(advances()).toBe(0);
  });

  it('flechas con nombre y controlando la pista; "Anterior" desactivada al principio', () => {
    renderTrack(false);
    const previous = screen.getByRole('button', { name: 'Anterior' });
    expect(previous.getAttribute('aria-controls')).toBe('ideas-track');
    expect(previous.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(previous);
    expect(advances()).toBe(0);
  });
});
