// Carrusel: solo "Ideas por edad" avanza solo, cada 5 s, con Pausar/Reanudar (06 §7.4; WCAG 2.2.2),
// se detiene con el ratón o el foco dentro y no arranca si se pide reducir movimiento.
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CarouselTrack } from './CarouselTrack';

const labels = {
  roleDescription: 'carrusel',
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

describe('carrusel corto (PENDIENTES §18.3): si caben todos, se reparten el ancho y sin controles', () => {
  const items = (n: number) => Array.from({ length: n }, (_, i) => <a href={`#${i}`}>{i}</a>);

  it('caben en escritorio (3 de 5 colecciones): reparten el ancho y los controles se ocultan en lg', () => {
    const { container } = render(
      <CarouselTrack id="c" layout="collections" onDark={false} autoAdvance={false} labels={labels}>
        {items(3)}
      </CarouselTrack>,
    );
    const li = container.querySelector('li')!;
    expect(li.className).toMatch(/\blg:basis-0\b/);
    expect(li.className).toMatch(/\blg:grow\b/);
    expect(li.className).not.toMatch(/lg:basis-1\/5/);
    const controls = screen.getByRole('button', { name: 'Siguiente' }).closest('div.mt-4')!;
    expect(controls.className).toMatch(/\blg:hidden\b/);
  });

  it('un solo elemento: ocupa todo el ancho y sin controles en ningún tamaño', () => {
    const { container } = render(
      <CarouselTrack id="c" layout="products" onDark={false} autoAdvance={false} labels={labels}>
        {items(1)}
      </CarouselTrack>,
    );
    expect(container.querySelector('li')!.className).toMatch(/\bgrow\b/);
    const controls = screen
      .getByRole('button', { name: 'Siguiente', hidden: true })
      .closest('div.mt-4')!;
    expect(controls.className).toMatch(/(^|\s)hidden(\s|$)/);
  });

  it('desbordan (5 de 4 productos): todo como antes', () => {
    const { container } = render(
      <CarouselTrack id="c" layout="products" onDark={false} autoAdvance={false} labels={labels}>
        {items(5)}
      </CarouselTrack>,
    );
    expect(container.querySelector('li')!.className).toMatch(/lg:basis-1\/4/);
    expect(container.querySelector('li')!.className).not.toMatch(/\bgrow\b/);
    const controls = screen.getByRole('button', { name: 'Siguiente' }).closest('div.mt-4')!;
    expect(controls.className).not.toMatch(/hidden/);
  });
});
