import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Drawer } from './Drawer';

function Harness({ withInitialFocus = false }: { withInitialFocus?: boolean }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={button} type="button" onClick={() => setOpen(true)}>
        Filtrar
      </button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        title="Filtrar"
        closeLabel="Cerrar"
        returnFocusRef={button}
        footer={<button type="button">Ver 5 botas</button>}
      >
        <label>
          Enlace
          <input data-initial-focus={withInitialFocus ? '' : undefined} />
        </label>
      </Drawer>
    </>
  );
}

describe('Drawer', () => {
  it('es un diálogo modal con el título como nombre', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
    const dialog = await screen.findByRole('dialog', { name: 'Filtrar' });
    expect(dialog).toBeTruthy();
  });

  it('al abrir, el foco va al título (o al elemento marcado)', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
    await screen.findByRole('dialog');
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Filtrar'));
  });

  it('con data-initial-focus, el foco va a ese elemento', async () => {
    render(<Harness withInitialFocus />);
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
    await screen.findByRole('dialog');
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Enlace')));
  });

  it('la X tiene nombre y cierra; el foco vuelve al botón que lo abrió', async () => {
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'Filtrar' });
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('button', { name: 'Cerrar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it('Escape cierra', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('el pie (acciones) está dentro del diálogo', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog.contains(screen.getByRole('button', { name: 'Ver 5 botas' }))).toBe(true);
  });
});
